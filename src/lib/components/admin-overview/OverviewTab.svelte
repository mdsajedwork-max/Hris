<!-- Admin Overview › Overview: insight tiles, the stage funnel, exits by month and reasons for leaving -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import { exitsByMonth, insights, reasons, stageFunnel } from '$lib/data/exit-cases/analytics';
	import Columns from '$lib/components/learning-development/overview/Columns.svelte';
	import Donut from '$lib/components/learning-development/overview/Donut.svelte';
	import Funnel from '$lib/components/learning-development/overview/Funnel.svelte';
	import InsightTile from '$lib/components/learning-development/overview/InsightTile.svelte';
	import { CARD, H, SUB, reportHref } from './ui';

	let { cases, today }: { cases: ExitRequest[]; today: string } = $props();

	const tips = $derived(insights(cases, today));
	const months = $derived(exitsByMonth(cases, today));
	const why = $derived(reasons(cases));
</script>

<div class="space-y-6">
	<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
		{#each tips as tip (tip.label)}
			<InsightTile tip={{ ...tip, link: undefined }} href={tip.link ? `/offboarding-management/${tip.link}` : undefined} />
		{/each}
	</div>

	<div class="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
		<section class={CARD}>
			<h3 class={H}>Exits by month</h3>
			<p class="{SUB} mb-4">Resignations submitted each month, last 12 months.</p>
			<Columns cols={months} empty="No exits" />
		</section>
		<section class={CARD}>
			<h3 class={H}>Reasons for leaving</h3>
			<p class="{SUB} mb-4">Resignations by the reason given. Pick a part to see those cases.</p>
			{#if why.length}
				<Donut parts={why} caption="resignations" onselect={() => goto(reportHref('register', { type: 'Resignation' }))} />
			{:else}<p class="text-xs text-text-muted">No resignations yet.</p>{/if}
		</section>
	</div>

	<section class={CARD}>
		<h3 class={H}>Where cases are</h3>
		<p class="{SUB} mb-4">How many cases reached each stage, from application to payment.</p>
		<Funnel stages={stageFunnel(cases)} />
	</section>
</div>
