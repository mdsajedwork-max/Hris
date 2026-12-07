<!-- HR assigns a course of a closed cycle directly, outside the MDP (ld-tna-batches, doc §6): pick the course, then an audience
	 by level, cluster, location and business, or by name; people already on the course are skipped by the store. -->
<script lang="ts">
	import { Button, Checkbox } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { whoOf } from '$lib/data/learning-development/training/seenBy';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import type { Cycle } from '$lib/data/learning-development/tna/types';

	let { cycle, onclose }: { cycle: Cycle; onclose: () => void } = $props();
	let offeringId = $state('');
	let a = $state({ levels: [] as string[], clusters: [] as string[], locations: [] as string[], businesses: [] as string[], names: [] as string[] });
	let q = $state('');
	let confirming = $state(false);
	let note = $state('');

	const people = $derived(EMPLOYEES.filter((e) => !cycle.businesses.length || cycle.businesses.includes(e.business)).map((e) => ({ e, who: whoOf(e.id, groupStore.levelAssignment, groupStore.clusterAssignment) })));
	const opts = {
		levels: groupStore.levels.map((x) => [x.id, x.name] as [string, string]),
		clusters: groupStore.clusters.map((x) => [x.id, x.name] as [string, string]),
		locations: [...new Set(EMPLOYEES.map((e) => e.location))].map((v) => [v, v] as [string, string]),
		businesses: [...new Set(EMPLOYEES.map((e) => e.business))].map((v) => [v, v] as [string, string])
	};
	const any = $derived(a.levels.length + a.clusters.length + a.locations.length + a.businesses.length > 0);
	// Named people are added to whoever the ticks match; with no ticks, only the named people
	const chosen = $derived(
		people
			.filter(({ e, who }) => a.names.includes(e.id) || (any && (!a.levels.length || a.levels.includes(who.level ?? '')) && (!a.clusters.length || a.clusters.includes(who.cluster ?? '')) && (!a.locations.length || a.locations.includes(e.location)) && (!a.businesses.length || a.businesses.includes(e.business))))
			.map(({ e }) => e.id)
	);
	const found = $derived(q.trim() ? people.filter(({ e }) => `${e.name} ${e.id}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8) : []);
	const toggle = (k: keyof typeof a, v: string) => (a[k] = a[k].includes(v) ? a[k].filter((x) => x !== v) : [...a[k], v]);
	const GROUPS: ['levels' | 'clusters' | 'locations' | 'businesses', string][] = [['levels', 'Levels'], ['clusters', 'Clusters'], ['locations', 'Locations'], ['businesses', 'Businesses']];

	function assign() {
		const title = cycle.offerings.find((o) => o.id === offeringId)?.title;
		const n = cycleStore.directAssign(cycle.id, offeringId, chosen);
		note = `${title} assigned to ${n} ${n === 1 ? 'person' : 'people'}${n < chosen.length ? ` (${chosen.length - n} already had it)` : ''}`;
		confirming = false;
		a = { levels: [], clusters: [], locations: [], businesses: [], names: [] };
	}
	const label = 'text-[11px] font-semibold text-text-muted';
</script>

<div class="space-y-4 rounded-xl border border-border-default p-4">
	<div class="flex items-center gap-3">
		<p class="flex-1 text-sm font-bold text-text-primary">Assign a training directly</p>
		<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={onclose}>Close</button>
	</div>
	{#if note}<p class="text-xs font-medium text-primary" role="status">{note}</p>{/if}
	<label class="block space-y-1"><span class="block {label}">Course</span>
		<select class="{FIELD} max-w-md" bind:value={offeringId}>
			<option value="">Choose a training…</option>
			{#each cycle.offerings as o (o.id)}<option value={o.id}>{o.title} · {o.path.subName}</option>{/each}
		</select>
	</label>
	<div class="grid gap-3 md:grid-cols-4">
		{#each GROUPS as [k, name] (k)}
			<section class="overflow-hidden rounded-lg border border-border-default" aria-label={name}>
				<p class="border-b border-border-default bg-surface-alt px-3 py-1.5 text-[11px] font-semibold text-text-muted">{name}{a[k].length ? ` · ${a[k].length}` : ''}</p>
				<ul class="max-h-40 divide-y divide-border-default overflow-y-auto">
					{#each opts[k] as [v, text] (v)}
						<li class="px-3 py-1.5"><Checkbox bind:checked={() => a[k].includes(v), () => toggle(k, v)}><span class="text-xs">{text}</span></Checkbox></li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
	<div class="space-y-1">
		<span class="block {label}">Or add people by name</span>
		<input class="{FIELD} max-w-md" placeholder="Search name or staff ID" bind:value={q} />
		{#if found.length}
			<ul class="max-w-md divide-y divide-border-default rounded-lg border border-border-default">
				{#each found as { e } (e.id)}
					<li class="px-3 py-1.5"><Checkbox bind:checked={() => a.names.includes(e.id), () => toggle('names', e.id)}><span class="text-xs">{e.name} <span class="text-text-muted">· {e.id} · {e.designation}</span></span></Checkbox></li>
				{/each}
			</ul>
		{/if}
		{#if a.names.length}<p class="text-xs text-text-secondary">{a.names.length} named</p>{/if}
	</div>
	<div class="flex flex-wrap items-center justify-end gap-2">
		<span class="mr-auto text-xs text-text-secondary" role="status">{chosen.length} {chosen.length === 1 ? 'person matches' : 'people match'}; anyone already on the training is skipped</span>
		{#if confirming}
			<span class="text-xs text-text-secondary">Add an HR line for {chosen.length}?</span>
			<Button size="sm" onclick={assign}>Yes, assign</Button>
			<Button size="sm" variant="outline" onclick={() => (confirming = false)}>Cancel</Button>
		{:else}
			<Button size="sm" disabled={!offeringId || !chosen.length} onclick={() => (confirming = true)}>Assign</Button>
		{/if}
	</div>
</div>
