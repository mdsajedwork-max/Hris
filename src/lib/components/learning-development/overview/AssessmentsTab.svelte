<!-- Learning Overview, Assessments tab (ld-overview-redesign): pass-rate trend, score distribution split at the pass mark,
	 results waiting for verification (only when there are some), and the five hardest questions -->
<script lang="ts">
	import { assessmentSummary, enrollments, monthly, type Data } from '$lib/data/learning-development/progress/metrics';
	import Columns from './Columns.svelte';
	import HBars from './HBars.svelte';
	import TrendChart from './TrendChart.svelte';
	import VerifyQueue from './VerifyQueue.svelte';
	import { isAdmin, ldRole } from '$lib/data/learning-development/role.svelte';

	let { data }: { data: Data; base: string } = $props();

	const s = $derived(assessmentSummary(data));
	const months = $derived(monthly(data));
	const waiting = $derived(enrollments(data).filter((x) => x.p.attempts.some((a) => a.kind === 'final' && a.verified === false)).length);
	const PASS = 60;

	const CARD = 'rounded-xl border border-border-default bg-surface p-5';
	const H = 'text-sm font-bold text-text-primary';
	const SUB = 'mt-0.5 mb-4 text-xs text-text-muted';
</script>

<div class="space-y-6">
	<!-- Verification is the L&D Admin's (D11), shown only while results wait -->
	{#if isAdmin(ldRole.role) && waiting}<section class={CARD}><VerifyQueue {data} /></section>{/if}

	{#if !s.attempts}
		<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No assessment attempts yet.</p>
	{:else}
		<div class="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
			<section class={CARD}>
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class={H}>Pass rate over time</h3>
					<p class="text-xs text-text-muted">Overall <span class="font-bold text-text-primary">{s.passRate === null ? '—' : `${Math.round(s.passRate)}%`}</span> · {s.attempts} attempts</p>
				</div>
				<p class={SUB}>Share of final-test attempts passed each month.</p>
				<TrendChart labels={months.map((m) => m.label)} series={[{ label: 'Pass rate', color: 'var(--viz-good)', values: months.map((m) => m.passRate) }]} max={100} suffix="%" />
			</section>
			<section class={CARD}>
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class={H}>Score distribution</h3>
					<p class="text-xs text-text-muted">Average <span class="font-bold text-text-primary">{s.avgScore === null ? '—' : `${s.avgScore}%`}</span></p>
				</div>
				<p class={SUB}>Final attempts per score band; green bands are at or above the {PASS}% pass mark.</p>
				<Columns cols={s.bands.map((n, i) => ({ key: String(i), label: `${i * 10}`, value: n, color: i * 10 >= PASS ? 'var(--viz-good)' : 'var(--viz-idle)', note: `${i * 10}–${i === 9 ? 100 : i * 10 + 9}% · ${n} attempts` }))} height={170} />
			</section>
		</div>

		<section class={CARD}>
			<h3 class={H}>Hardest questions</h3>
			<p class={SUB}>The five questions answered correctly least often, across all final tests.</p>
			{#if s.hardest.length}
				<HBars sort={false} max={100} suffix="%" color="var(--viz-bad)" rows={s.hardest.slice(0, 5).map((h) => ({ key: `${h.c.id}-${h.q.id}`, label: h.q.text, value: Math.round(h.rate), note: h.c.title }))} />
			{:else}
				<p class="text-sm text-text-muted">Not enough answers yet.</p>
			{/if}
		</section>
	{/if}
</div>
