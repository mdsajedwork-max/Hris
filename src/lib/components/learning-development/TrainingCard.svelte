<!-- A training as a compact catalogue card (both kinds): a 16:9 thumbnail, title, trainer, and key facts.
	 Same card language as the rest of the app: standard card border and shadow, hover tint. (Learners see CourseCell instead.) -->
<script lang="ts">
	import { Award, CalendarDays, Clock, Star, Users } from '@lucide/svelte';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { courseRating } from '$lib/data/learning-development/progress/learner';
	import { Badge } from '$lib/components/ui';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { STATUS_LABEL, totalHours, type Training } from '$lib/data/learning-development/training/types';
	import { STATUS_BADGE } from './status';
	import TrainingCover from './TrainingCover.svelte';
	import { TIMING_LABEL, timing } from '$lib/data/learning-development/training/lifecycle';

	/** `note`: an extra line, such as Course Management's content summary */
	let { t, href, note }: { t: Training; href: string; note?: string } = $props();
	const rating = $derived(courseRating(progressStore.records, t.id));

	const trainer = $derived(store.trainerInfo(t.trainer));
	const people = $derived(t.status === 'published' || t.status === 'archived' ? t.participants.length : 0);
	const certified = $derived(t.kind === 'elearning' ? t.flags.certificate : t.certified);
	const today = todayIso();
	const next = $derived(t.kind === 'ilt' ? t.sessions.map((s) => s.date).filter((d) => d && d >= today).sort()[0] : undefined);
	const level = $derived(t.kind === 'elearning' ? t.difficulty : `${t.sessionCount} session${t.sessionCount === 1 ? '' : 's'}`);
</script>

<a
	{href}
	class="group flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25 dark:shadow-none"
>
	<TrainingCover {t}>
		{#if t.mandatory}<span class="absolute bottom-2 left-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white">Mandatory</span>{/if}
	</TrainingCover>

	<div class="flex flex-1 flex-col p-4">
		<div class="flex items-start justify-between gap-2">
			<p class="truncate text-[11px] text-text-muted">{store.categoryName(t.categoryId)} · {level}{#if t.status === 'published' || t.status === 'archived'} · {TIMING_LABEL[timing(t, today)]}{/if}</p>
			<Badge status={STATUS_BADGE[t.status]} label={STATUS_LABEL[t.status]} class="shrink-0" />
		</div>
		<h3 class="mt-1 line-clamp-2 text-sm font-bold leading-snug text-text-primary">{t.title}</h3>
		<p class="mt-1 truncate text-xs text-text-secondary">{trainer?.name ?? 'No trainer yet'}</p>
		{#if note}<p class="mt-1 truncate text-xs font-semibold text-text-primary">{note}</p>{/if}
		{#if t.kind === 'ilt'}
			<p class="mt-1 inline-flex items-center gap-1 text-xs text-text-secondary"><CalendarDays class="h-3.5 w-3.5" /> {next ? `Next ${formatDate(next)}` : 'No upcoming session'}</p>
		{/if}

		<div class="mt-auto flex items-center gap-3 pt-3 text-[11px] text-text-muted">
			<span class="inline-flex items-center gap-1"><Clock class="h-3 w-3" /> {totalHours(t)} h</span>
			<span class="inline-flex items-center gap-1"><Users class="h-3 w-3" /> {people}</span>
			{#if rating}<span class="inline-flex items-center gap-1" title="{rating.n} rating{rating.n === 1 ? '' : 's'}"><Star class="h-3 w-3 fill-amber-400 text-amber-400" /> {rating.avg} ({rating.n})</span>{/if}
			{#if certified}<span class="ml-auto inline-flex items-center gap-1 text-status-present-text"><Award class="h-3 w-3" /> Certificate</span>{/if}
		</div>
	</div>
</a>
