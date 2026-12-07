<!-- Plan tab of a closed cycle (ld-tna-batches, ld-tna-period-budget): Trainings, the live trainings from the MDPs' training
	 column, largest first, with their counts and batches (and the minimum batch size; HR can assign a training directly); then
	 E-learning courses, from the MDPs' Course column, each costed once for everyone enrolled. Both count in the budget. -->
<script lang="ts">
	import OverTotal from '../calendar/OverTotal.svelte';
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui';
	import { NUMBER_FIELD } from '$lib/components/exit-settings/fieldClass';
	import CourseBatches from './CourseBatches.svelte';
	import CoursePlans from './CoursePlans.svelte';
	import DirectAssign from './DirectAssign.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { participantsOf } from '$lib/data/learning-development/requests/needs';
	import { courseSummary, minOf } from '$lib/data/learning-development/tna/batches';
	import type { Cycle } from '$lib/data/learning-development/tna/types';

	let { cycle }: { cycle: Cycle } = $props();
	let min = $state(untrack(() => minOf(cycle)));
	let minErr = $state('');
	// From the calendar (ld-tna-calendar-budget): ?course=<key> opens it, &month=YYYY-MM starts a new batch in that month
	let open = $state(page.url.searchParams.get('course') ?? '');
	const startMonth = page.url.searchParams.get('month') ?? undefined;
	let assigning = $state(false);
	const rows = $derived(courseSummary(cycle, cycleStore.visibleMdps, cycleStore.batches));

	// A batch's training can also be published or changed from the training list: bring its people's lines up to date
	$effect(() => {
		const linked = trainingStore.trainings.filter((t) => untrack(() => cycleStore.batchOfTraining(t.id))).map((t) => [t.id, participantsOf(t), t.status === 'published'] as const);
		untrack(() => {
			linked.forEach(([id, people, pub]) => cycleStore.syncBatch(id, [...people], pub));
			cycleStore.refreshDelivery();
		});
	});

	function saveMin() {
		minErr = cycleStore.setMinBatch(cycle.id, Number(min)) ?? '';
	}
	const cell = 'w-20 text-right tabular-nums';
</script>

<div class="space-y-4">
	<div class="overflow-hidden rounded-xl empty:hidden"><OverTotal {cycle} /></div>
	<div>
		<h3 class="text-sm font-bold text-text-primary">Trainings</h3>
		<p class="text-xs text-text-muted">Live trainings employees chose in their MDP. Plan them in batches; each batch's expenses count in the budget.</p>
	</div>
	<div class="flex flex-wrap items-end gap-3">
		<label class="space-y-1">
			<span class="block text-[11px] font-semibold text-text-muted">Minimum batch size (in person)</span>
			<input type="number" min="1" step="1" class={NUMBER_FIELD} bind:value={min} onchange={saveMin} />
		</label>
		{#if minErr}<p class="text-xs font-medium text-status-absent" role="alert">{minErr}</p>{/if}
		{#if !assigning}<Button size="sm" variant="outline" class="ml-auto" onclick={() => (assigning = true)}>Assign a training directly</Button>{/if}
	</div>
	{#if assigning}<DirectAssign {cycle} onclose={() => (assigning = false)} />{/if}

	<div class="-mx-6 overflow-hidden border-y border-border-default" data-guide="plan-courses">
		<div class="flex items-center gap-2 border-b border-border-default bg-surface-alt px-4 py-2 text-[11px] font-semibold text-text-muted">
			<span class="flex-1">Training</span><span class={cell}>Approved</span><span class={cell}>Placed</span><span class={cell}>Enrolled</span><span class={cell}>Waiting</span><span class={cell}>Deferred</span><span class={cell}>To place</span>
		</div>
		<ul class="divide-y divide-border-default">
			{#each rows as r (r.key)}
				<li>
					<button type="button" class="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-surface-alt/60" aria-expanded={open === r.key} onclick={() => (open = open === r.key ? '' : r.key)}>
						<span class="min-w-0 flex-1 truncate font-semibold text-text-primary">{r.title}{#if r.key.startsWith('new:')}<span class="ml-2 rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-semibold text-primary">New course</span>{/if} <span class="text-xs font-normal text-text-muted">· {r.batches.length} {r.batches.length === 1 ? 'batch' : 'batches'}</span></span>
						<span class={cell}>{r.approved}</span><span class={cell}>{r.placed}</span><span class={cell}>{r.enrolled}</span><span class={cell}>{r.waitlisted}</span><span class={cell}>{r.deferred}</span>
						<span class="{cell} font-semibold {r.toPlace ? 'text-primary' : 'text-text-muted'}">{r.toPlace}</span>
					</button>
					{#if open === r.key}<CourseBatches {cycle} row={r} {startMonth} />{/if}
				</li>
			{:else}
				<li class="px-4 py-6 text-center text-sm text-text-muted">No approved training in this cycle yet. Approve what is left in HR review first.</li>
			{/each}
		</ul>
	</div>

	<CoursePlans {cycle} />
</div>
