<!-- A finished live training: when it ended, the recordings the person may watch (ld-training-recordings) and, on
	 Courses & Trainings, how each session went and the certificate (ld-courses-and-trainings) -->
<script lang="ts">
	import TrainingCover from '../TrainingCover.svelte';
	import { Award, ExternalLink } from '@lucide/svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { IltTraining, Recording } from '$lib/data/learning-development/training/types';
	import type { SessionMark } from '$lib/data/learning-development/progress/learner';
	import type { Certificate } from '$lib/data/learning-development/certificates/types';

	interface Props {
		t: IltTraining;
		recordings: Recording[];
		/** One per session; omitted on the dashboard */
		marks?: SessionMark[];
		certificate?: Certificate;
		/** The training page: sessions, attendance and every recording */
		href?: string;
	}
	let { t, recordings, marks, certificate, href }: Props = $props();
	const last = $derived(t.sessions.map((s) => s.date).sort().at(-1) ?? '');
	const attended = $derived(marks?.filter((m) => m === 'attended').length ?? 0);
	const recorded = $derived(!!marks?.some((m) => m !== 'unrecorded'));
	const SQUARE: Record<SessionMark, string> = {
		attended: 'bg-primary',
		missed: 'border-2 border-status-absent-text',
		unrecorded: 'border border-dashed border-text-muted/60'
	};
	const WORD: Record<SessionMark, string> = { attended: 'attended', missed: 'missed', unrecorded: 'not recorded' };
</script>

<div class="flex h-full flex-col bg-surface">
	<TrainingCover {t} />
<div class="flex flex-1 flex-col p-5">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			{#if href}<a {href} class="block truncate text-sm font-bold text-text-primary hover:text-primary">{t.title}</a>{:else}<p class="truncate text-sm font-bold text-text-primary">{t.title}</p>{/if}
			<p class="text-[11px] text-text-muted">Finished {formatDate(last)} · {t.sessionCount} session{t.sessionCount === 1 ? '' : 's'}</p>
		</div>
		{#if marks}<span class="shrink-0 text-xs font-bold {recorded ? (attended === marks.length ? 'text-status-present-text' : 'text-text-primary') : 'text-text-muted'}">{recorded ? `${attended} of ${marks.length} attended` : 'Attendance not recorded'}</span>{/if}
	</div>

	{#if marks}
		<div class="mt-4 flex flex-wrap gap-1.5" role="list" aria-label="Sessions">
			{#each marks as m, i (i)}
				<span role="listitem" class="h-3.5 w-3.5 rounded-sm {SQUARE[m]}" title="Session {i + 1}: {WORD[m]}" aria-label="Session {i + 1}: {WORD[m]}"></span>
			{/each}
		</div>
	{/if}

	{#if certificate && certificate.status === 'issued'}
		<a href="/learning-development/certificates/print?id={certificate.id}" target="_blank" rel="noopener" class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-status-present-text hover:underline"><Award class="h-3.5 w-3.5" /> Certificate {certificate.number}</a>
	{/if}

	{#if recordings.length}
		<ul class="mt-3 space-y-2">
			{#each recordings as r (r.id)}
				<li class="flex items-center justify-between gap-3">
					<span class="min-w-0 truncate text-xs text-text-secondary">{r.title}</span>
					<a href={r.link} target="_blank" rel="noopener" class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"><ExternalLink class="h-3.5 w-3.5" /> Watch</a>
				</li>
			{/each}
		</ul>
		<a href="/learning-development/learn/recordings-help" class="mt-2 text-[11px] font-semibold text-text-muted hover:text-primary hover:underline">How to watch?</a>
	{/if}
	{#if href}
		<a {href} class="mt-auto pt-4 text-xs font-semibold text-primary hover:underline">View sessions{recordings.length ? ' and recordings' : ''} →</a>
	{/if}
</div>
</div>
