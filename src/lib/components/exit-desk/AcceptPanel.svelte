<!-- FRD step 3: set the approved last working day and notice decision, then accept, hold or reject -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button, Input, Select, Textarea } from '$lib/components/ui';
	import DecisionBar from '$lib/components/exit-cases/DecisionBar.svelte';
	import { accept, hold, reject } from '$lib/data/exit-cases/hrActions';
	import { validateAccept } from '$lib/data/exit-cases/hrValidation';
	import { formatDate, dateOnly } from '$lib/data/offboardingDates';
	import { shortfallDeduction } from '$lib/data/self-exit/estimate';
	import { noticeStatus } from '$lib/data/self-exit/notice';
	import { ROUTE_LABEL } from '$lib/data/self-exit/profile';
	import type { ExitRequest, NoticeDecision } from '$lib/data/self-exit/types';
	import { documentMeta, documentText, downloadText } from '$lib/data/self-exit/documents';
	import NoticeSummary from '$lib/components/self-exit/form/NoticeSummary.svelte';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c, today }: { c: ExitRequest; today: string } = $props();

	const DECISIONS = [
		{ value: 'served', label: 'Served in full' },
		{ value: 'shortfall', label: 'Shortfall deducted pro-rata' },
		{ value: 'waived', label: 'Waived' }
	];

	// Form fields start from the case once; later edits belong to HR
	let lastDay = $state(untrack(() => c.lastDay));
	let picked = $state<NoticeDecision | null>(null);
	let reason = $state('');
	let errors = $state<{ lastDay?: string; reason?: string }>({});

	const notice = $derived(noticeStatus(dateOnly(c.submittedAt)!, lastDay || c.lastDay, c.profile.jobType));
	const decision = $derived(picked ?? (notice.shortfall > 0 ? 'shortfall' : 'served'));
	const deduction = $derived(decision === 'shortfall' ? shortfallDeduction(c.profile.grossSalary, lastDay || c.lastDay, notice.shortfall) : 0);

	function run(action: 'accept' | 'hold' | 'reject') {
		errors = validateAccept({ action, lastDay, reason, today });
		if (errors.lastDay || errors.reason) return;
		if (action === 'accept') accept(c.ownerId, lastDay, decision);
		else if (action === 'hold') hold(c.ownerId, reason.trim());
		else reject(c.ownerId, reason.trim());
		reason = '';
	}
</script>

{#if c.rejection}
	<p class="text-sm text-status-absent-text">Rejected {formatDate(c.rejection.at)}: {c.rejection.reason}</p>
{:else if c.accepted}
	<div class="space-y-2 rounded-xl border border-border-default bg-surface p-5">
		<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text"><StatusMark status="confirmed" />Accepted {formatDate(c.accepted.at)}</p>
		<p class="text-xs text-text-secondary">
			Last working day {formatDate(c.accepted.lastDay)} · notice {c.accepted.decision === 'served' ? 'served in full' : c.accepted.decision === 'shortfall' ? 'shortfall deducted' : 'waived'} · {ROUTE_LABEL[c.route]} clearance form issued{c.profile.managementGrade ? ' with a handover-takeover form' : ''}.
		</p>
		<Button size="sm" variant="outline" onclick={() => downloadText(documentMeta('acceptance').file, documentText('acceptance', c))}>Download acceptance letter</Button>
	</div>
{:else}
	<div class="space-y-5">
		{#if c.hold}<p class="border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">On hold since {formatDate(c.hold.at)}: {c.hold.reason}</p>{/if}

		<div class="grid items-start gap-5 md:grid-cols-2">
			<Input label="Approved last working day" type="date" required bind:value={lastDay} error={errors.lastDay} helperText="Requested: {formatDate(c.lastDay)}" />
			<Select label="Notice decision" options={DECISIONS} value={decision} onchange={(e) => (picked = e.currentTarget.value as NoticeDecision)} />
		</div>

		<NoticeSummary {notice} {deduction} />

		<p class="text-xs text-text-secondary">
			Accepting issues the acceptance letter and the <span class="font-semibold text-text-primary">{ROUTE_LABEL[c.route]}</span> clearance form{c.profile.managementGrade ? ', with a handover-takeover form (management grade)' : ''}, and opens every clearance at once.
		</p>

		<Textarea label="Reason (needed to hold or reject)" rows={2} bind:value={reason} error={errors.reason} />

		<DecisionBar
			actions={[
				{ label: 'Accept', run: () => run('accept') },
				{ label: 'Hold', run: () => run('hold') },
				{ label: 'Reject', danger: true, confirm: 'Reject this resignation? The employee is told with your reason.', run: () => run('reject') }
			]}
		/>
	</div>
{/if}
