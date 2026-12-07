<!-- Step 3: who must take it. Three tabs (Individuals, Department, Employee type) plus a CSV upload under all of them.
	 Every pick adds up; nobody is counted twice; anyone can be unticked in the list. -->
<script lang="ts">
	import { Upload, X } from '@lucide/svelte';
	import { Checkbox, Input } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { CHIP_GROUP, DEPARTMENTS, EMPLOYEES, EMPLOYMENT_TYPES, chipMembers, employeeById, parseIds, type Chip, type ChipKind } from '$lib/data/learning-development/employees';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import SearchBox, { type SearchItem } from './SearchBox.svelte';

	let { form }: { form: TrainingForm } = $props();
	const a = $derived(form.draft.audience);
	const e = $derived(form.errors);
	const already = $derived(new Set(form.mode === 'add' ? form.existing!.participants : []));

	const TABS = [
		{ id: 'employee', label: 'Individuals' },
		{ id: 'department', label: 'Department' },
		{ id: 'employmentType', label: 'Employee type' }
	] as const;
	let tab = $state<(typeof TABS)[number]['id']>('employee');

	let notFound = $state<string[]>([]);
	let showList = $state(false);
	let dragging = $state(false);
	let fileInput = $state<HTMLInputElement>();

	const chipKey = (c: Chip) => `${c.kind}:${c.value}`;
	const has = (kind: ChipKind, value: string) => a.chips.some((c) => c.kind === kind && c.value === value);
	const countOf = (kind: ChipKind) => a.chips.filter((c) => c.kind === kind).length;

	function add(c: Chip) {
		if (has(c.kind, c.value)) return;
		a.chips = [...a.chips, c];
		form.errors = {};
	}

	function remove(c: Chip) {
		a.chips = a.chips.filter((x) => chipKey(x) !== chipKey(c));
	}

	/** Department and employee type tabs: tick a group in or out */
	function setGroup(kind: 'department' | 'employmentType', value: string, on: boolean) {
		if (on) add({ kind, value, label: value });
		else a.chips = a.chips.filter((c) => !(c.kind === kind && c.value === value));
	}

	// --- Individuals: search by name or ID ---
	function suggest(query: string): SearchItem[] {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		return EMPLOYEES.filter((emp) => !has('employee', emp.id) && (emp.id.toLowerCase().includes(q) || emp.name.toLowerCase().includes(q)))
			.slice(0, 8)
			.map((emp) => ({ key: emp.id, label: emp.name, sub: `${emp.id} · ${emp.designation} · ${emp.department}`, group: emp.employmentType }));
	}

	function pick(item: SearchItem) {
		const emp = employeeById(item.key);
		if (emp) add({ kind: 'employee', value: emp.id, label: emp.name });
	}

	// --- Bulk: CSV of employee IDs, or a pasted list; unknown IDs are reported, not added ---
	function bulk(text: string, label: (n: number) => string, always = false): boolean {
		const { found, unknown } = parseIds(text);
		// A single pasted word is ordinary typing
		if (!always && found.length + unknown.length < 2) return false;
		notFound = unknown;
		if (found.length) add({ kind: 'bulk', value: `bulk-${Date.now()}`, label: label(found.length), ids: found });
		return true;
	}

	async function fromFile(file: File) {
		bulk(await file.text(), (n) => `${n} from ${file.name}`, true);
	}

	function toggle(id: string, on: boolean) {
		a.excluded = on ? a.excluded.filter((x) => x !== id) : [...a.excluded, id];
	}

	/** Everyone the picks cover, before unticking, so they can be ticked back */
	const covered = $derived(EMPLOYEES.filter((emp) => a.chips.some((c) => chipMembers(c).includes(emp.id))));
	const sizeOf = (kind: 'department' | 'employmentType', value: string) => EMPLOYEES.filter((emp) => emp[kind] === value).length;
	const individuals = $derived(a.chips.filter((c) => c.kind === 'employee'));
	const bulks = $derived(a.chips.filter((c) => c.kind === 'bulk'));
</script>

<div class="max-w-3xl space-y-5" data-guide="editor-people">
	<div class="flex flex-wrap gap-2" role="tablist" aria-label="Pick people by">
		{#each TABS as t (t.id)}
			<button
				type="button"
				role="tab"
				aria-selected={tab === t.id}
				onclick={() => (tab = t.id)}
				class="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {tab === t.id ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}"
			>
				{t.label}{#if countOf(t.id)}<span class="ml-1 text-text-muted">{countOf(t.id)}</span>{/if}
			</button>
		{/each}
	</div>

	<div role="tabpanel">
		{#if tab === 'employee'}
			<div class="space-y-3">
				<SearchBox placeholder="Search by employee ID or name" {suggest} onpick={pick} onpastetext={(text) => bulk(text, (n) => `${n} pasted`)} />
				{#if individuals.length}
					<CellGrid as="ul" cols="sm:grid-cols-2">
						{#each individuals as c (chipKey(c))}
							{@const emp = employeeById(c.value)}
							<li class="flex items-center justify-between gap-3 bg-surface px-4 py-2.5">
								<div class="min-w-0">
									<p class="truncate text-sm text-text-primary">{c.label}</p>
									{#if emp}<p class="truncate text-[11px] text-text-muted">{emp.id} · {emp.designation} · {emp.department}</p>{/if}
								</div>
								<button type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-status-absent" aria-label="Remove {c.label}" onclick={() => remove(c)}><X class="h-4 w-4" /></button>
							</li>
						{/each}
					</CellGrid>
				{:else}
					<p class="text-xs text-text-muted">No individuals picked yet.</p>
				{/if}
			</div>
		{:else}
			{@const kind = tab}
			<CellGrid cols="sm:grid-cols-2 xl:grid-cols-3">
				{#each kind === 'department' ? DEPARTMENTS : EMPLOYMENT_TYPES as value (value)}
					<div class="bg-surface px-4 py-3">
						<Checkbox bind:checked={() => has(kind, value), (on) => setGroup(kind, value, on)}>
							<span class="text-sm font-semibold text-text-primary">{value}</span>
							<span class="block text-[11px] text-text-muted">{sizeOf(kind, value)} people</span>
						</Checkbox>
					</div>
				{/each}
			</CellGrid>
		{/if}
	</div>

	<!-- Bulk upload, the same under every tab -->
	<div
		role="presentation"
		class="rounded-xl border border-dashed p-4 transition-colors {dragging ? 'border-primary bg-primary-soft' : 'border-border-default'}"
		ondragover={(ev) => {
			ev.preventDefault();
			dragging = true;
		}}
		ondragleave={() => (dragging = false)}
		ondrop={(ev) => {
			ev.preventDefault();
			dragging = false;
			const f = ev.dataTransfer?.files[0];
			if (f) fromFile(f);
		}}
	>
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div>
				<p class="text-sm font-semibold text-text-primary">Bulk upload</p>
				<p class="text-[11px] text-text-muted">A CSV with one employee ID per row. Drop it here or choose a file.</p>
			</div>
			<button type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-border-default px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-inset" onclick={() => fileInput?.click()}>
				<Upload class="h-3.5 w-3.5" /> Upload CSV
			</button>
		</div>
		<input
			bind:this={fileInput}
			type="file"
			accept=".csv,text/csv"
			class="hidden"
			onchange={(ev) => {
				const f = ev.currentTarget.files?.[0];
				if (f) fromFile(f);
				ev.currentTarget.value = '';
			}}
		/>
		{#if bulks.length}
			<ul class="mt-3 flex flex-wrap gap-2">
				{#each bulks as c (chipKey(c))}
					<li class="inline-flex items-center gap-1.5 rounded-full bg-primary-soft py-1 pl-3 pr-1.5 text-xs font-semibold text-primary">
						{c.label}
						<button type="button" class="flex h-5 w-5 items-center justify-center rounded-full hover:bg-primary/15" aria-label="Remove {c.label}" onclick={() => remove(c)}><X class="h-3 w-3" /></button>
					</li>
				{/each}
			</ul>
		{/if}
		{#if notFound.length}
			<p class="mt-2 text-xs font-medium text-status-late-text" role="status">{notFound.length} ID{notFound.length === 1 ? '' : 's'} not found: {notFound.join(', ')}</p>
		{/if}
	</div>

	<div class="flex flex-wrap items-center justify-between gap-3 border-y border-border-default py-3">
		<p class="text-sm text-text-secondary">
			<span class="text-lg font-bold text-text-primary">{form.people.length}</span>
			{form.mode === 'add' ? 'new' : ''}
			{form.people.length === 1 ? 'person' : 'people'}
			{#if a.chips.length}<span class="ml-2 text-xs text-text-muted">from {a.chips.map((c) => (c.kind === 'employee' ? c.label : `${CHIP_GROUP[c.kind]}: ${c.label}`)).join(', ')}</span>{/if}
		</p>
		{#if covered.length}
			<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => (showList = !showList)}>{showList ? 'Hide list' : 'View list'}</button>
		{/if}
	</div>
	{#if e.people}<p class="text-xs font-medium text-status-absent" role="alert">{e.people}</p>{/if}

	{#if showList && covered.length}
		<CellGrid as="ul" cols="sm:grid-cols-2">
			{#each covered as emp (emp.id)}
				<li class="bg-surface px-4 py-2.5">
					{#if already.has(emp.id)}
						<p class="text-sm text-text-muted">{emp.name} <span class="text-[11px]">· already in</span></p>
					{:else}
						<Checkbox bind:checked={() => !a.excluded.includes(emp.id), (on) => toggle(emp.id, on)}>
							<span class="text-sm text-text-primary">{emp.name}</span>
							<span class="block text-[11px] text-text-muted">{emp.id} · {emp.designation} · {emp.department} · {emp.employmentType}</span>
						</Checkbox>
					{/if}
				</li>
			{/each}
		</CellGrid>
	{/if}

	{#if form.mode !== 'add'}
		<div class="grid max-w-md gap-4 sm:grid-cols-2">
			<Input label="Start date" type="date" bind:value={a.startDate} error={e.startDate} />
			<Input label="Finish date" type="date" min={a.startDate || undefined} bind:value={a.endDate} error={e.endDate} />
		</div>
	{/if}
</div>
