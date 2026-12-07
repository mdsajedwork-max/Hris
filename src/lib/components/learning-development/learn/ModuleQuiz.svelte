<!-- A module's quiz, or a lesson quiz/test (`check`, ld-lesson-types-followups), in the player (design D5): untimed, retried without limit, the best score kept -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import QuestionCard from './QuestionCard.svelte';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { scoreAnswers } from '$lib/data/learning-development/progress/test';
	import type { Check, Module } from '$lib/data/learning-development/training/types';

	let { trainingId, personId, module: m, check, flush = false, eyebrow = '' }: { trainingId: string; personId: string; module?: Module; check?: { key: string; quiz: Check }; /** Edge to edge inside a frame: the question list has no side gaps, borders or rounding */ flush?: boolean; /** Small heading above the quiz facts, as one header (e.g. "After the lesson · Quiz · must pass") */ eyebrow?: string } = $props();
	const PAD = $derived(flush ? 'mx-6' : '');

	const quiz = $derived(check ? check.quiz : m!.quiz!);
	const best = $derived(check ? progressStore.get(trainingId, personId).checks?.[check.key] : progressStore.get(trainingId, personId).quizzes[m!.id]);
	let answers = $state<Record<string, string[]>>({});
	let result = $state<ReturnType<typeof scoreAnswers> | null>(null);
	const answered = $derived(quiz.questions.filter((q) => answers[q.id]?.length).length);

	function submit() {
		result = scoreAnswers(quiz.questions, answers);
		if (check) progressStore.recordCheck(trainingId, personId, check.key, result.pct, quiz.passPct);
		else progressStore.recordQuiz(trainingId, personId, m!.id, result.pct, quiz.passPct);
	}
	function retry() {
		answers = {};
		result = null;
	}
</script>

<div class="space-y-5 {flush && !result ? 'pb-6' : ''}">
	<!-- One header row: the facts as the title on the left; what this is and the best score so far on the right -->
	<div class="{PAD} flex flex-wrap items-center justify-between gap-3">
		<p class="text-base font-bold text-text-primary">{quiz.questions.length} question{quiz.questions.length === 1 ? '' : 's'} · pass mark {quiz.passPct}%</p>
		<span class="flex items-center gap-3">
			{#if eyebrow}<span class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{eyebrow}</span>{/if}
			{#if best}<span class="rounded-full px-2.5 py-1 text-xs font-semibold {best.passed ? 'bg-status-present-bg text-status-present-text' : 'bg-inset text-text-primary'}">Best {best.best}%{best.passed ? ' · Passed' : ''}</span>{/if}
		</span>
	</div>

	<!-- One row per question: hairline between them, white and off-white in turn so they are easy to tell apart -->
	<div class="divide-y divide-border-default {flush ? 'border-y' : 'border'} border-border-default">
		{#each quiz.questions as q, i (q.id)}
			<div class="{flush ? 'px-6' : 'px-5'} py-4 odd:bg-surface even:bg-surface-alt">
				<QuestionCard {q} n={i + 1} bind:picked={() => answers[q.id] ?? [], (v) => (answers[q.id] = v)} reveal={!!result} />
			</div>
		{/each}
	</div>

	{#if result}
		{@const passed = result.pct >= quiz.passPct}
		<!-- The result as one coloured band, no border; inside a frame it runs edge to edge to the bottom -->
		<div class="flex flex-wrap items-center justify-between gap-3 {flush ? '-mt-5 px-6 py-4' : 'rounded-lg px-4 py-3'} {passed ? 'bg-status-present-bg' : 'bg-status-absent-bg'}">
			<p class="text-sm font-semibold {passed ? 'text-status-present-text' : 'text-status-absent-text'}">{result.pct}% · {passed ? 'Passed' : `Not passed, you need ${quiz.passPct}%`}</p>
			<Button variant="outline" size="sm" class="!bg-white" onclick={retry}>Try again</Button>
		</div>
	{:else}
		<div class="{PAD} flex items-center justify-between gap-3">
			<span class="text-xs text-text-muted">{answered} of {quiz.questions.length} answered</span>
			<Button size="sm" onclick={submit} disabled={!answered}>Submit answers</Button>
		</div>
	{/if}
</div>
