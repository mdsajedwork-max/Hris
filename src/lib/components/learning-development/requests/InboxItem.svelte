<!-- One item in the Responses inbox: who, which training, what they asked, and the decision or the actions to take -->
<script lang="ts">
	import { CalendarClock, CalendarPlus, MailCheck, UserPlus } from '@lucide/svelte';
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { requestStore as req } from '$lib/data/learning-development/requests/store.svelte';
	import { KIND_LABEL, OUTCOME_LABEL, RSVP_LABEL, type InboxItem } from '$lib/data/learning-development/requests/types';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	let { item, onreject }: { item: InboxItem; onreject: (item: InboxItem) => void } = $props();

	const e = $derived(employeeById(item.employeeId));
	const t = $derived(store.byId(item.trainingId));
	const ICON = { rsvp: MailCheck, enrol: UserPlus, 'extend-batch': CalendarPlus, 'extend-assessment': CalendarPlus };
	const Icon = $derived(ICON[item.kind]);
	const currentDue = $derived(progressStore.get(item.trainingId, item.employeeId).endDate ?? t?.audience.endDate);
	const session = $derived(item.rsvp?.session !== undefined && t?.kind === 'ilt' ? t.sessions[item.rsvp.session] : undefined);
	const OUTCOME_TONE = { approved: 'text-status-present-text', moved: 'text-status-present-text', answered: 'text-text-secondary', kept: 'text-text-secondary', rejected: 'text-status-absent-text' } as const;
</script>

<li class="flex flex-wrap items-start gap-4 bg-surface px-5 py-4">
	<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg {item.decision ? 'bg-inset text-text-muted' : 'bg-primary-soft text-primary'}"><Icon class="h-4 w-4" /></span>

	<div class="min-w-0 flex-1">
		<p class="text-sm text-text-primary">
			<b>{e?.name ?? item.employeeId}</b>
			<span class="text-text-muted">· {e?.department ?? ''}</span>
			<span class="ml-1 rounded-full bg-inset px-2 py-0.5 text-[11px] font-semibold text-text-secondary">{KIND_LABEL[item.kind]}</span>
		</p>
		<p class="mt-0.5 text-xs text-text-secondary"><a href="/learning-development/create-plan-training?training={item.trainingId}" class="font-semibold hover:text-primary hover:underline">{t?.title ?? 'A training'}</a>{t?.mandatory ? ' · Mandatory' : ''} · {formatDateTime(item.at)}</p>

		<p class="mt-2 text-sm text-text-primary">
			{#if item.kind === 'rsvp' && item.rsvp}
				{#if item.rsvp.answer === 'propose'}
					<CalendarClock class="mr-1 inline h-3.5 w-3.5 text-status-late-text" />
					Proposes moving session {(item.rsvp.session ?? 0) + 1} {session?.date ? `from ${formatDate(session.date)}` : ''} to <b>{item.rsvp.date ? formatDate(item.rsvp.date) : '—'}</b>
				{:else}
					{RSVP_LABEL[item.rsvp.answer]} the invitation
				{/if}
			{:else if item.kind === 'enrol'}
				Asks to join this optional training{item.reason ? `: "${item.reason}"` : ''}
			{:else}
				{#if item.extraAttempt}
					Asks for <b>one more attempt</b> at the final test
				{:else}
					Asks to finish {item.kind === 'extend-assessment' ? 'the assessment' : ''} by <b>{item.requestedDate ? formatDate(item.requestedDate) : '—'}</b>
				{/if}
				{#if !item.extraAttempt}<span class="text-text-muted">(now {currentDue ? formatDate(currentDue) : 'no date'})</span>{/if}{item.reason ? ` · "${item.reason}"` : ''}
			{/if}
		</p>

		{#if item.decision}
			<p class="mt-1.5 text-xs font-semibold {OUTCOME_TONE[item.decision.outcome]}">
				{OUTCOME_LABEL[item.decision.outcome]}{item.decision.note ? ` · ${item.decision.note}` : ''}
				<span class="font-normal text-text-muted">· {item.decision.by}, {formatDateTime(item.decision.at)}</span>
			</p>
		{/if}
	</div>

	{#if !item.decision}
		<div class="flex shrink-0 flex-wrap gap-2">
			{#if item.kind === 'rsvp'}
				<!-- Same joined, square pair as Approve and Reject: the primary action first -->
				<span class="flex">
					<button type="button" class="h-11 border border-primary bg-primary px-5 text-sm font-semibold text-white outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => req.moveSession(item.id)}>Move session</button>
					<button type="button" class="h-11 border border-border-default bg-surface px-5 text-sm font-semibold text-text-secondary outline-none transition-colors hover:bg-inset hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => req.keepDate(item.id)}>Keep the date</button>
				</span>
			{:else}
				<!-- One joined, square pair: no gap, no rounded corners -->
				<span class="flex">
					<button type="button" class="h-11 border border-primary bg-primary px-5 text-sm font-semibold text-white outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => (item.kind === 'enrol' ? req.approveEnrol(item.id) : req.approveExtension(item.id))}>Approve</button>
					<button type="button" class="h-11 border border-border-default bg-surface px-5 text-sm font-semibold text-text-secondary outline-none transition-colors hover:bg-inset hover:text-status-absent focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => onreject(item)}>Reject</button>
				</span>
			{/if}
		</div>
	{/if}
</li>
