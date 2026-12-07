<script lang="ts">
	import { FileInput, Input, Select, Textarea } from '$lib/components/ui';
	import { useResignation } from '$lib/data/self-exit/formContext';
	import { attachmentError } from '$lib/data/self-exit/attachments';
	import { REASONS, LETTER_LIMITS } from '$lib/data/self-exit/config';
	import { shortfallDeduction } from '$lib/data/self-exit/estimate';
	import { expectedPaymentDate } from '$lib/data/self-exit/sla';
	import { formatDate } from '$lib/data/offboardingDates';
	import { Checkbox } from '$lib/components/ui';
	import NoticeTimeline from './NoticeTimeline.svelte';
	import NoticeSummary from './NoticeSummary.svelte';

	const r = useResignation();
	const deduction = $derived(r.lastDay ? shortfallDeduction(r.profile.grossSalary, r.lastDay, r.notice.shortfall) : 0);
</script>

<div class="space-y-6">
	{#if r.lastDay}
		<NoticeTimeline submission={r.submissionDate} lastDay={r.lastDay} payment={expectedPaymentDate(r.lastDay)} />
	{/if}

	<div class="grid items-start gap-5 md:grid-cols-3">
		<div>
			<Input
				label="Requested last working day"
				type="date"
				required
				value={r.lastDay}
				oninput={(e) => (r.lastDayOverride = (e.currentTarget as HTMLInputElement).value)}
				error={r.errors.lastDay}
				helperText={r.suggestedLastDay ? `Full notice ends on ${formatDate(r.suggestedLastDay)}.` : 'HR will confirm your notice period.'}
			/>
			{#if r.lastDayOverride && r.suggestedLastDay}
				<button type="button" class="mt-1 text-xs font-semibold text-primary hover:underline" onclick={() => r.resetLastDay()}>Use the full notice date</button>
			{/if}
		</div>
		<Select label="Reason for resignation" required placeholder="Select a reason" options={REASONS} bind:value={r.reason} error={r.errors.reason} />
		<FileInput
			floating
			label={r.onBehalf ? 'Resignation letter (optional)' : 'Signed resignation letter'}
			required={!r.onBehalf}
			accept={LETTER_LIMITS.accept}
			validate={attachmentError}
			helperText="PDF, PNG or JPG, up to 5 MB."
			buttonLabel="Attach the letter"
			error={r.letter ? undefined : r.errors.letter}
			bind:value={r.letter}
		/>
	</div>

	<NoticeSummary notice={r.notice} {deduction} />

	{#if r.attendance}
		<p class="border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">
			Your last day is a weekend or holiday. You must attend work on <span class="font-semibold text-text-primary">{formatDate(r.attendance.attendOn)}</span>, the working day before.
		</p>
	{/if}

	{#if r.onBehalf && !r.letter}
		<Checkbox bind:checked={r.paperLetter} label="The paper letter is on file" />
	{/if}

	<Textarea label="Additional comments (optional)" rows={4} placeholder="Anything you would like HR to know" bind:value={r.comments} />
</div>
