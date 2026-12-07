<!-- One person in one training: who they are, how they are doing here, how they do across L&D. Read-only. -->
<script lang="ts">
	import Avatar from './Avatar.svelte';
	import { Modal } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import { pctOf, type personProfile } from '$lib/data/learning-development/progress/metrics';
	import { STATUS_TEXT } from '$lib/data/learning-development/progress/types';
	import { MARK_LABEL } from '$lib/data/learning-development/attendance/types';

	type Profile = NonNullable<ReturnType<typeof personProfile>>;
	let { profile, passPct = 0, onclose }: { profile: Profile; passPct?: number; onclose: () => void } = $props();

	const e = $derived(profile.e);
	const h = $derived(profile.here);
	const A = $derived(profile.across);
	const H = 'mb-2 text-xs font-bold uppercase tracking-wider text-text-muted';
	const cell = (label: string, value: string | number) => ({ label, value });
	const here = $derived(
		h
			? [
					cell('Status', STATUS_TEXT[h.p.status] + (h.overdue ? ' · Overdue' : '')),
					cell('Progress', `${h.p.pct}%`),
					cell('Started', h.p.startedAt ? formatDate(h.p.startedAt) : '—'),
					cell('Completed', h.p.completedAt ? formatDate(h.p.completedAt) : '—'),
					cell('Finish by', (h.p.endDate ?? h.t.audience.endDate) ? formatDate(h.p.endDate ?? h.t.audience.endDate) : '—'),
					cell('Best score', h.best === null ? '—' : `${Math.round(h.best)}%`)
				]
			: []
	);
</script>

<Modal open onclose={onclose} title={e.name} subtitle="{e.id} · {e.designation} · {e.department}" maxWidth="xl">
	<div class="space-y-5">
		<div class="flex items-center gap-3">
			<Avatar name={e.name} size="lg" />
			<p class="text-sm text-text-secondary">{e.employmentType} · {e.category}</p>
		</div>

		<section>
			<h4 class={H}>This training</h4>
			{#if h}
				<CellGrid as="dl" cols="grid-cols-2 sm:grid-cols-3">
					{#each here as c (c.label)}
						<div class="bg-surface px-3 py-2"><dt class="text-[11px] text-text-muted">{c.label}</dt><dd class="text-sm font-semibold text-text-primary">{c.value}</dd></div>
					{/each}
				</CellGrid>
				{#if h.attempts.length}
					<ul class="mt-2 space-y-1 text-xs text-text-secondary">
						{#each h.attempts as a, i (a.at)}
							<li>Final attempt {i + 1}: <b class="text-text-primary">{Math.round(pctOf(a))}%</b> · <span class={pctOf(a) >= passPct ? 'text-status-present-text' : 'text-status-absent-text'}>{pctOf(a) >= passPct ? 'Passed' : 'Failed'}</span></li>
						{/each}
					</ul>
				{/if}
				{#if h.p.feedback}<p class="mt-2 text-xs text-text-secondary">Feedback rating: <b class="text-text-primary">{h.p.feedback.rating} / 5</b></p>{/if}
				{#if profile.sessionMarks.length}
					<ul class="mt-2 flex flex-wrap gap-2 text-xs">
						{#each profile.sessionMarks as s (s.session)}
							<li class="rounded-full bg-inset px-2.5 py-1 text-text-secondary">Session {s.session}{s.date ? ` · ${formatDate(s.date)}` : ''}: <b class="text-text-primary">{s.mark ? MARK_LABEL[s.mark] : 'Not marked'}</b></li>
						{/each}
					</ul>
				{/if}
			{:else}
				<p class="text-xs text-text-muted">Not started: this training has not been published yet.</p>
			{/if}
		</section>

		<section>
			<h4 class={H}>Across all L&D</h4>
			{#if A}
				<CellGrid as="dl" cols="grid-cols-2 sm:grid-cols-5">
					{#each [['Enrolled', A.enrolled], ['Completed', A.completed], ['Avg progress', `${A.avgPct}%`], ['Avg best score', A.avgBest === null ? '—' : `${A.avgBest}%`], ['Overdue', A.overdue]] as [label, value] (label)}
						<div class="bg-surface px-3 py-2"><dt class="text-[11px] text-text-muted">{label}</dt><dd class="text-sm font-semibold text-text-primary">{value}</dd></div>
					{/each}
				</CellGrid>
			{:else}
				<p class="text-xs text-text-muted">Not enrolled in any launched training.</p>
			{/if}
			<p class="mb-1 mt-3 text-[11px] font-semibold text-text-muted">Other trainings</p>
			{#if profile.others.length}
				<ul class="divide-y divide-border-default rounded-lg border border-border-default text-sm">
					{#each profile.others as x (x.t.id)}
						<li class="flex items-center justify-between gap-3 px-3 py-2"><span class="min-w-0 truncate text-text-primary">{x.t.title}</span><span class="shrink-0 text-xs text-text-secondary">{STATUS_TEXT[x.p.status]} · {x.p.pct}%</span></li>
					{/each}
				</ul>
			{:else}
				<p class="text-xs text-text-muted">No other trainings</p>
			{/if}
		</section>
	</div>
</Modal>
