<!-- Admin Overview › Exit interview: totals only (design D3). The data layer never hands over names or single answers;
	 a question with fewer than 3 answers shows "Too few answers to show". -->
<script lang="ts">
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import { interviewStats } from '$lib/data/exit-cases/analytics';
	import { MIN_ANSWERS } from '$lib/data/exit-cases/analyticsCore';
	import HBars from '$lib/components/learning-development/overview/HBars.svelte';
	import { CARD, H, SUB } from './ui';

	let { cases }: { cases: ExitRequest[] } = $props();

	const s = $derived(interviewStats(cases));
	const ratings = $derived(s.questions.filter((q) => q.kind === 'rating'));
	const choices = $derived(s.questions.filter((q) => q.kind === 'choice'));
	const texts = $derived(s.questions.filter((q) => q.kind === 'text'));
	const HIDDEN = 'Too few answers to show';
</script>

<div class="space-y-6">
	<p class="text-xs text-text-muted">
		{s.answered} employee{s.answered === 1 ? '' : 's'} answered. Answers are shown as totals only, never by person; a question with fewer than {MIN_ANSWERS} answers is not shown.
	</p>

	<section class={CARD}>
		<h3 class={H}>Ratings</h3>
		<p class="{SUB} mb-4">Average out of 5, with the number of answers.</p>
		<ul class="divide-y divide-border-default border-y border-border-default">
			{#each ratings as q (q.id)}
				<li class="flex items-center gap-4 py-3">
					<span class="min-w-0 flex-1 text-sm text-text-primary">{q.text}</span>
					{#if q.hidden}
						<span class="text-xs text-text-muted">{HIDDEN}</span>
					{:else if q.kind === 'rating'}
						<span class="h-2 w-32 shrink-0 bg-inset" aria-hidden="true"><span class="block h-full bg-primary" style="width: {(q.average / 5) * 100}%"></span></span>
						<span class="w-24 shrink-0 text-right text-sm font-bold tabular-nums text-text-primary">{q.average} <span class="text-xs font-normal text-text-muted">· {q.answers}</span></span>
					{/if}
				</li>
			{:else}<li class="py-3 text-xs text-text-muted">No rating questions answered yet.</li>{/each}
		</ul>
	</section>

	<div class="grid gap-6 xl:grid-cols-2">
		{#each choices as q (q.id)}
			<section class={CARD}>
				<h3 class={H}>{q.text}</h3>
				<p class="{SUB} mb-4">{q.answers} answers</p>
				{#if q.hidden}<p class="text-xs text-text-muted">{HIDDEN}</p>
				{:else if q.kind === 'choice'}<HBars rows={q.options.map((o) => ({ key: o.label, label: o.label, value: o.count }))} color="var(--viz-3)" />{/if}
			</section>
		{/each}
	</div>

	{#each texts as q (q.id)}
		<section class={CARD}>
			<h3 class={H}>{q.text}</h3>
			<p class="{SUB} mb-4">Written answers, without names, in no particular order.</p>
			{#if q.hidden}<p class="text-xs text-text-muted">{HIDDEN}</p>
			{:else if q.kind === 'text'}
				<ul class="divide-y divide-border-default border-y border-border-default">
					{#each q.texts as t, i (i)}<li class="py-2.5 text-sm text-text-secondary">“{t}”</li>{/each}
				</ul>
			{/if}
		</section>
	{/each}
</div>
