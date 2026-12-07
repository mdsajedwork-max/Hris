<!-- Taking a course's pre-test or final test (FDD-02 FR-4.1; design D6) in the offboarding frame (ld-page-shell). ?kind=pre|final.
	 The left panel holds the rules and where the attempt stands; questions and the result sit on the right.
	 A started test is saved with its questions, answers and start time, so a reload continues the same attempt and clock. -->
<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ArrowLeft, Clock, Send } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import QuestionCard from '$lib/components/learning-development/learn/QuestionCard.svelte';
	import { ICON } from '$lib/components/learning-development/learn/panelIcon';
	import { formatDateTime } from '$lib/data/offboardingDates';
	import { formatSeconds } from '$lib/data/learning-development/training/content';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { isLive, progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { requestStore } from '$lib/data/learning-development/requests/store.svelte';
	import { pctOf } from '$lib/data/learning-development/progress/metrics';
	import { attemptQuestions, attemptsLeft, attemptsUsed, rulesOf, secondsLeft, testState } from '$lib/data/learning-development/progress/test';
	import type { Attempt } from '$lib/data/learning-development/progress/types';

	const COURSES = '/learning-development/learn/courses';

	const id = $derived(page.params.id ?? '');
	const kind = $derived<Attempt['kind']>(page.url.searchParams.get('kind') === 'pre' ? 'pre' : 'final');
	const t = $derived(trainingStore.byId(id));
	const personId = $derived(ldRole.personId);
	const course = $derived(t?.kind === 'elearning' && isLive(t) && t.participants.includes(personId) ? t : undefined);
	const p = $derived(progressStore.get(id, personId));
	const rules = $derived(course && rulesOf(course));
	const st = $derived(course && testState(course, p, kind));
	const open = $derived(p.open);
	const label = $derived(kind === 'pre' ? 'Pre-test' : 'Final test');

	// The open attempt's questions, in its own order
	const questions = $derived(course && open && open.kind === kind ? attemptQuestions(course, personId, open.kind, open.n, open.qids) : []);
	let at = $state(0);

	// Just submitted: kept here to show the result and review
	let result = $state<{ a: Attempt; qs: typeof questions } | null>(null);

	let now = $state(Date.now());
	$effect(() => {
		const timer = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(timer);
	});
	const remaining = $derived(course && open && open.kind === kind ? secondsLeft(course, open, now) : null);
	// Time up: submit with what is answered
	$effect(() => {
		if (remaining === 0) submit();
	});

	function start() {
		result = null;
		at = 0;
		progressStore.startTest(id, personId, kind);
	}
	function pick(qid: string, picked: string[]) {
		if (!open) return;
		progressStore.saveAnswers(id, personId, { ...open.answers, [qid]: picked });
	}
	function submit(ask = false) {
		if (!open || open.kind !== kind) return;
		const missing = questions.filter((q) => !open.answers[q.id]?.length).length;
		if (ask && !confirm(missing ? `${missing} question${missing === 1 ? ' is' : 's are'} unanswered and will count as skipped. Submit?` : 'Submit your answers?')) return;
		const qs = questions;
		const a = progressStore.submitTest(id, personId);
		if (a) result = { a, qs };
	}

	let reason = $state('');
	const pending = $derived(requestStore.pendingFor('extend-assessment', id, personId, true));
	const answered = $derived(open ? questions.filter((q) => open.answers[q.id]?.length).length : 0);
	const taking = $derived(!result && !!open && open.kind === kind && questions.length > 0);
	const mine = $derived(p.attempts.filter((a) => a.kind === kind));
	const best = $derived(mine.length ? Math.max(...mine.map((a) => Math.round(pctOf(a)))) : null);
	// The last attempt L&D returned, while no newer final attempt replaced it
	const returned = $derived.by(() => {
		const back = p.returned?.at(-1);
		return back && kind === 'final' && !p.attempts.some((a) => a.kind === 'final' && a.at > back.at) ? back : undefined;
	});
	const BOX = 'rounded-xl border border-border-default p-5';
</script>

{#if !course || !rules || !st}
	<DeskShell eyebrow="Learning &amp; Development · Learn" title={t ? t.title : 'Course not found'} sub={t ? 'You are not enrolled in this course.' : 'There is no course at this address.'} panelTitle="What you can do" base={COURSES}>
		{#snippet panel()}
			<AttentionItem icon={ICON.content} title="Browse courses" text="Ask to join an optional course; L&D approves each request." actionLabel="Browse" href="{COURSES}?tab=browse" />
		{/snippet}
		{#snippet grid()}
			<a href={COURSES} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />Courses &amp; Trainings</a>
		{/snippet}
	</DeskShell>
{:else}
	<DeskShell
		title={course.title}
		eyebrow="Courses &amp; Trainings › Test"
		meta="{label} · {course.code}"
		sub=""
		stats={[
			{ label: 'Questions', value: rules.questions },
			{ label: 'Time limit', value: rules.minutes ? `${rules.minutes} min` : 'None' },
			...(kind === 'final'
				? [
						{ label: 'Pass mark', value: `${rules.passPct}%` },
						{ label: 'Attempts left', value: attemptsLeft(course, p, 'final'), tone: attemptsLeft(course, p, 'final') ? ('plain' as const) : ('absent' as const) }
					]
				: []),
			{ label: 'Best score', value: best === null ? '—' : `${best}%` }
		]}
		base={COURSES}
		selected={id}
	>
		{#snippet grid()}{/snippet}

		<!-- Right: start, the questions, or the result -->
		{#snippet caseView()}
			<div class="space-y-6">
				<a href="{COURSES}/{id}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />Back to the course</a>

				<!-- Only what matters while testing, in one line: time, progress, attempts -->
				<div class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg bg-surface-alt px-4 py-2.5 text-sm">
					{#if taking && remaining !== null}
						<span class="inline-flex items-center gap-1.5 font-bold {remaining < 60 ? 'text-status-absent-text' : 'text-text-primary'}"><Clock class="h-4 w-4" />{formatSeconds(remaining)} left</span>
					{:else if !taking}
						<span class="inline-flex items-center gap-1.5 text-text-secondary"><Clock class="h-4 w-4" />{rules.minutes ? `${rules.minutes} min limit` : 'No time limit'}</span>
					{/if}
					{#if taking}<span class="text-text-secondary">{answered} of {questions.length} answered</span>{/if}
					{#if kind === 'final'}<span class="text-text-secondary">Attempt {attemptsUsed(p, 'final') + (taking ? 0 : 1)} · {attemptsLeft(course, p, 'final')} left</span>{/if}
					{#if !taking}<span class="text-text-secondary">{kind === 'pre' ? 'Does not affect completing the course' : `Pass with ${rules.passPct}%`}</span>{/if}
				</div>
				{#if returned}<p class="rounded-lg bg-status-absent-bg px-4 py-2.5 text-sm text-status-absent-text">Your last attempt was returned: “{returned.reason}” It does not count.</p>{/if}
				{#if st.state === 'exhausted' && rules.extraAttempts && !result}
					{#if pending}
						<p class="rounded-lg bg-surface-alt px-4 py-2.5 text-sm text-text-secondary">You asked for another attempt on {formatDateTime(pending.at)}. L&D will reply.</p>
					{:else}
						<div class="rounded-lg border border-border-default p-4">
							<label class="block text-sm font-semibold text-text-primary" for="reason">Ask for another attempt</label>
							<textarea id="reason" class="{FIELD} mt-1 h-auto w-full py-2" rows="3" placeholder="Why you need another attempt" bind:value={reason}></textarea>
							<div class="mt-2"><GlowCta size="sm" disabled={!reason.trim()} onclick={() => requestStore.requestAttempt(id, personId, reason)}>Send request</GlowCta></div>
						</div>
					{/if}
				{/if}

				{#if result}
					{@const pct = Math.round(pctOf(result.a))}
					<section class={BOX}>
						{#if result.a.verified === false}
							<p class="text-lg font-bold text-text-primary">Submitted, result pending review</p>
							<p class="mt-1 text-sm text-text-secondary">L&D checks final results for this course before they are released. You will see your score here once it is verified.</p>
						{:else if kind === 'pre'}
							<p class="text-sm text-text-secondary">Your pre-test score. It shows where you start; it does not count towards completing the course.</p>
							<p class="mt-2 text-4xl font-extrabold text-text-primary">{pct}%</p>
						{:else}
							<p class="text-4xl font-extrabold {result.a.passed ? 'text-status-present-text' : 'text-status-absent-text'}">{pct}% · {result.a.passed ? 'Passed' : 'Not passed'}</p>
							<p class="mt-1 text-sm text-text-secondary">
								{result.a.marks} of {result.a.total} marks · pass mark {rules.passPct}%{#if !result.a.passed} · {attemptsLeft(course, p, 'final')} attempt{attemptsLeft(course, p, 'final') === 1 ? '' : 's'} left{/if}
							</p>
						{/if}
						<div class="mt-5 flex flex-wrap items-center gap-2">
							{#if kind === 'final' && result.a.verified !== false && !result.a.passed && attemptsLeft(course, p, 'final')}
								<GlowCta size="md" onclick={start}>Try again</GlowCta>
								<Button variant="outline" size="sm" onclick={() => goto(`${COURSES}/${id}`)}>Back to the course</Button>
							{:else}
								<GlowCta size="md" onclick={() => goto(`${COURSES}/${id}`)}>Back to the course</GlowCta>
							{/if}
						</div>
					</section>
					{#if rules.showAnswers && result.a.verified !== false}
						<section>
							<h2 class="text-lg font-bold text-text-primary">Your answers</h2>
							<!-- Same as the quiz: hairline between questions, white and off-white rows, square corners -->
							<div class="mt-4 divide-y divide-border-default border border-border-default">
								{#each result.qs as q, i (q.id)}<div class="px-5 py-4 odd:bg-surface even:bg-surface-alt"><QuestionCard {q} n={i + 1} picked={result.a.picked?.[q.id] ?? []} reveal /></div>{/each}
							</div>
						</section>
					{/if}
				{:else if open && open.kind !== kind}
					<section class={BOX}>
						<p class="text-sm text-text-secondary">You have a {open.kind === 'pre' ? 'pre-test' : 'final test'} open. Finish it first.</p>
						<a href="?kind={open.kind}" class="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Go to the open test</a>
					</section>
				{:else if taking && open}
					{@const q = questions[Math.min(at, questions.length - 1)]}
					<div class="sticky top-[68px] z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-default bg-surface px-4 py-3 shadow-sm">
						<span class="text-sm text-text-secondary">{answered} of {questions.length} answered</span>
						{#if remaining !== null}
							<span class="inline-flex items-center gap-1.5 text-sm font-bold tabular-nums {remaining < 60 ? 'text-status-absent-text' : 'text-text-primary'}" role="timer" aria-label="Time left"><Clock class="h-4 w-4" />{formatSeconds(remaining)}</span>
						{/if}
						<GlowCta size="sm" onclick={() => submit(true)}>
							{#snippet leading()}<Send class="h-3.5 w-3.5" />{/snippet}
							Submit
						</GlowCta>
					</div>

					<nav class="flex flex-wrap gap-1.5" aria-label="Questions">
						{#each questions as x, i (x.id)}
							<button
								type="button"
								aria-current={i === at ? 'step' : undefined}
								aria-label="Question {i + 1}{open.answers[x.id]?.length ? ', answered' : ''}"
								onclick={() => (at = i)}
								class="h-8 w-8 rounded-lg text-xs font-semibold transition-colors {i === at ? 'ring-2 ring-primary' : ''} {open.answers[x.id]?.length ? 'bg-primary text-white' : 'bg-inset text-text-secondary hover:bg-primary-soft'}"
							>
								{i + 1}
							</button>
						{/each}
					</nav>

					<section class={BOX}>
						{#key q.id}
							<QuestionCard {q} n={at + 1} picked={open.answers[q.id] ?? []} onpick={(v) => pick(q.id, v)} />
						{/key}
						<div class="mt-5 flex justify-between gap-2">
							<Button size="sm" variant="outline" disabled={at === 0} onclick={() => at--}>Previous</Button>
							{#if at < questions.length - 1}<Button size="sm" onclick={() => at++}>Next</Button>{:else}<GlowCta size="sm" onclick={() => submit(true)}>Submit</GlowCta>{/if}
						</div>
					</section>
				{:else if st.state === 'available'}
					<section class={BOX}>
						<h2 class="text-lg font-bold text-text-primary">Ready when you are</h2>
						<p class="mt-1 text-sm text-text-secondary">
							{rules.questions} questions{rules.minutes ? `, ${rules.minutes} minutes` : ''}.{kind === 'final' ? ` You need ${rules.passPct}% to pass.` : ' One attempt.'}
						</p>
						<div class="mt-5"><GlowCta size="md" onclick={start}>Start the {label.toLowerCase()}</GlowCta></div>
					</section>
				{:else}
					<section class={BOX}>
						<p class="text-sm font-semibold text-text-primary">{st.state === 'exhausted' ? 'No attempts left' : st.state === 'pending' ? 'Submitted, result pending review' : st.reason}</p>
						{#if st.state === 'exhausted'}<p class="mt-1 text-sm text-text-secondary">You have used all {attemptsUsed(p, 'final')} attempts without passing.</p>{/if}
						{#if best !== null}<p class="mt-2 text-sm text-text-primary">Best score: <b>{best}%</b></p>{/if}
					</section>
				{/if}
			</div>
		{/snippet}
	</DeskShell>
{/if}
