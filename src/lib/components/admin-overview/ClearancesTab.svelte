<!-- Admin Overview › Clearances: how fast each department releases, how often it rejects, dues and open checklist items -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import { clearanceStats, duesTotals, openItemsByDept } from '$lib/data/exit-cases/analytics';
	import { money } from '$lib/data/self-exit/format';
	import HBars from '$lib/components/learning-development/overview/HBars.svelte';
	import { CARD, H, SUB, reportHref } from './ui';

	let { cases }: { cases: ExitRequest[] } = $props();

	const stats = $derived(clearanceStats(cases));
	const dues = $derived(duesTotals(cases));
	const items = $derived(openItemsByDept(cases));
	const toPending = (dept: string) => goto(reportHref('clearances', { dept }));
</script>

<div class="space-y-6">
	<dl class="grid gap-px border border-border-default bg-border-default sm:grid-cols-3">
		<div class="bg-surface px-5 py-4">
			<dt class="text-xs text-text-muted">Open clearances</dt>
			<dd class="mt-0.5 text-2xl font-extrabold tabular-nums text-text-primary">{stats.reduce((n, s) => n + s.open, 0)}</dd>
		</div>
		<div class="bg-surface px-5 py-4">
			<dt class="text-xs text-text-muted">Dues stated</dt>
			<dd class="mt-0.5 text-2xl font-extrabold tabular-nums text-text-primary">{money(dues.dues)}</dd>
		</div>
		<a href={reportHref('dues')} class="bg-surface px-5 py-4 hover:bg-inset/50">
			<dt class="text-xs text-text-muted">Asset damage</dt>
			<dd class="mt-0.5 text-2xl font-extrabold tabular-nums text-text-primary">{money(dues.damage)}</dd>
		</a>
	</dl>

	<div class="grid gap-6 xl:grid-cols-2">
		<section class={CARD}>
			<h3 class={H}>Days to release, by department</h3>
			<p class="{SUB} mb-4">Average working days from opening to release, slowest first. Pick one to see its pending clearances.</p>
			<HBars rows={stats.filter((s) => s.released).map((s) => ({ key: s.key, label: s.label, value: s.avgDays, note: `${s.released} released` }))} suffix=" d" onselect={toPending} />
		</section>
		<section class={CARD}>
			<h3 class={H}>Rejected at least once</h3>
			<p class="{SUB} mb-4">Share of each department's clearances it sent back to the employee.</p>
			<HBars rows={stats.map((s) => ({ key: s.key, label: s.label, value: s.rejectedPct }))} max={100} suffix="%" color="var(--viz-2)" onselect={toPending} />
		</section>
	</div>

	<section class={CARD}>
		<h3 class={H}>Checklist items still open</h3>
		<p class="{SUB} mb-4">Items not ticked yet on open cases, by department.</p>
		{#if items.length}
			<HBars rows={items} color="var(--viz-4)" onselect={toPending} />
		{:else}<p class="text-xs text-text-muted">Every checklist item is ticked.</p>{/if}
	</section>
</div>
