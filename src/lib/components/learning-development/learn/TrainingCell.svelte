<!-- One of the learner's live trainings as a cell (CaseCard layout): when the next session is, where or how to attend it,
	 and a segment per session (attended / next / to come) -->
<script lang="ts">
	import TrainingCover from '../TrainingCover.svelte';
	import { MapPin, Video } from '@lucide/svelte';
	import { diffDays, formatDate } from '$lib/data/offboardingDates';
	import { placeOf, type IltTraining, type Session } from '$lib/data/learning-development/training/types';
	import type { Progress } from '$lib/data/learning-development/progress/types';
	import JoinButton from './JoinButton.svelte';

	let { t, p, next, index, today, href }: { t: IltTraining; p: Progress; next: Session; index: number; today: string; href: string } = $props();

	const online = $derived(next.delivery.mode === 'online');
	const place = $derived(placeOf(next));
	const days = $derived(diffDays(today, next.date));
	const when = $derived(days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`);
</script>

<div class="flex h-full flex-col bg-surface">
	<TrainingCover {t} />
<div class="flex flex-1 flex-col p-5">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<a {href} class="block truncate text-sm font-bold text-text-primary hover:text-primary">{t.title}</a>
			<p class="truncate text-[11px] text-text-muted">Session {index + 1} of {t.sessionCount} · {t.sessionHours} h{t.mandatory ? ' · Mandatory' : ''}</p>
		</div>
		<span class="shrink-0 text-xs font-bold {days <= 1 ? 'text-status-late-text' : 'text-primary'}">{when}</span>
	</div>

	<div class="mt-4 flex gap-1" role="img" aria-label="{p.attended} of {t.sessionCount} sessions attended">
		{#each t.sessions as _, i (i)}
			<span class="h-1 flex-1 rounded {i < p.attended ? 'bg-primary' : i === index ? 'bg-primary/50' : 'bg-border-default'}"></span>
		{/each}
	</div>
	<p class="mt-2 text-xs font-semibold text-text-primary">{formatDate(next.date)}{next.start ? ` · ${next.start}` : ''}</p>

	<div class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
		{#if online}
			<span class="inline-flex items-center gap-1.5 text-xs text-text-secondary"><Video class="h-3.5 w-3.5 text-primary" /> Online</span>
			<JoinButton session={next} hours={t.sessionHours} />
		{:else}
			<span class="inline-flex min-w-0 items-center gap-1.5 text-xs text-text-secondary"><MapPin class="h-3.5 w-3.5 shrink-0" /> <span class="truncate">In person · {place}</span></span>
		{/if}
	</div>
</div>
</div>
