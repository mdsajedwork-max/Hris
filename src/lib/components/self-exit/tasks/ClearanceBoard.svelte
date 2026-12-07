<!-- Department clearances in a merged-border grid; departments work in parallel (FR-CLR-03) -->
<script lang="ts">
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { releasedCount } from '$lib/data/self-exit/clearance';
	import { money } from '$lib/data/self-exit/format';
	import { EDGE_GRID } from '../shared/edge';
	import Section from '../shared/Section.svelte';
	import ChecklistList from './ChecklistList.svelte';
	import ClearanceCell from './ClearanceCell.svelte';

	const req = $derived(x.current!);
	const count = $derived(releasedCount(req));
	const dues = $derived(req.clearances.reduce((s, c) => s + (c.duesAmount ?? 0), 0));
</script>

<div id="clearance-board" class="scroll-mt-6 space-y-6">
	<Section title="Department clearances" sub="{count.done} of {count.total} released. Departments work in parallel, and HR continues once all have released you.">
		<ul class="{EDGE_GRID} sm:grid-cols-2 xl:grid-cols-4">
			{#each req.clearances as task (task.id)}
				{@const due = x.plan.find((i) => i.clearanceId === task.id)?.due}
				<ClearanceCell {task} {due} overdue={x.isOverdue(due)} />
			{/each}
		</ul>
		{#if dues > 0}
			<p class="mt-2 text-xs text-text-secondary">Dues of <span class="font-semibold text-text-primary">{money(dues)}</span> are deducted from your final settlement.</p>
		{/if}
	</Section>

	<ChecklistList clearances={req.clearances} />
</div>
