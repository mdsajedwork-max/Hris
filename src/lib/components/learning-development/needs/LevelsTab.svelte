<!-- Levels (ld-tna-levels-clusters): the ordered levels, and the level of each designation. Employees take their designation's level. -->
<script lang="ts">
	import { Button, Input, Select } from '$lib/components/ui';
	import PeopleDrawer from './PeopleDrawer.svelte';
	import { EMPLOYEES, type Employee } from '$lib/data/learning-development/employees';
	import { normTopic } from '$lib/data/learning-development/requests/needs';
	import { designationRows } from '$lib/data/learning-development/tna/groups';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';

	const levels = $derived(groupStore.levels);
	const rows = $derived(designationRows(levels, groupStore.designations, EMPLOYEES));
	const result = $derived(groupStore.levelAssignment);
	const options = $derived([{ value: '', label: 'Unassigned' }, ...levels.map((l) => ({ value: l.id, label: l.name }))]);
	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

	// Levels card
	let newLevel = $state('');
	let levelError = $state<string | null>(null);
	let renaming = $state<{ id: string; name: string } | null>(null);
	let renameError = $state<string | null>(null);
	let confirmDelete = $state<string | null>(null);
	let viewing = $state<{ title: string; subtitle: string; people: Employee[] } | null>(null);

	function addLevel() {
		levelError = groupStore.addLevel(newLevel);
		if (!levelError) newLevel = '';
	}
	function rename() {
		if (!renaming) return;
		renameError = groupStore.renameLevel(renaming.id, renaming.name);
		if (!renameError) renaming = null;
	}

	// Designations table
	let filter = $state<string>('all');
	let search = $state('');
	let newName = $state('');
	let newLevelId = $state('');
	let addError = $state<string | null>(null);
	const shown = $derived(
		rows.filter((r) => (filter === 'all' || (filter === 'none' ? !r.level : r.level === filter)) && (!search.trim() || normTopic(r.name).includes(normTopic(search))))
	);

	function addDesignation() {
		addError = groupStore.addDesignation(newName, newLevelId || null);
		if (!addError) {
			newName = '';
			newLevelId = '';
		}
	}

	const chip = (on: boolean) => `rounded-lg px-3 py-1 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 ${on ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}`;
	const mutedBtn = 'text-xs font-semibold text-text-muted hover:text-text-primary disabled:opacity-40';
</script>

<section aria-labelledby="levels-h">
	<h3 id="levels-h" class="text-sm font-semibold text-text-primary">Levels</h3>
	<ol class="mt-2 space-y-2">
		{#each levels as l, i (l.id)}
			{@const won = result.byGroup.get(l.id) ?? []}
			{@const desig = rows.filter((r) => r.level === l.id).length}
			<li class="rounded-xl border border-border-default px-4 py-3">
				<div class="flex flex-wrap items-center gap-3">
					<span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-inset text-xs font-semibold text-text-muted">{i + 1}</span>
					{#if renaming?.id === l.id}
						<div class="min-w-48 flex-1"><Input aria-label="New name for {l.name}" bind:value={renaming.name} error={renameError ?? undefined} onkeydown={(e) => e.key === 'Enter' && rename()} /></div>
						<Button size="sm" onclick={rename}>Save</Button>
						<Button size="sm" variant="ghost" onclick={() => ((renaming = null), (renameError = null))}>Cancel</Button>
					{:else}
						<div class="min-w-40 flex-1">
							<p class="text-sm font-semibold text-text-primary">{l.name}</p>
							<p class="text-xs text-text-muted">{plural(desig, 'designation')}</p>
						</div>
						<button
							type="button"
							class="rounded-lg px-2.5 py-1 text-xs font-semibold {won.length ? 'bg-primary-soft text-primary' : 'bg-inset text-text-muted'}"
							onclick={() => (viewing = { title: l.name, subtitle: `${plural(won.length, 'person', 'people')} at this level`, people: won })}
						>
							{plural(won.length, 'person', 'people')}
						</button>
						<button type="button" class={mutedBtn} disabled={i === 0} onclick={() => groupStore.moveLevel(l.id, -1)} aria-label="Move {l.name} up">Up</button>
						<button type="button" class={mutedBtn} disabled={i === levels.length - 1} onclick={() => groupStore.moveLevel(l.id, 1)} aria-label="Move {l.name} down">Down</button>
						<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => ((renaming = { id: l.id, name: l.name }), (renameError = null))}>Rename</button>
						<button
							type="button"
							class="text-xs font-semibold {confirmDelete === l.id ? 'text-status-absent-text' : 'text-text-muted hover:text-status-absent-text'}"
							title={desig ? 'Its designations become unassigned' : undefined}
							onclick={() => (confirmDelete === l.id ? (groupStore.removeLevel(l.id), (confirmDelete = null)) : (confirmDelete = l.id))}
						>
							{confirmDelete === l.id ? (desig ? `Confirm: unassign ${plural(desig, 'designation')}` : 'Confirm delete') : 'Delete'}
						</button>
					{/if}
				</div>
			</li>
		{/each}
	</ol>
	<div class="mt-3 flex max-w-xl items-start gap-2">
		<div class="flex-1"><Input placeholder="New level name" aria-label="New level name" bind:value={newLevel} error={levelError ?? undefined} onkeydown={(e) => e.key === 'Enter' && addLevel()} /></div>
		<Button onclick={addLevel}>Add level</Button>
	</div>
</section>

<section class="mt-8" aria-labelledby="desig-h">
	<h3 id="desig-h" class="text-sm font-semibold text-text-primary">Designations <span class="font-normal text-text-muted">{rows.length}</span></h3>
	<p class="text-xs text-text-muted">Designations from the employee master always show. You can also list designations nobody holds yet, so they are ready.</p>

	<div class="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by level">
		{#each [{ id: 'all', label: 'All' }, ...levels.map((l) => ({ id: l.id, label: l.name })), { id: 'none', label: 'Unassigned' }] as f (f.id)}
			<button type="button" class={chip(filter === f.id)} aria-pressed={filter === f.id} onclick={() => (filter = f.id)}>
				{f.label} <span class="text-text-muted">{f.id === 'all' ? rows.length : rows.filter((r) => (f.id === 'none' ? !r.level : r.level === f.id)).length}</span>
			</button>
		{/each}
	</div>
	<div class="mt-3"><Input placeholder="Search designations" aria-label="Search designations" bind:value={search} /></div>

	<div class="-mx-6 mt-3 overflow-x-auto border-y border-border-default">
		<table class="w-full min-w-[560px] text-sm">
			<thead class="bg-surface-alt text-left text-xs font-semibold text-text-muted">
				<tr><th class="px-4 py-2">Designation</th><th class="px-4 py-2 text-right">People</th><th class="w-52 px-4 py-2">Level</th><th class="w-20 px-4 py-2"><span class="sr-only">Actions</span></th></tr>
			</thead>
			<tbody>
				{#each shown as r (r.key)}
					<tr class="border-t border-border-default transition-colors hover:bg-inset/50 {r.level ? '' : 'bg-status-late-bg/40'}">
						<td class="px-4 py-2 font-medium text-text-primary">{r.name}</td>
						<td class="px-4 py-2 text-right tabular-nums {r.count ? 'text-text-secondary' : 'text-text-muted'}">{r.count}</td>
						<td class="px-4 py-2"><Select {options} aria-label="Level for {r.name}" bind:value={() => r.level ?? '', (v) => groupStore.setDesignationLevel(r.name, v ? String(v) : null)} /></td>
						<td class="px-4 py-2 text-right">
							{#if !r.count}<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent-text" onclick={() => groupStore.removeDesignation(r.name)}>Remove</button>{/if}
						</td>
					</tr>
				{:else}
					<tr><td colspan="4" class="px-4 py-8 text-center text-sm text-text-muted">No designations match.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="mt-3 flex flex-wrap items-start gap-2">
		<div class="min-w-56 flex-1"><Input placeholder="Add a designation, e.g. Area Manager" aria-label="New designation" bind:value={newName} error={addError ?? undefined} /></div>
		<div class="w-44"><Select options={levels.map((l) => ({ value: l.id, label: l.name }))} placeholder="Level" aria-label="Level for the new designation" bind:value={newLevelId} /></div>
		<Button onclick={addDesignation}>Add designation</Button>
	</div>
</section>

{#if viewing}
	<PeopleDrawer {...viewing} onclose={() => (viewing = null)} />
{/if}
