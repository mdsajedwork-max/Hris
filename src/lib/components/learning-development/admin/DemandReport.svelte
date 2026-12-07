<!-- The demand report of a closed cycle (ld-tna-mdp-admin; LMS_TNA_Workflow_Plan §6 T2): HR Approved lines by course, with level,
	 cluster and location breakdowns, and a CSV of course × level × cluster × location. What planning (P5) starts from. -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import Breakdown from '$lib/components/learning-development/needs/Breakdown.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { demandReport, reportCsv } from '$lib/data/learning-development/tna/admin';
	import type { Cycle } from '$lib/data/learning-development/tna/types';

	let { cycle }: { cycle: Cycle } = $props();
	const report = $derived(demandReport(cycle, cycleStore.visibleMdps));
	const total = $derived(report.rows.reduce((n, r) => n + r.total, 0));
	let openKey = $state('');
	const items = (m: Map<string, number>) => [...m].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);

	function download() {
		const href = URL.createObjectURL(new Blob(['﻿' + reportCsv(cycle, report.rows)], { type: 'text/csv;charset=utf-8' }));
		const a = Object.assign(document.createElement('a'), { href, download: `TNA-Demand-${cycle.period}.csv` });
		a.click();
		URL.revokeObjectURL(href);
	}
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-center gap-3">
		<p class="text-sm text-text-secondary">{total} approved training{total === 1 ? '' : 's'} across {report.rows.length} course{report.rows.length === 1 ? '' : 's'}.{#if report.undecided} <span class="text-status-late-text">{report.undecided} still undecided in HR review.</span>{/if}</p>
		<Button size="sm" variant="outline" class="ml-auto" disabled={!report.rows.length} onclick={download}>Export CSV</Button>
	</div>
	{#if report.rows.length}
		<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default">
			{#each report.rows as r (r.key)}
				<li>
					<button type="button" class="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-inset/40" aria-expanded={openKey === r.key} onclick={() => (openKey = openKey === r.key ? '' : r.key)}>
						<span class="min-w-0 flex-1 truncate text-sm font-semibold text-text-primary">{r.title}{#if r.newCourse}<span class="ml-2 rounded-md bg-status-late-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-late-text">New course</span>{/if}</span>
						<span class="rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">{r.total} people</span>
					</button>
					{#if openKey === r.key}
						<div class="grid gap-5 border-t border-border-default p-4 md:grid-cols-3">
							<Breakdown title="level" items={items(r.byLevel)} label={(k) => k} selected="" onpick={() => {}} />
							<Breakdown title="cluster" items={items(r.byCluster)} label={(k) => k} selected="" onpick={() => {}} />
							<Breakdown title="location" items={items(r.byLocation)} label={(k) => k} selected="" onpick={() => {}} />
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="-mx-6 border-y border-border-default px-4 py-10 text-center text-sm text-text-muted">No training was approved by HR in this cycle.</p>
	{/if}
</div>
