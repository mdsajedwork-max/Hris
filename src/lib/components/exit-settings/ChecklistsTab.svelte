<!-- The standard checklist for each clearance (clearance-checklist-templates), with optional versions for employee
	 departments (clearance-checklist-by-department). The departments are the HRIS's existing ones (managed elsewhere, never
	 created here): pick one and every clearance shows its version for that department, which uses, adds to or replaces the global list.
	 Copied into a case when HR accepts it; editing here never changes cases already open. -->
<script lang="ts">
	import { ArrowDown, ArrowUp, Plus, X } from '@lucide/svelte';
	import { HRIS_DEPARTMENTS } from '$lib/data/departments';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { normDept, resolveChecklist } from '$lib/data/self-exit/checklist';
	import { CLEARANCE_CATALOG } from '$lib/data/self-exit/config';
	import { PROFILE_PRESETS } from '$lib/data/self-exit/profile';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import { FIELD } from './fieldClass';
	import SettingsTab from './SettingsTab.svelte';

	let draft = $state(structuredClone($state.snapshot(settings.values.checklists)));
	let errors = $state<Errors>({});
	let saved = $state(false);
	/** The department being edited; '' is all employees (the global lists) */
	let dept = $state('');
	let removing = $state(false);
	let adding = $state<Record<string, string>>({});

	const rows = $derived(CLEARANCE_CATALOG.filter((d) => d.id in draft));
	/** The clearance open in the right pane */
	let openId = $state('');
	const open = $derived(rows.find((d) => d.id === openId) ?? rows[0]);
	// Existing departments only: the HRIS master, any department on an employee record, and any that already has saved lists
	const depts = $derived.by(() => {
		const out: string[] = [];
		const all = [
			...HRIS_DEPARTMENTS,
			...registry.cases.map((c) => c.profile.department),
			...PROFILE_PRESETS.map((p) => p.profile.department),
			...Object.values(draft).flatMap((c) => c.departments.map((d) => d.dept))
		];
		for (const n of all) if (n?.trim() && !out.some((o) => normDept(o) === normDept(n))) out.push(n.trim());
		return out.sort((a, b) => a.localeCompare(b));
	});
	const listsFor = (name: string) => Object.values(draft).filter((c) => c.departments.some((d) => normDept(d.dept) === normDept(name))).length;

	const icon = 'flex h-8 w-8 items-center justify-center rounded-lg text-text-muted outline-none transition-colors hover:bg-inset hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/25 disabled:opacity-30';
	// Department tabs: underlined, a level below the page's main tab row
	const chip = (on: boolean) =>
		`-mb-px inline-flex h-11 items-center gap-1.5 border-b-2 px-4 text-xs font-semibold outline-none transition-colors focus-visible:bg-inset ${on ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:bg-inset hover:text-text-primary'}`;
	const touch = () => (saved = false);

	/** The selected department's list on a clearance, with its index (for error keys), or none */
	function deptList(id: string) {
		const j = draft[id].departments.findIndex((d) => normDept(d.dept) === normDept(dept));
		return { j, dl: draft[id].departments[j] };
	}
	function move(list: string[], i: number, by: -1 | 1) {
		[list[i], list[i + by]] = [list[i + by], list[i]];
		touch();
	}
	function addItem(id: string, list: string[]) {
		const text = adding[id]?.trim();
		if (!text) return;
		list.push(text);
		adding[id] = '';
		touch();
	}
	/** The department goes back to the global list on every clearance */
	function resetDept() {
		for (const c of Object.values(draft)) c.departments = c.departments.filter((d) => normDept(d.dept) !== normDept(dept));
		removing = false;
		touch();
	}
	function save() {
		for (const c of Object.values(draft)) {
			c.global = c.global.map((l) => l.trim());
			for (const d of c.departments) (d.dept = d.dept.trim()), (d.items = d.items.map((l) => l.trim()));
		}
		errors = settings.save('checklists', draft);
		saved = !Object.keys(errors).length;
	}
	function restore() {
		settings.restore('checklists');
		draft = structuredClone($state.snapshot(settings.values.checklists));
		errors = {};
		dept = '';
		saved = true;
	}
</script>

{#snippet itemRows(id: string, label: string, list: string[], key: string, empty: string)}
	<div class="space-y-2">
		{#each list as _, i (i)}
			{@const err = errors[`${key}.${i}`]}
			<div class="flex items-center gap-1">
				<input class="{FIELD} flex-1 {err ? 'border-status-absent' : ''}" bind:value={list[i]} oninput={touch} aria-label="{label} item {i + 1}" aria-invalid={!!err} />
				<button type="button" class={icon} aria-label="Move up" disabled={i === 0} onclick={() => move(list, i, -1)}><ArrowUp class="h-4 w-4" /></button>
				<button type="button" class={icon} aria-label="Move down" disabled={i === list.length - 1} onclick={() => move(list, i, 1)}><ArrowDown class="h-4 w-4" /></button>
				<button type="button" class="{icon} hover:!text-status-absent" aria-label="Remove {list[i] || 'item'}" onclick={() => (list.splice(i, 1), touch())}><X class="h-4 w-4" /></button>
			</div>
			{#if err}<p class="text-xs text-status-absent" role="alert">{err}</p>{/if}
		{:else}
			<p class="text-xs text-text-muted">{empty}</p>
		{/each}
		<form class="flex items-center gap-2 pt-1" onsubmit={(e) => (e.preventDefault(), addItem(id, list))}>
			<input class="{FIELD} flex-1" placeholder="Add an item" bind:value={adding[id]} aria-label="New {label} item" />
			<button type="submit" class="inline-flex h-9 items-center gap-1 border border-border-default bg-surface px-3 text-xs font-semibold text-text-secondary outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25"><Plus class="h-3.5 w-3.5" />Add</button>
		</form>
	</div>
{/snippet}

<SettingsTab
	title="Clearance checklists"
	sub="What each department checks before it releases its clearance. Pick an employee department to give its leavers a different list. Copied into a case when HR accepts it; the department can still add or remove items for that employee."
	{errors}
	{saved}
	onsave={save}
	onrestore={restore}
>
	<!-- The HRIS's departments (managed elsewhere): pick one to see and set its lists on every clearance -->
	<div class="-mx-6 flex flex-wrap items-stretch border-b border-border-default px-2" role="tablist" aria-label="Employee departments">
		<button type="button" role="tab" aria-selected={dept === ''} class={chip(dept === '')} onclick={() => ((dept = ''), (removing = false))}>All departments</button>
		{#each depts as d (d)}
			{@const n = listsFor(d)}
			<button type="button" role="tab" aria-selected={normDept(dept) === normDept(d)} class={chip(normDept(dept) === normDept(d))} onclick={() => ((dept = d), (removing = false))}>
				{d}{#if n}<span class="rounded-full bg-primary-soft px-1.5 text-[11px] text-primary">{n}</span>{/if}
			</button>
		{/each}
		{#if dept && listsFor(dept)}
			<span class="ml-auto flex items-center gap-2 px-4 text-xs">
				{#if removing}
					<span class="text-text-secondary">Put {dept} back on the global list for every clearance?</span>
					<button type="button" class="font-semibold text-status-absent hover:underline" onclick={resetDept}>Yes, reset</button>
					<button type="button" class="font-semibold text-text-muted hover:underline" onclick={() => (removing = false)}>Cancel</button>
				{:else}
					<button type="button" class="font-semibold text-text-muted hover:text-status-absent" onclick={() => (removing = true)}>Reset {dept} to global lists</button>
				{/if}
			</span>
		{/if}
	</div>

	<!-- Two panes: the clearances on the left, the open one's items on the right, so long lists scroll in one place -->
	<div class="-mx-6 grid border-b border-border-default lg:grid-cols-[280px_1fr]">
		<nav class="border-border-default max-lg:border-b lg:max-h-[640px] lg:overflow-y-auto lg:border-r" aria-label="Clearances">
			{#each rows as d (d.id)}
				{@const c = draft[d.id]}
				{@const dl = dept ? deptList(d.id).dl : undefined}
				{@const on = d.id === open?.id}
				{@const bad = Object.keys(errors).some((k) => k.startsWith(`${d.id}.`))}
				<button
					type="button"
					aria-current={on ? 'true' : undefined}
					class="flex w-full items-center gap-3 border-l-[3px] px-5 py-3 text-left outline-none transition-colors focus-visible:bg-inset {on ? 'border-primary bg-primary-soft' : 'border-transparent hover:bg-inset'}"
					onclick={() => (openId = d.id)}
				>
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm font-semibold {on ? 'text-primary' : 'text-text-primary'}">{d.label}</span>
						<span class="block truncate text-[11px] text-text-muted">{d.owner}</span>
					</span>
					{#if bad}<span class="h-2 w-2 shrink-0 rounded-full bg-status-absent" title="Has errors"></span>{/if}
					<span class="shrink-0 text-[11px] font-semibold {dl ? 'text-primary' : 'text-text-muted'}">
						{#if !dept}{c.global.length}{:else if !dl}Global{:else if dl.mode === 'replace'}Own · {dl.items.length}{:else}+{dl.items.length}{/if}
					</span>
				</button>
			{/each}
		</nav>

		{#if open}
			{@const d = open}
			{@const c = draft[d.id]}
			{@const sel = dept ? deptList(d.id) : null}
			<section class="min-w-0 space-y-4 p-6 lg:max-h-[640px] lg:overflow-y-auto" aria-label="{d.label} checklist">
				<div>
					<h4 class="text-base font-bold text-text-primary">{d.label}{dept ? ` · ${dept}` : ''}</h4>
					<p class="mt-0.5 text-xs text-text-muted">{d.owner} · {c.global.length} global item{c.global.length === 1 ? '' : 's'}</p>
				</div>
				{#if !sel}
					{@render itemRows(d.id, d.label, c.global, `${d.id}.global`, 'No items. The department releases without a checklist.')}
				{:else if !sel.dl}
					<!-- This department has no version of this clearance: its leavers get the global list -->
					<div class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-inset px-4 py-3">
						<p class="text-xs text-text-secondary">{dept} leavers get the global list ({c.global.length} item{c.global.length === 1 ? '' : 's'}).</p>
						<button type="button" class="inline-flex h-9 items-center gap-1 border border-border-default bg-surface px-3 text-xs font-semibold text-text-secondary hover:bg-inset" onclick={() => (c.departments.push({ dept, mode: 'add', items: [] }), touch())}>
							<Plus class="h-3.5 w-3.5" />Give {dept} its own list
						</button>
					</div>
				{:else}
					{@const dl = sel.dl}
					<div class="flex flex-wrap items-center gap-2">
						<select class="{FIELD} w-48" bind:value={dl.mode} onchange={touch} aria-label="How the {dept} list applies to {d.label}">
							<option value="add">Add to global</option>
							<option value="replace">Replace global</option>
						</select>
						<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => (c.departments.splice(sel.j, 1), touch())}>Use the global list instead</button>
						<span class="ml-auto text-[11px] text-text-muted">A {dept} leaver gets {resolveChecklist(c.global, [dl], dl.dept).length} item(s).</span>
					</div>
					{#if dl.mode === 'add' && c.global.length}
						<!-- Folded, so a long global list does not push the department's own items down -->
						<details class="rounded-lg bg-inset px-3 py-2 text-xs text-text-muted">
							<summary class="cursor-pointer font-semibold">Includes the {c.global.length} global item{c.global.length === 1 ? '' : 's'}</summary>
							<ul class="mt-2 grid gap-1 sm:grid-cols-2">{#each c.global as g, gi (gi)}<li class="truncate">· {g}</li>{/each}</ul>
						</details>
					{/if}
					{@render itemRows(d.id, `${d.label} ${dept}`, dl.items, `${d.id}.dept.${sel.j}`, dl.mode === 'replace' ? 'No items: these leavers release without a checklist.' : 'No extra items yet.')}
				{/if}
			</section>
		{/if}
	</div>
</SettingsTab>
