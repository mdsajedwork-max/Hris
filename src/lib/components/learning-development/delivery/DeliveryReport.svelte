<!-- Delivery report of a closed cycle (ld-tna-delivery; LMS_TNA_Workflow_Plan §6 T14): TNA demand against what was delivered,
	 man-hours, cost and ratings per course, with totals and a CSV. -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { deliveryCsv, deliveryReport, type DeliveryRow } from '$lib/data/learning-development/tna/delivery';
	import type { Cycle } from '$lib/data/learning-development/tna/types';

	let { cycle }: { cycle: Cycle } = $props();
	const report = $derived(deliveryReport(cycle, cycleStore.visibleMdps, cycleStore.batches, (id) => trainingStore.byId(id), (tid, eid) => progressStore.get(tid, eid)));
	const money = (n: number | null) => (n === null ? '—' : n.toLocaleString());
	const COLS: [string, (r: DeliveryRow) => string | number][] = [
		['Approved', (r) => r.approved],
		['Enrolled', (r) => r.enrolled],
		['Completed', (r) => r.completed],
		['No-show', (r) => r.noShow],
		['Deferred', (r) => r.deferred],
		['Delivered', (r) => `${r.deliveredPct}%`],
		['Man-hours', (r) => r.manHours],
		['Planned cost', (r) => money(r.plannedCost)],
		['Actual cost', (r) => (r.actualRecorded ? money(r.actualCost) : 'Not recorded')],
		['Per completed', (r) => money(r.perCompleted)],
		['Feedback', (r) => r.avgFeedback ?? '—'],
		['Effectiveness', (r) => r.avgEffectiveness ?? '—']
	];

	function download() {
		const href = URL.createObjectURL(new Blob(['﻿' + deliveryCsv(cycle, report)], { type: 'text/csv;charset=utf-8' }));
		const a = Object.assign(document.createElement('a'), { href, download: `TNA-Delivery-${cycle.period}.csv` });
		a.click();
		URL.revokeObjectURL(href);
	}
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-center gap-3">
		<p class="text-sm text-text-secondary">{report.total.completed} of {report.total.approved} approved trainings delivered ({report.total.deliveredPct}%) · {report.total.manHours} man-hours · actual cost {money(report.total.actualCost)}.</p>
		<Button size="sm" variant="outline" class="ml-auto" disabled={!report.rows.length} onclick={download}>Export CSV</Button>
	</div>
	{#if report.rows.length}
		<div class="-mx-6 overflow-x-auto border-y border-border-default" data-guide="delivery-table">
			<table class="w-full text-sm">
				<thead class="bg-surface-alt text-[11px] font-semibold text-text-muted">
					<tr>
						<th class="sticky left-0 bg-surface-alt px-4 py-2 text-left">Course</th>
						{#each COLS as [h] (h)}<th class="whitespace-nowrap px-3 py-2 text-right">{h}</th>{/each}
					</tr>
				</thead>
				<tbody class="divide-y divide-border-default">
					{#each [...report.rows, report.total] as r (r.key)}
						<tr class={r.key === 'total' ? 'bg-surface-alt font-semibold' : ''}>
							<td class="sticky left-0 max-w-64 truncate px-4 py-2 text-text-primary {r.key === 'total' ? 'bg-surface-alt' : 'bg-surface'}">{r.title}</td>
							{#each COLS as [h, v] (h)}<td class="whitespace-nowrap px-3 py-2 text-right tabular-nums">{v(r)}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="text-[11px] text-text-muted">Planned cost: people placed or enrolled × the batch's cost per head. Actual cost: people enrolled × cost per head. Ratings are out of 5.</p>
	{:else}
		<p class="text-sm text-text-muted">No approved training in this cycle yet.</p>
	{/if}
</div>
