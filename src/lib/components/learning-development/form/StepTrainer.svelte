<!-- Step 2: one trainer. Anyone in the company from any department, or an outside trainer added inline. -->
<script lang="ts">
	import { Button, Input } from '$lib/components/ui';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { isEmail } from '$lib/data/learning-development/training/validation';
	import SearchBox, { type SearchItem } from './SearchBox.svelte';
	import { ldRole } from '$lib/data/learning-development/role.svelte';

	let { form }: { form: TrainingForm } = $props();
	const d = $derived(form.draft);
	const chosen = $derived(store.trainerInfo(d.trainer ?? undefined));
	/** A trainer cannot hand their training to someone else; the L&D Admin can */
	const locked = $derived(ldRole.role === 'trainer' && !!d.trainer);

	function suggest(query: string): SearchItem[] {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		const has = (...s: string[]) => s.some((x) => x.toLowerCase().includes(q));
		const people = EMPLOYEES.filter((e) => has(e.name, e.id, e.department)).map((e) => ({ key: `internal:${e.id}`, label: e.name, sub: `${e.id} · ${e.designation} · ${e.department}`, group: 'Employee' }));
		const outside = store.facilitators.filter((f) => f.active && has(f.name, f.organization)).map((f) => ({ key: `external:${f.id}`, label: f.name, sub: f.organization, group: 'Outside trainer' }));
		return [...outside, ...people].slice(0, 8);
	}

	function pick(item: SearchItem) {
		const [source, id] = item.key.split(':') as ['internal' | 'external', string];
		d.trainer = { source, id };
		form.errors = {};
	}

	// Outside trainer: three fields, saved to the Trainers list for reuse
	let adding = $state(false);
	let outside = $state({ name: '', organization: '', email: '' });
	let errors = $state<Record<string, string>>({});

	function addOutside() {
		const e: Record<string, string> = {};
		if (!outside.name.trim()) e.name = 'Enter a name';
		if (!outside.organization.trim()) e.organization = 'Enter an organization';
		if (!isEmail(outside.email)) e.email = 'Enter a valid email address';
		errors = e;
		if (Object.keys(e).length) return;
		const id = store.saveFacilitator({ id: '', name: outside.name.trim(), organization: outside.organization.trim(), email: outside.email.trim(), designation: '', phone: '', expertise: '', active: true });
		d.trainer = { source: 'external', id };
		form.errors = {};
		adding = false;
		outside = { name: '', organization: '', email: '' };
	}
</script>

<div class="max-w-2xl space-y-4">
	{#if chosen}
		<div class="flex items-center justify-between gap-4 rounded-xl border border-primary bg-primary-soft p-4">
			<div class="min-w-0">
				<p class="text-sm font-bold text-text-primary">{chosen.name}{#if !chosen.active}<span class="ml-2 text-[11px] font-normal text-text-muted">Inactive</span>{/if}</p>
				<p class="text-xs text-text-secondary">{chosen.sub}</p>
			</div>
			{#if !locked}<Button variant="outline" size="sm" onclick={() => (d.trainer = null)}>Change</Button>{/if}
		</div>
		{#if d.kind === 'ilt'}<p class="text-xs text-text-muted">This trainer delivers every session.</p>{/if}
		{#if locked}<p class="text-xs text-text-muted">Only the L&D Admin can change the trainer.</p>{/if}
	{:else}
		<SearchBox placeholder="Search anyone in the company by name, ID or department" {suggest} onpick={pick} error={form.errors.trainer} />

		{#if !adding}
			<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => (adding = true)}>Not in the company? Add an outside trainer</button>
		{:else}
			<div class="space-y-4 rounded-xl border border-border-default p-5">
				<p class="text-sm font-bold text-text-primary">Outside trainer</p>
				<div class="grid gap-4 md:grid-cols-3">
					<Input label="Name" required bind:value={outside.name} error={errors.name} />
					<Input label="Organization" required bind:value={outside.organization} error={errors.organization} />
					<Input label="Email" type="email" required bind:value={outside.email} error={errors.email} />
				</div>
				<div class="flex justify-end gap-2">
					<Button variant="outline" size="sm" onclick={() => (adding = false)}>Cancel</Button>
					<Button size="sm" onclick={addOutside}>Add and choose</Button>
				</div>
			</div>
		{/if}
	{/if}
</div>
