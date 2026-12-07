<!-- An e-learning course's outline (ld-course-overview): pre-test, modules (expandable) with lessons and quiz, final test, feedback.
	 Used on the course overview and beside the player; `current` highlights the open step. -->
<script lang="ts">
	import { CheckCircle2, ChevronDown, CircleDot, ClipboardList, CornerDownRight, FileQuestion, FileText, Headphones, Lock, MessageSquare, Paperclip, PlayCircle } from '@lucide/svelte';
	import { kindOf, type ElearningCourse } from '$lib/data/learning-development/training/types';
	import type { Progress } from '$lib/data/learning-development/progress/types';
	import { blockedAt, checkOf, counted, finalPassed, isContent, leftBeforeFinal, lessonDone, leftText, lessonsOf, needsPre, nextLesson, nothingLeft, preTaken } from '$lib/data/learning-development/progress/learner';
	import { needsFinal } from '$lib/data/learning-development/progress/simulate';
	import { testState } from '$lib/data/learning-development/progress/test';
	import { pctOf } from '$lib/data/learning-development/progress/metrics';

	interface Props {
		course: ElearningCourse;
		p: Progress;
		/** The open step: 'lesson:<id>', 'quiz:<module id>' or 'feedback' */
		current?: string;
		/** Extra classes on the panel (the player makes it full height) */
		class?: string;
	}
	let { course, p, current = '', class: cls = '' }: Props = $props();

	const base = $derived(`/learning-development/learn/courses/${course.id}`);
	const left = $derived(leftBeforeFinal(course, p));
	const finalOpen = $derived(nothingLeft(left));
	// Lessons after one whose check is not satisfied are locked (ld-lesson-types-followups)
	const blocked = $derived(blockedAt(course, p));
	const indexOf = $derived(new Map(lessonsOf(course).map(({ l }, i) => [l.id, i])));
	const KIND_ICON = { video: PlayCircle, text: FileText, audio: Headphones, quiz: FileQuestion, assignment: ClipboardList };
	const bestFinal = $derived(Math.max(0, ...p.attempts.filter((a) => a.kind === 'final').map((a) => Math.round(pctOf(a)))));
	const fState = $derived(testState(course, p, 'final').state);
	// Opened at first: the module holding the current step, else the next lesson's
	const openId = $derived.by(() => {
		const [kind, sid] = current.split(':');
		if (kind === 'quiz') return sid;
		const lid = kind === 'lesson' || kind === 'check' ? sid : nextLesson(course, p)?.l.id;
		return course.content.modules.find((m) => m.lessons.some((l) => l.id === lid))?.id ?? course.content.modules[0]?.id;
	});

	const ROW = 'flex w-full items-center gap-3 border-l-[3px] px-4 py-2.5 text-left text-sm transition-colors';
	const rowOn = (on: boolean) => `${ROW} ${on ? 'border-primary bg-primary-soft' : 'border-transparent hover:bg-inset'}`;
</script>

<!-- One solid panel; sections split by hairlines, rows edge to edge (ld-module-list-panel) -->
<nav class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default bg-surface {cls}" aria-label="Course outline">
	{#if needsPre(course)}
		<a href="{base}/test?kind=pre" class={rowOn(false)}>
			<FileQuestion class="h-4 w-4 shrink-0 {preTaken(p) ? 'text-status-present-text' : 'text-status-late-text'}" />
			<span class="flex-1 font-semibold text-text-primary">Pre-test</span>
			<span class="text-xs text-text-muted">{preTaken(p) ? 'Taken' : 'Before you start'}</span>
		</a>
	{/if}

	{#each course.content.modules as m, mi (m.id)}
		{@const done = m.lessons.filter((l) => lessonDone(l, p)).length}
		<details class="group" open={m.id === openId}>
			<summary class="flex cursor-pointer list-none items-center gap-3 bg-inset/60 px-4 py-3 hover:bg-inset">
				<span class="min-w-0 flex-1">
					<span class="block text-[11px] font-semibold uppercase tracking-wider text-text-muted">Module {mi + 1}</span>
					<span class="block truncate text-sm font-bold text-text-primary">{m.title}</span>
				</span>
				<span class="shrink-0 text-xs font-semibold {done === m.lessons.length ? 'text-status-present-text' : 'text-text-muted'}">{done}/{m.lessons.length}</span>
				<ChevronDown class="h-4 w-4 shrink-0 text-text-muted transition-transform group-open:rotate-180" />
			</summary>
			<div class="border-t border-border-default">
				{#each m.lessons as l (l.id)}
					{@const on = current === `lesson:${l.id}`}
					{@const locked = blocked >= 0 && (indexOf.get(l.id) ?? 0) > blocked}
					{@const Icon = KIND_ICON[kindOf(l)]}
					{@const ck = checkOf(l)}
					{#if locked}
						<div class="{ROW} border-transparent text-text-muted" title="Finish the lesson before it first">
							<Lock class="h-4 w-4 shrink-0" />
							<span class="min-w-0 flex-1 truncate">{l.title}</span>
						</div>
					{:else}
						<a href="{base}?lesson={l.id}" data-sveltekit-noscroll aria-current={on ? 'step' : undefined} class={rowOn(on)}>
							{#if lessonDone(l, p)}<CheckCircle2 class="h-4 w-4 shrink-0 text-status-present-text" />{:else if on}<CircleDot class="h-4 w-4 shrink-0 text-primary" />{:else}<Icon class="h-4 w-4 shrink-0 text-text-muted" />{/if}
							<span class="min-w-0 flex-1 truncate {on ? 'font-semibold text-primary' : 'text-text-primary'}">{l.title}</span>
							{#if l.attachments?.length}<Paperclip class="h-3.5 w-3.5 shrink-0 text-text-muted" aria-label="{l.attachments.length} attachments" />{/if}
						</a>
					{/if}
					{#if ck && isContent(l)}
						<!-- The follow-up, under its lesson; it opens once the lesson is done -->
						{@const r = p.checks?.[ck.key]}
						{@const con = current === `check:${l.id}`}
						{@const open = !locked && !!p.done[l.id]}
						{@const label = `${ck.kind === 'assignment' ? 'Assignment' : ck.kind === 'test' ? 'Test' : 'Quiz'}${ck.mustPass ? ' · must pass' : ''}`}
						{@const state = counted(ck, p) ? (r?.best !== undefined ? `Passed ${r.best}%` : 'Passed') : r?.taken ? (ck.kind === 'assignment' ? (r.graded === 'returned' ? 'Returned' : r.graded === 'failed' ? 'Failed' : 'Submitted') : `Best ${r.best ?? 0}%`) : ''}
						{#if open}
							<a href="{base}?lesson={l.id}&check=1" data-sveltekit-noscroll aria-current={con ? 'step' : undefined} class="{rowOn(con)} pl-11">
								{#if counted(ck, p)}<CheckCircle2 class="h-3.5 w-3.5 shrink-0 text-status-present-text" />{:else}<CornerDownRight class="h-3.5 w-3.5 shrink-0 text-text-muted" />{/if}
								<span class="min-w-0 flex-1 truncate text-xs {con ? 'font-semibold text-primary' : 'text-text-secondary'}">{label}</span>
								{#if state}<span class="shrink-0 text-[11px] {counted(ck, p) ? 'font-semibold text-status-present-text' : 'text-text-muted'}">{state}</span>{/if}
							</a>
						{:else}
							<div class="{ROW} border-transparent pl-11 text-text-muted" title="Finish the lesson first">
								<Lock class="h-3.5 w-3.5 shrink-0" />
								<span class="min-w-0 flex-1 truncate text-xs">{label}</span>
							</div>
						{/if}
					{/if}
				{/each}
				{#if m.quiz?.questions.length}
					{@const r = p.quizzes[m.id]}
					{@const on = current === `quiz:${m.id}`}
					<a href="{base}?quiz={m.id}" data-sveltekit-noscroll aria-current={on ? 'step' : undefined} class={rowOn(on)}>
						<FileQuestion class="h-4 w-4 shrink-0 {r?.passed ? 'text-status-present-text' : 'text-text-muted'}" />
						<span class="flex-1 {on ? 'font-semibold text-primary' : 'text-text-primary'}">Module quiz</span>
						<span class="text-xs {r?.passed ? 'font-semibold text-status-present-text' : 'text-text-muted'}">{r ? `${r.passed ? 'Passed' : 'Best'} ${r.best}%` : `Pass ${m.quiz.passPct}%`}</span>
					</a>
				{/if}
			</div>
		</details>
	{/each}

	{#if needsFinal(course)}
		{#if finalOpen}
			<a href="{base}/test?kind=final" class={rowOn(false)}>
				<FileQuestion class="h-4 w-4 shrink-0 {finalPassed(p) ? 'text-status-present-text' : 'text-primary'}" />
				<span class="flex-1 font-semibold text-text-primary">Final test</span>
				<span class="text-xs {finalPassed(p) ? 'font-semibold text-status-present-text' : 'text-primary'}">{finalPassed(p) ? `Passed ${bestFinal}%` : fState === 'exhausted' ? 'No attempts left' : fState === 'pending' ? 'Pending review' : p.open?.kind === 'final' ? 'In progress' : 'Open'}</span>
			</a>
		{:else}
			<div class="{ROW} border-transparent">
				<Lock class="h-4 w-4 shrink-0 text-text-muted" />
				<span class="flex-1 font-semibold text-text-muted">Final test</span>
				<span class="text-xs text-text-muted">{leftText(left)}</span>
			</div>
		{/if}
	{/if}
	<a href="{base}?step=feedback" data-sveltekit-noscroll aria-current={current === 'feedback' ? 'step' : undefined} class={rowOn(current === 'feedback')}>
		<MessageSquare class="h-4 w-4 shrink-0 {p.feedback ? 'text-status-present-text' : 'text-text-muted'}" />
		<span class="flex-1 font-semibold text-text-primary">Feedback</span>
		<span class="text-xs text-text-muted">{p.feedback ? `${p.feedback.rating} of 5` : course.flags.feedback ? 'Required' : 'Optional'}</span>
	</a>
</nav>
