<!-- One of the learner's courses as a card: the cover thumbnail (shared with the catalogue card), name, a segment per module
	 (or session), where they are, and the due line. -->
<script lang="ts">
	import { diffDays, formatDate } from '$lib/data/offboardingDates';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL, totalHours } from '$lib/data/learning-development/training/types';
	import TrainingCover from '../TrainingCover.svelte';
	import { dueOf, isOverdue, type Enrollment } from '$lib/data/learning-development/progress/metrics';
	import { nextLesson } from '$lib/data/learning-development/progress/learner';
	import { STATUS_TEXT } from '$lib/data/learning-development/progress/types';

	let { x, today, href }: { x: Enrollment; today: string; href: string } = $props();

	const overdue = $derived(isOverdue(x, today));
	const due = $derived(dueOf(x));
	const left = $derived(due ? diffDays(today, due) : null);
	const next = $derived(x.t.kind === 'elearning' && x.p.status !== 'completed' ? nextLesson(x.t, x.p) : undefined);
	const where = $derived(
		x.p.status === 'completed'
			? 'Completed'
			: x.t.kind === 'ilt'
				? `${x.p.attended} of ${x.t.sessionCount} sessions attended`
				: `${x.p.pct}%${next ? ` · Next: ${next.l.title}` : ''}`
	);
	const TONE = { completed: 'text-status-present-text', 'in-progress': 'text-primary', 'not-started': 'text-text-muted' } as const;
</script>

<a
	{href}
	class="group flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25 dark:shadow-none"
>
	<TrainingCover t={x.t}>
		{#if x.t.mandatory}<span class="absolute bottom-2 left-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white">Mandatory</span>{/if}
	</TrainingCover>
	<div class="flex flex-1 flex-col p-4">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<p class="truncate text-sm font-bold text-text-primary">{x.t.title}</p>
			<p class="truncate text-[11px] text-text-muted">{trainingStore.categoryName(x.t.categoryId)} · {KIND_LABEL[x.t.kind]}</p>
		</div>
		<span class="shrink-0 text-xs font-bold {overdue ? 'text-status-absent-text' : TONE[x.p.status]}">{overdue ? 'Overdue' : STATUS_TEXT[x.p.status]}</span>
	</div>

	<!-- One bar for the whole course: the share done, however many modules it has -->
	<div class="mt-4 h-1.5 overflow-hidden rounded-full bg-border-default" role="progressbar" aria-valuenow={x.p.pct} aria-valuemin={0} aria-valuemax={100} aria-label="{x.p.pct}% done">
		<div class="h-full rounded-full bg-primary" style="width: {x.p.pct}%"></div>
	</div>
	<p class="mt-2 truncate text-xs font-semibold text-text-primary">{where}</p>

	<div class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
		<p class="text-xs {overdue ? 'font-semibold text-status-absent-text' : 'text-text-secondary'}">
			{#if x.p.status === 'completed'}Completed {formatDate(x.p.completedAt)}
			{:else if !due}No due date
			{:else if left !== null && left >= 0}{formatDate(due)} · {left} day{left === 1 ? '' : 's'} left
			{:else}Overdue since {formatDate(due)}{/if}
		</p>
		<span class="text-xs text-text-muted">{totalHours(x.t)} h</span>
	</div>
	</div>
</a>
