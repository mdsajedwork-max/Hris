<!-- The employee's exit interview questionnaire: the questions HR's template gave this case (Exit Settings › Exit interview).
	 Sent answers read back and can be changed until HR records the interview as done. Answers are visible to HR only. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button, Textarea } from '$lib/components/ui';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { interviewFor, missingAnswers, showAnswer } from '$lib/data/self-exit/interview';
	import { formatDateTime } from '$lib/data/offboardingDates';
	import { EDGE_LIST } from '../shared/edge';
	import Section from '../shared/Section.svelte';
	import StatusMark from '../shared/StatusMark.svelte';

	/** readonly (Overview): answers only; answering happens on the Progress tab */
	let { readonly = false }: { readonly?: boolean } = $props();
	const req = $derived(x.current!);
	const ei = $derived(req.exitInterview);
	const qs = $derived(ei.questions ?? interviewFor(req.route));
	const done = $derived(ei.status === 'done');

	let answers = $state<Record<string, string>>(untrack(() => ({ ...(x.current?.exitInterview.answers ?? {}) })));
	let editing = $state(untrack(() => !x.current?.exitInterview.answeredAt));
	let missing = $state<string[]>([]);

	function send() {
		missing = missingAnswers(qs, answers);
		if (missing.length) return document.getElementById(`q-${missing[0]}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
		x.answerInterview(answers);
		editing = false;
	}
	const pick = (id: string, v: string) => ((answers[id] = v), (missing = missing.filter((m) => m !== id)));
	const box = (on: boolean) =>
		`inline-flex h-9 min-w-9 items-center justify-center border px-3 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 ${on ? 'border-primary bg-primary text-white' : 'border-border-default bg-surface text-text-secondary hover:bg-inset'}`;
</script>

{#if req.exitType !== 'Death' && qs.length}
	<div id="exit-interview">
		<Section
			title="Exit interview"
			sub={done ? 'HR has recorded your exit interview.' : editing ? `${qs.length} short questions. Only HR sees your answers.` : `Sent ${formatDateTime(ei.answeredAt)}. HR will read them and may meet you.`}
		>
			{#snippet action()}
				{#if !done && !editing && !readonly}<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => (editing = true)}>Change answers</button>{/if}
			{/snippet}

			{#if editing && !done && !readonly}
				<ol class={EDGE_LIST}>
					{#each qs as q, i (q.id)}
						{@const bad = missing.includes(q.id)}
						<li id="q-{q.id}" class="bg-surface px-6 py-4 {bad ? 'border-l-2 border-status-absent' : ''}">
							<p class="text-sm font-semibold text-text-primary">
								<span class="mr-1 text-text-muted">{i + 1}.</span>{q.text}{#if q.required}<span class="ml-0.5 text-status-absent">*</span>{/if}
							</p>
							<div class="mt-2.5">
								{#if q.kind === 'rating'}
									<div class="flex flex-wrap items-center gap-3">
										<div class="inline-flex -space-x-px" role="radiogroup" aria-label={q.text}>
											{#each ['1', '2', '3', '4', '5'] as v (v)}
												<button type="button" role="radio" aria-checked={answers[q.id] === v} class={box(answers[q.id] === v)} onclick={() => pick(q.id, v)}>{v}</button>
											{/each}
										</div>
										<span class="text-[11px] text-text-muted">1 is poor, 5 is excellent</span>
									</div>
								{:else if q.kind === 'choice'}
									<div class="flex flex-wrap gap-2" role="radiogroup" aria-label={q.text}>
										{#each q.options ?? [] as o (o)}
											<button type="button" role="radio" aria-checked={answers[q.id] === o} class={box(answers[q.id] === o)} onclick={() => pick(q.id, o)}>{o}</button>
										{/each}
									</div>
								{:else}
									<!-- Not bind:value: the answer starts undefined, and binding undefined to a prop with a fallback throws -->
									<Textarea rows={3} placeholder="Your answer" value={answers[q.id] ?? ''} oninput={(e: Event) => pick(q.id, (e.currentTarget as HTMLTextAreaElement).value)} />
								{/if}
							</div>
							{#if bad}<p class="mt-1.5 text-xs text-status-absent-text" role="alert">Please answer this question.</p>{/if}
						</li>
					{/each}
				</ol>
				<div class="mt-4 flex items-center gap-3">
					<Button onclick={send}>{ei.answeredAt ? 'Send changes' : 'Send answers to HR'}</Button>
					{#if ei.answeredAt}<button type="button" class="text-xs font-semibold text-text-muted hover:underline" onclick={() => (editing = false)}>Cancel</button>{/if}
					{#if missing.length}<span class="text-xs font-semibold text-status-absent-text" role="alert">{missing.length} required question{missing.length === 1 ? '' : 's'} left</span>{/if}
				</div>
			{:else if ei.answeredAt}
				<dl class={EDGE_LIST}>
					{#each qs as q (q.id)}
						<div class="bg-surface px-6 py-3">
							<dt class="text-xs text-text-muted">{q.text}</dt>
							<dd class="mt-0.5 text-sm font-semibold text-text-primary">{showAnswer(q, ei.answers?.[q.id])}</dd>
						</div>
					{/each}
				</dl>
			{:else if !done}
				<p class="text-xs text-text-muted">Not answered yet. <a href="?tab=progress" class="font-semibold text-primary hover:underline">Answer it in Progress</a></p>
			{:else}
				<p class="flex items-center gap-1.5 text-xs text-text-muted"><StatusMark status="confirmed" />HR recorded the interview in person.</p>
			{/if}
		</Section>
	</div>
{/if}
