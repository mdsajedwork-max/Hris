<!-- Admin Overview › Attrition: who is leaving, by department, route, tenure band and job type, and notice shortfall -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import { attrition } from '$lib/data/exit-cases/analytics';
	import HBars from '$lib/components/learning-development/overview/HBars.svelte';
	import { CARD, H, SUB, reportHref } from './ui';

	let { cases }: { cases: ExitRequest[] } = $props();

	const a = $derived(attrition(cases));
</script>

<div class="space-y-6">
	<dl class="grid gap-px border border-border-default bg-border-default sm:grid-cols-2">
		<div class="bg-surface px-5 py-4">
			<dt class="text-xs text-text-muted">Leavers</dt>
			<dd class="mt-0.5 text-2xl font-extrabold tabular-nums text-text-primary">{a.total}</dd>
		</div>
		<a href={reportHref('shortfall')} class="bg-surface px-5 py-4 hover:bg-inset/50">
			<dt class="text-xs text-text-muted">Served less notice than required</dt>
			<dd class="mt-0.5 text-2xl font-extrabold tabular-nums text-text-primary">{a.shortfallPct}% <span class="text-xs font-normal text-text-muted">of {a.acceptedCount} accepted</span></dd>
		</a>
	</dl>

	<div class="grid gap-6 xl:grid-cols-2">
		<section class={CARD}>
			<h3 class={H}>By department</h3>
			<p class="{SUB} mb-4">Pick a department to list its exits.</p>
			<HBars rows={a.department} onselect={(dept) => goto(reportHref('register', { dept }))} />
		</section>
		<section class={CARD}>
			<h3 class={H}>By tenure</h3>
			<p class="{SUB} mb-4">Years from joining to the last working day.</p>
			<HBars rows={a.tenure} sort={false} color="var(--viz-6)" />
		</section>
		<section class={CARD}>
			<h3 class={H}>By route</h3>
			<p class="{SUB} mb-4">Corporate, Factory and Sales.</p>
			<HBars rows={a.route} color="var(--viz-3)" onselect={(route) => goto(reportHref('register', { route }))} />
		</section>
		<section class={CARD}>
			<h3 class={H}>By job type</h3>
			<p class="{SUB} mb-4">The employment type at exit.</p>
			<HBars rows={a.jobType} color="var(--viz-4)" />
		</section>
	</div>
</div>
