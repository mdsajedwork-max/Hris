<!-- A dashboard tile: tone accent, short label, one big figure, a caption, a tiny visual, and a link to act on it -->
<script lang="ts">
	import { ArrowRight, Clock, HelpCircle, Hourglass, TrendingUp, Trophy, Users } from '@lucide/svelte';
	import type { Insight } from '$lib/data/learning-development/progress/metrics';

	let { tip, href }: { tip: Insight; href?: string } = $props();

	const ACCENT = { good: 'var(--viz-good)', warn: 'var(--viz-warn)', bad: 'var(--viz-bad)', info: 'var(--viz-1)' };
	const accent = $derived(ACCENT[tip.tone]);
	// One icon per figure, in the tone's colour
	const ICONS: Record<string, typeof Clock> = { Overdue: Clock, 'Leading department': Trophy, 'Not started': Hourglass, 'Retake effect': TrendingUp, 'Hardest question': HelpCircle, Enrollments: Users };
	const Icon = $derived(ICONS[tip.label] ?? Users);
	const R = 16;
	const C = 2 * Math.PI * R;
</script>

<!-- A KPI card: icon badge in the tone's colour, the label, a large figure and its caption; the small chart on the right -->
<div class="flex flex-col rounded-xl border border-border-default bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<div class="flex items-center gap-2.5">
				<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style="background: color-mix(in srgb, {accent} 14%, transparent); color: {accent}"><Icon class="h-[18px] w-[18px]" /></span>
				<p class="truncate text-sm font-semibold text-text-secondary">{tip.label}</p>
			</div>
			<p class="mt-4 text-3xl font-extrabold leading-none text-text-primary">{tip.value}</p>
		</div>

		{#if tip.viz?.kind === 'ring'}
			<svg viewBox="0 0 40 40" class="h-14 w-14 shrink-0 -rotate-90" aria-hidden="true">
				<circle cx="20" cy="20" r={R} fill="none" stroke="var(--viz-grid)" stroke-width="5" />
				<circle cx="20" cy="20" r={R} fill="none" stroke={accent} stroke-width="5" stroke-linecap="round" stroke-dasharray="{(Math.min(tip.viz.pct, 100) / 100) * C} {C}" class="ring" />
			</svg>
		{:else if tip.viz?.kind === 'columns'}
			{@const top = Math.max(...tip.viz.values.map((v) => v.value), 1)}
			<div class="flex h-14 shrink-0 items-end gap-1" aria-hidden="true">
				{#each tip.viz.values as v (v.label)}
					<span class="dotfill w-2 rounded-t-sm" style="height: {Math.max((v.value / top) * 100, 8)}%; --dot-color: {v.label === tip.viz.highlight ? accent : 'var(--viz-idle)'}" title="{v.label}: {v.value}%"></span>
				{/each}
			</div>
		{:else if tip.viz?.kind === 'delta'}
			<div class="flex h-14 shrink-0 items-end gap-1.5" aria-hidden="true">
				<span class="dotfill w-3.5 rounded-t-sm" style="height: {tip.viz.from}%; --dot-color: var(--viz-idle); --dot-delay: 120ms" title="First attempt {tip.viz.from}%"></span>
				<span class="dotfill w-3.5 rounded-t-sm" style="height: {tip.viz.to}%; --dot-color: {accent}" title="Latest attempt {tip.viz.to}%"></span>
			</div>
		{/if}
	</div>

	<p class="mt-2 truncate text-xs text-text-muted" title={tip.caption}>{tip.caption}</p>
	{#if tip.viz?.kind === 'delta'}<p class="text-[11px] text-text-muted">first {tip.viz.from}% → latest {tip.viz.to}%</p>{/if}

	{#if href && tip.linkLabel}
		<a {href} class="mt-auto inline-flex items-center gap-1 border-t border-border-default pt-3 text-xs font-semibold text-primary hover:underline">{tip.linkLabel} <ArrowRight class="h-3 w-3" /></a>
	{/if}
</div>

<style>
	.ring {
		transition: stroke-dasharray 900ms ease-out;
	}
</style>
