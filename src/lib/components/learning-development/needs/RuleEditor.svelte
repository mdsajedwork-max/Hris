<!-- Edit one cluster (ld-tna-levels-clusters): name, OR-within / AND-across conditions, live matches -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button, Input, Modal } from '$lib/components/ui';
	import { CATEGORIES, EMPLOYEES, EMPLOYMENT_TYPES, LOCATIONS } from '$lib/data/learning-development/employees';
	import { normTopic } from '$lib/data/learning-development/requests/needs';
	import { members, type Group, type GroupRule } from '$lib/data/learning-development/tna/groups';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';

	let { group, onclose }: { group: Group; onclose: () => void } = $props();

	const g0 = untrack(() => group);
	let open = $state(true);
	let name = $state(g0.name);
	// Rules saved before the Location condition have none (ld-tna-master-import)
	let rule = $state<GroupRule & { locations: string[] }>({ locations: [], ...structuredClone($state.snapshot(g0.rule)) });
	let error = $state<string | null>(null);

	type Field = 'departments' | 'employmentTypes' | 'designations' | 'categories' | 'locations';
	const uniq = (xs: string[]) => [...new Map(xs.map((x) => [normTopic(x), x])).values()];
	const FIELDS: { key: Field; label: string; base: string[] }[] = [
		{ key: 'departments', label: 'Department', base: uniq(EMPLOYEES.map((e) => e.department)) },
		{ key: 'employmentTypes', label: 'Employment type', base: [...EMPLOYMENT_TYPES] },
		{ key: 'designations', label: 'Designation', base: uniq(EMPLOYEES.map((e) => e.designation)) },
		{ key: 'categories', label: 'Category', base: [...CATEGORIES] },
		{ key: 'locations', label: 'Location', base: [...LOCATIONS] }
	];
	/** Master values first, then any value only the rule has (e.g. sheet designations nobody holds yet) */
	const valuesOf = (f: (typeof FIELDS)[number]) => uniq([...f.base, ...rule[f.key]]);
	const isOn = (f: Field, v: string) => rule[f].some((x) => normTopic(x) === normTopic(v));
	const toggle = (f: Field, v: string) => (rule[f] = isOn(f, v) ? rule[f].filter((x) => normTopic(x) !== normTopic(v)) : [...rule[f], v]);

	const matched = $derived(members(rule, EMPLOYEES));

	function save() {
		// People are never picked by hand: the conditions alone decide who is in the cluster
		rule.include = [];
		rule.exclude = [];
		error = groupStore.updateCluster(g0.id, name, $state.snapshot(rule));
		if (!error) close();
	}
	// The modal dissolves first, then tells the parent (onclosed) to remove it
	function close() {
		open = false;
	}

	const chip = (on: boolean) => `rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${on ? 'border-primary bg-primary-soft text-primary' : 'border-border-default text-text-secondary hover:bg-inset'}`;
</script>

<Modal bind:open title="Edit cluster" subtitle="Within a field any value matches; across fields all must match." maxWidth="xl" reveal="dots" onclosed={onclose}>
	<div class="max-h-[65vh] space-y-5 overflow-y-auto pr-1">
		<Input label="Name" required bind:value={name} />

		{#each FIELDS as f (f.key)}
			<fieldset>
				<legend class="text-xs font-semibold text-text-muted">{f.label} {#if rule[f.key].length}<span class="font-normal">· {rule[f.key].length} picked</span>{/if}</legend>
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					{#each valuesOf(f) as v (v)}
						<button type="button" class={chip(isOn(f.key, v))} aria-pressed={isOn(f.key, v)} onclick={() => toggle(f.key, v)}>{v}</button>
					{/each}
				</div>
			</fieldset>
		{/each}

		<section class="rounded-xl border border-border-default">
			<p class="border-b border-border-default bg-surface-alt px-4 py-2 text-xs font-semibold text-text-muted">
				{matched.length} match{matched.length === 1 ? '' : 'es'} <span class="font-normal">· before list order</span>
			</p>
			<ul class="max-h-48 divide-y divide-border-default overflow-y-auto text-sm">
				{#each matched as e (e.id)}
					<li class="flex justify-between gap-3 px-4 py-1.5"><span class="text-text-primary">{e.name} <span class="text-text-muted">· {e.id}</span></span><span class="text-xs text-text-muted">{e.designation} · {e.department}</span></li>
				{:else}
					<li class="px-4 py-3 text-xs text-text-muted">Nobody matches yet. Pick at least one department, designation or category.</li>
				{/each}
			</ul>
		</section>

		{#if error}<p class="text-sm text-status-absent-text" role="alert">{error}</p>{/if}
	</div>

	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button variant="outline" size="sm" onclick={close}>Cancel</Button>
			<Button size="sm" onclick={save}>Save</Button>
		</div>
	{/snippet}
</Modal>
