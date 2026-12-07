<!-- Clusters (ld-tna-levels-clusters): an ordered list of rule-based employee groups; the first match wins -->
<script lang="ts">
	import { Button, Input } from '$lib/components/ui';
	import RuleEditor from './RuleEditor.svelte';
	import PeopleDrawer from './PeopleDrawer.svelte';
	import type { Employee } from '$lib/data/learning-development/employees';
	import { ruleSummary, type Group } from '$lib/data/learning-development/tna/groups';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';

	const list = $derived(groupStore.clusters);
	const result = $derived(groupStore.clusterAssignment);
	const label = { one: 'cluster' };
	const nameOf = (id: string) => list.find((g) => g.id === id)?.name ?? id;

	let editing = $state<Group | null>(null);
	let viewing = $state<{ title: string; subtitle: string; people: Employee[] } | null>(null);
	let confirmDelete = $state<string | null>(null);
	let newName = $state('');
	let addError = $state<string | null>(null);

	function add() {
		addError = groupStore.addCluster(newName);
		if (!addError) newName = '';
	}

	const mutedBtn = 'text-xs font-semibold text-text-muted hover:text-text-primary disabled:opacity-40';
</script>

<ol class="space-y-2">
	{#each list as g, i (g.id)}
		{@const won = result.byGroup.get(g.id) ?? []}
		<li class="flex flex-wrap items-center gap-3 rounded-xl border border-border-default px-4 py-3">
			<span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-inset text-xs font-semibold text-text-muted">{i + 1}</span>
			<div class="min-w-48 flex-1">
				<p class="text-sm font-semibold text-text-primary">{g.name}</p>
				<p class="text-xs {ruleSummary(g.rule) === 'No rule yet' ? 'text-status-late-text' : 'text-text-muted'}">{ruleSummary(g.rule)}</p>
			</div>
			<button
				type="button"
				class="rounded-lg px-2.5 py-1 text-xs font-semibold {won.length ? 'bg-primary-soft text-primary' : 'bg-inset text-text-muted'}"
				onclick={() => (viewing = { title: g.name, subtitle: `${won.length} ${won.length === 1 ? 'person' : 'people'} in this ${label.one}`, people: won })}
			>
				{won.length} {won.length === 1 ? 'person' : 'people'}
			</button>
			<button type="button" class={mutedBtn} disabled={i === 0} onclick={() => groupStore.moveCluster(g.id, -1)} aria-label="Move {g.name} up">Up</button>
			<button type="button" class={mutedBtn} disabled={i === list.length - 1} onclick={() => groupStore.moveCluster(g.id, 1)} aria-label="Move {g.name} down">Down</button>
			<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => (editing = g)}>Edit</button>
			<button
				type="button"
				class="text-xs font-semibold {confirmDelete === g.id ? 'text-status-absent-text' : 'text-text-muted hover:text-status-absent-text'}"
				onclick={() => (confirmDelete === g.id ? (groupStore.removeCluster(g.id), (confirmDelete = null)) : (confirmDelete = g.id))}
			>
				{confirmDelete === g.id ? 'Confirm delete' : 'Delete'}
			</button>
		</li>
	{/each}

	<li class="flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 {result.unassigned.length ? 'bg-status-late-bg/40' : 'bg-inset'}">
		<span class="size-7 shrink-0"></span>
		<div class="flex-1">
			<p class="text-sm font-semibold text-text-primary">Not assigned</p>
			<p class="text-xs text-text-muted">{result.unassigned.length ? `No ${label.one} rule matches these people.` : `Everyone has a ${label.one}.`}</p>
		</div>
		<button
			type="button"
			class="rounded-lg px-2.5 py-1 text-xs font-semibold {result.unassigned.length ? 'bg-status-late-bg text-status-late-text' : 'bg-surface text-text-muted'}"
			onclick={() => (viewing = { title: `Without a ${label.one}`, subtitle: 'Add or widen a rule to place them.', people: result.unassigned })}
		>
			{result.unassigned.length} {result.unassigned.length === 1 ? 'person' : 'people'}
		</button>
	</li>
</ol>

<div class="mt-4 flex max-w-xl items-start gap-2">
	<div class="flex-1"><Input placeholder="New {label.one} name" aria-label="New {label.one} name" bind:value={newName} error={addError ?? undefined} onkeydown={(e) => e.key === 'Enter' && add()} /></div>
	<Button onclick={add}>Add {label.one}</Button>
</div>

{#if editing}
	<RuleEditor group={editing} onclose={() => (editing = null)} />
{/if}
{#if viewing}
	<PeopleDrawer {...viewing} also={(id) => (result.byEmployee.get(id)?.also ?? []).map(nameOf)} onclose={() => (viewing = null)} />
{/if}
