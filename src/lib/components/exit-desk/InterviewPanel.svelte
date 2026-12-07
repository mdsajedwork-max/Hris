<!-- FRD step 4: schedule and record the exit interview. It blocks the Top Sheet until done (FR-EXI-02). -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button, Input, Select, Textarea } from '$lib/components/ui';
	import { completeInterview, schedule } from '$lib/data/exit-cases/hrActions';
	import { formatDate, addWorkingDays } from '$lib/data/offboardingDates';
	import type { ExitInterview, ExitRequest } from '$lib/data/self-exit/types';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';
	import { interviewFor, showAnswer } from '$lib/data/self-exit/interview';

	let { c, today }: { c: ExitRequest; today: string } = $props();

	const MODES = [
		{ value: 'face-to-face', label: 'Face to face' },
		{ value: 'online', label: 'Online' },
		{ value: 'phone', label: 'By phone' }
	];

	const ei = $derived(c.exitInterview);
	let mode = $state<string>(untrack(() => c.exitInterview.mode ?? 'face-to-face'));
	let date = $state(untrack(() => c.exitInterview.date ?? addWorkingDays(today, 2)));
	let interviewer = $state(untrack(() => c.exitInterview.interviewer ?? 'HR Executive'));
	const qs = $derived(ei.questions ?? interviewFor(c.route));
	let notes = $state('');

	const save = () =>
		schedule(c.ownerId, { date, mode: mode as NonNullable<ExitInterview['mode']>, interviewer: interviewer.trim() || 'HR Executive', template: ei.template ?? c.route });
</script>

{#snippet answersBlock()}
	<!-- The employee's answers to the route's template (Exit Settings › Exit interview) -->
	<div class="-mx-6 border-y border-border-default">
		<p class="flex items-center justify-between gap-3 bg-inset/50 px-6 py-2.5 text-xs">
			<span class="font-semibold text-text-primary">Employee's answers · {ei.template ?? c.route} template</span>
			<span class="text-text-muted">{ei.answeredAt ? 'Sent ' + formatDate(ei.answeredAt) : 'Not answered yet'}</span>
		</p>
		{#if ei.answeredAt}
			<dl class="divide-y divide-border-default border-t border-border-default">
				{#each qs as q (q.id)}
					<div class="grid gap-1 px-6 py-2.5 sm:grid-cols-[1fr_auto] sm:gap-6">
						<dt class="text-xs text-text-secondary">{q.text}</dt>
						<dd class="text-sm font-semibold text-text-primary sm:text-right">{showAnswer(q, ei.answers?.[q.id])}</dd>
					</div>
				{/each}
			</dl>
		{:else}
			<p class="border-t border-border-default px-6 py-3 text-xs text-text-muted">The employee has the {qs.length} questions in their tracker. You can still hold the interview and record it.</p>
		{/if}
	</div>
{/snippet}

{#if c.exitType === 'Death'}
	<p class="text-sm text-text-muted">The exit interview is waived for a death case.</p>
{:else if !c.accepted}
	<div class="space-y-5">
		<p class="text-sm text-text-muted">You can schedule and record the interview after you accept the resignation.</p>
		{@render answersBlock()}
	</div>
{:else if ei.status === 'done'}
	<div class="space-y-5">
	<div class="space-y-2 rounded-xl border border-border-default bg-surface p-5">
		<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text"><StatusMark status="confirmed" />Completed</p>
		<p class="text-xs text-text-secondary">{ei.template ?? c.route} template{ei.mode ? ' · ' + ei.mode : ''} · {ei.interviewer ?? 'HR'}</p>
		{#if ei.notes}<p class="text-xs text-text-secondary">HR notes: {ei.notes}</p>{/if}
		<p class="text-[11px] text-text-muted">Responses are visible to HR only.</p>
	</div>
	{@render answersBlock()}
	</div>
{:else}
	<div class="space-y-5">
		{@render answersBlock()}
		<div class="grid items-start gap-5 md:grid-cols-3">
			<Select label="Mode" options={MODES} bind:value={mode} />
			<Input label="Date" type="date" bind:value={date} />
			<Input label="Interviewer" bind:value={interviewer} />
		</div>
		<Button variant="outline" onclick={save}>{ei.status === 'scheduled' ? `Update schedule (${formatDate(ei.date)})` : 'Schedule interview'}</Button>

		{#if ei.status === 'scheduled'}
			<div class="space-y-3 border-t border-border-default pt-5">
				<Textarea label="Interview notes (HR only)" rows={3} bind:value={notes} />
				<Button onclick={() => completeInterview(c.ownerId, notes)}>Mark completed</Button>
			</div>
		{/if}
	</div>
{/if}
