<script lang="ts">
	import {
		ArrowRight,
		ShieldCheck,
		FileSpreadsheet,
		UserCheck,
		Building2,
		CreditCard,
		Archive,
		Printer,
		FileSignature,
		ClipboardCheck,
		Receipt,
		BadgeCheck,
		CornerUpLeft,
		RotateCcw,
		AlertCircle,
		AlertTriangle,
		Ban,
		UserCog,
		CheckCircle2
	} from '@lucide/svelte';
	import type { Component } from 'svelte';
	import SilkBackground from './SilkBackground.svelte';
	import CompletionSeal from './CompletionSeal.svelte';
	import StepWorkPanel from './StepWorkPanel.svelte';
	import ApprovalsPanel from './ApprovalsPanel.svelte';
	import PaymentPanel from './PaymentPanel.svelte';
	import ConfirmDialog from './ConfirmDialog.svelte';
	import type {
		ApprovalRole,
		PaymentRecord,
		Route,
		SeparationRecord,
		StepKey,
		WorkValue
	} from '$lib/data/offboardingMockData';
	import { STEP_DEPS, stepDef, NOTICE_DECISIONS } from '$lib/data/offboardingSteps';
	import { canReopen, canWithdraw, stepMissing } from '$lib/data/offboardingLifecycle';
	import { noticeGapDays } from '$lib/data/offboardingTopSheet';
	import { addWorkingDays, dateOnly, formatDate, formatDateTime, isOverdue, isWorkingDay, parseDate } from '$lib/data/offboardingDates';

	interface Props {
		record: SeparationRecord;
		step: StepKey;
		onSetWork: (id: string, value: WorkValue) => void;
		onSetRoute: (route: Route) => void;
		onComplete: (step: StepKey, signatory: string) => void;
		onReturn: (step: StepKey, query: string, signatory: string) => void;
		onReopen: (step: StepKey, reason: string) => void;
		onWithdraw: (kind: 'Withdrawn' | 'Cancelled', reason: string) => void;
		onRecordApproval: (role: ApprovalRole, name: string, remarks: string) => void;
		onConfirmPayment: (p: Omit<PaymentRecord, 'at' | 'recovery'>, signatory: string) => void;
		onOpenExitInterview: () => void;
		onOpenSettlementSlip: () => void;
	}

	let {
		record,
		step,
		onSetWork,
		onSetRoute,
		onComplete,
		onReturn,
		onReopen,
		onWithdraw,
		onRecordApproval,
		onConfirmPayment,
		onOpenExitInterview,
		onOpenSettlementSlip
	}: Props = $props();

	const ICONS: Record<StepKey, Component> = {
		notice: FileSignature,
		acceptance: UserCheck,
		handover: ClipboardCheck,
		clearance: Building2,
		topsheet: FileSpreadsheet,
		billing: Receipt,
		iac: ShieldCheck,
		approvals: BadgeCheck,
		payment: CreditCard,
		closure: Archive
	};

	let def = $derived(stepDef(step));
	let st = $derived(record.steps[step]);
	let owner = $derived(def.owner(record));
	let due = $derived(def.due(record));
	let active = $derived(record.status === 'Active');
	let inProgress = $derived(active && st.status === 'in-progress');
	let overdue = $derived(inProgress && isOverdue(due));
	let missing = $derived(inProgress ? stepMissing(record, step) : []);
	let items = $derived(def.workItems(record));
	let isFinal = $derived(record.status === 'Closed' && step === 'closure');
	let Icon = $derived(ICONS[step]);

	// Optional department signatory recorded with each Super Admin action
	let signatory = $state('');
	$effect(() => {
		record.enroll;
		step;
		signatory = '';
	});

	const fmt = (v: number) => '৳ ' + Math.round(v).toLocaleString('en-IN');

	let headline = $derived.by(() => {
		if (!active && (record.status !== 'Closed' || step === 'closure'))
			return record.status === 'Closed' ? 'Case closed · employee released' : `Case ${record.status.toLowerCase()}`;
		if (st.status === 'completed') return `${def.name} completed`;
		if (st.status === 'skipped') return `${def.name} · not applicable`;
		if (st.status === 'upcoming') return `${def.name} · waiting`;
		if (st.returnedBy) return `Rework the top sheet · returned by ${stepDef(st.returnedBy).short}`;
		return missing.length ? `${def.name} · ${missing.length} item${missing.length > 1 ? 's' : ''} pending` : `${def.name} · ready to complete`;
	});

	let meta = $derived.by(() => {
		const parts = [`Owner: ${owner}`];
		if (st.status === 'completed') parts.push(`Completed ${formatDateTime(st.completedAt)}`);
		else if (st.status === 'skipped') parts.push(record.separationType === 'Death' ? 'Skipped for death case' : 'Skipped');
		else if (due) parts.push(`${overdue ? 'Overdue since' : 'Due'} ${formatDate(due)}${def.slaWd ? ` (${def.slaWd} WD)` : ''}`);
		else parts.push('No SOP SLA');
		return parts.join(' · ');
	});

	let waitingOn = $derived(
		STEP_DEPS[step].filter((d) => !['completed', 'skipped'].includes(record.steps[d].status)).map((d) => stepDef(d).name)
	);

	// Acceptance helpers: notice decision summary and 6.3.2 holiday rule
	let lwdWarning = $derived.by(() => {
		const lwd = dateOnly(String(record.work['acceptance.confirmedLwd'] ?? ''));
		const d = parseDate(lwd);
		if (!lwd || !d || isWorkingDay(d)) return '';
		return `The confirmed last working day falls on an off day or holiday. The employee must attend on the previous working day, ${formatDate(addWorkingDays(lwd, -1))} (SOP 6.3.2).`;
	});
	let gap = $derived(noticeGapDays(record));

	// Confirmation for irreversible transitions
	type Pending =
		| { kind: 'complete' }
		| { kind: 'return' }
		| { kind: 'reopen' }
		| { kind: 'withdraw' | 'cancel' }
		| { kind: 'payment'; p: Omit<PaymentRecord, 'at' | 'recovery'> };
	let pending = $state<Pending | null>(null);

	let dialog = $derived.by(() => {
		if (!pending) return null;
		const who = `${record.name} (${record.employeeCode})`;
		switch (pending.kind) {
			case 'complete':
				return {
					title: step === 'closure' ? 'Close this case?' : `Complete ${def.name}?`,
					body:
						step === 'closure'
							? `${who} will be marked released and archived. The case becomes read-only.`
							: `Recorded on behalf of ${owner}${signatory.trim() ? ` · signatory ${signatory.trim()}` : ''}. The next SOP step starts automatically.`,
					confirmLabel: step === 'closure' ? 'Close case' : 'Complete step',
					tone: 'primary' as const
				};
			case 'return':
				return {
					title: 'Return the file to HR?',
					body: `${def.name} sends ${who}'s settlement back to the HR top sheet. Billing, IAC and approvals restart after HR resubmits.`,
					confirmLabel: 'Return to HR',
					tone: 'danger' as const,
					input: { label: 'Query for HR', placeholder: 'What must HR correct?' }
				};
			case 'reopen':
				return {
					title: `Reopen ${def.name}?`,
					body: 'Later steps return to upcoming and must be completed again.',
					confirmLabel: 'Reopen step',
					tone: 'danger' as const,
					input: { label: 'Reason', placeholder: 'Why is this step reopened?' }
				};
			case 'withdraw':
			case 'cancel':
				return {
					title: pending.kind === 'withdraw' ? 'Mark resignation withdrawn?' : 'Cancel this case?',
					body: `${who}'s case becomes read-only and leaves the active pipeline.`,
					confirmLabel: pending.kind === 'withdraw' ? 'Withdraw' : 'Cancel case',
					tone: 'danger' as const,
					input: { label: 'Reason', placeholder: 'Reason recorded in the activity log' }
				};
			case 'payment': {
				const p = pending.p;
				const recovery = record.settlement.netPayable < 0;
				return {
					title: recovery ? 'Confirm recovery?' : 'Confirm payment?',
					body: `${recovery ? 'Received from' : 'Payee'}: ${p.payee || '—'}\nAmount: ${fmt(p.amount || 0)}${recovery ? '' : ` · ${p.mode}`}\nReference: ${p.reference || '—'}`,
					confirmLabel: recovery ? 'Confirm recovery' : 'Confirm payment',
					tone: 'primary' as const
				};
			}
		}
	});

	function runConfirmed(text: string) {
		const p = pending;
		pending = null;
		if (!p) return;
		if (p.kind === 'complete') onComplete(step, signatory.trim());
		else if (p.kind === 'return') onReturn(step, text, signatory.trim());
		else if (p.kind === 'reopen') onReopen(step, text);
		else if (p.kind === 'withdraw') onWithdraw('Withdrawn', text);
		else if (p.kind === 'cancel') onWithdraw('Cancelled', text);
		else if (p.kind === 'payment') onConfirmPayment(p.p, signatory.trim());
	}

	const btn = 'inline-flex items-center gap-1.5 h-9 text-xs font-bold rounded-lg active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
	const secondary = 'bg-surface hover:bg-inset border border-border-default text-text-primary';
	const ctaBase = 'inline-flex items-center gap-2 h-10 text-[13px] font-bold rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

	let band = $derived(
		isFinal
			? 'border-0 bg-status-present text-white'
			: !active
				? 'border-y bg-inset border-border-default'
				: st.returnedBy
					? 'border-y bg-status-late-bg/50 border-status-late/40'
					: overdue
						? 'border-y bg-status-absent-bg/40 border-status-absent/40'
						: st.status === 'completed'
							? 'border-y bg-status-present-bg/30 border-status-present/30'
							: st.status === 'in-progress'
								? 'border-y bg-primary-soft/50 dark:bg-primary-soft/30 border-primary/30'
								: 'border-y bg-surface-alt dark:bg-surface-alt/80 border-border-default'
	);
</script>

<section class="px-[35px] py-4 relative overflow-hidden -mx-[18px] rounded-none {band}" aria-label="Step actions">
	{#if isFinal}
		<SilkBackground />
	{/if}

	<div class="relative z-10 space-y-4">
		<!-- Header: icon + eyebrow / headline / meta, then actions -->
		<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
			<div class="flex items-center gap-3 min-w-0">
				{#if isFinal}
					<CompletionSeal />
				{:else}
					<div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white {overdue ? 'bg-status-absent' : st.status === 'completed' ? 'bg-status-present' : st.status === 'in-progress' && active ? 'bg-primary' : 'bg-text-secondary'}">
						<Icon class="w-4.5 h-4.5" />
					</div>
				{/if}
				<div class="min-w-0" style={isFinal ? 'text-shadow: 0 1px 3px rgb(0 60 30 / 0.4)' : undefined}>
					<p class="font-bold uppercase {isFinal ? 'text-[11px] tracking-widest text-white/90' : 'text-[10px] tracking-wider text-text-muted'}">
						{isFinal ? 'Complete' : `Step ${def.order} of 10 · SOP ${def.clause}`}
					</p>
					<h2
						class="font-extrabold {isFinal ? 'text-xl leading-tight tracking-tight text-white' : 'text-sm leading-snug text-text-primary'}"
						style={isFinal ? "font-family: 'Plus Jakarta Sans', Inter, sans-serif" : undefined}
					>
						{headline}
					</h2>
					<p class="tabular-nums {isFinal ? 'text-xs font-medium mt-1 text-white/90' : 'text-[11px] mt-0.5 text-text-muted'}">
						{isFinal ? `Archived ${formatDateTime(st.completedAt)} · ${owner}` : active ? meta : (record.statusReason ?? meta)}
					</p>
				</div>
			</div>

			<div class="flex items-center gap-2.5 shrink-0 flex-wrap">
				{#if isFinal}
					<button type="button" onclick={onOpenSettlementSlip} class="{ctaBase} px-2 text-white/95 hover:text-white underline-offset-4 hover:underline">
						<Printer class="w-4 h-4" />
						View voucher
					</button>
				{:else}
					{#if ['topsheet', 'billing', 'iac', 'approvals', 'payment'].includes(step)}
						<button type="button" onclick={onOpenSettlementSlip} class="{btn} px-3 {secondary}">
							<Printer class="w-3.5 h-3.5" />
							Voucher
						</button>
					{/if}
					{#if canReopen(record, step)}
						<button type="button" onclick={() => (pending = { kind: 'reopen' })} class="{btn} px-3 {secondary}">
							<RotateCcw class="w-3.5 h-3.5" />
							Reopen
						</button>
					{/if}
					{#if inProgress && def.canReturn}
						<button type="button" onclick={() => (pending = { kind: 'return' })} class="{btn} px-3 {secondary} text-status-absent-text">
							<CornerUpLeft class="w-3.5 h-3.5" />
							Return to HR
						</button>
					{/if}
					{#if inProgress && step !== 'payment'}
						<button
							type="button"
							disabled={missing.length > 0}
							title={missing.length ? `Pending: ${missing.join(', ')}` : undefined}
							onclick={() => (pending = { kind: 'complete' })}
							class="{btn} px-4 bg-primary hover:bg-primary-hover text-white shadow-xs"
						>
							<span>{step === 'closure' ? 'Close case' : st.returnedBy ? 'Resubmit to Billing' : `Complete ${def.short}`}</span>
							<ArrowRight class="w-4 h-4" />
						</button>
					{/if}
				{/if}
			</div>
		</div>

		{#if !isFinal}
			<!-- Returned file: the query HR must answer -->
			{#if st.returnedBy && st.returnQuery}
				<div class="flex items-start gap-2.5 rounded-lg border border-status-late/40 bg-surface px-3 py-2.5">
					<CornerUpLeft class="w-4 h-4 text-status-late-text shrink-0 mt-0.5" />
					<div class="text-xs min-w-0">
						<p class="font-bold text-status-late-text">Returned by {stepDef(st.returnedBy).name}</p>
						<p class="text-text-primary mt-0.5">{st.returnQuery}</p>
					</div>
				</div>
			{/if}

			<!-- Acting on behalf of the owner department -->
			{#if inProgress}
				<div class="flex flex-col sm:flex-row sm:items-center gap-2 text-[11px]">
					<span class="inline-flex items-center gap-1.5 font-semibold text-text-secondary">
						<UserCog class="w-3.5 h-3.5 text-primary" />
						Acting as <strong class="text-text-primary">Super Admin</strong> on behalf of <strong class="text-text-primary">{owner}</strong>
					</span>
					{#if step !== 'approvals' && step !== 'clearance'}
						<input
							bind:value={signatory}
							placeholder="Department signatory (optional)"
							aria-label="Department signatory name"
							class="h-7 px-2.5 sm:ml-auto w-full sm:w-56 text-[11px] bg-surface border border-border-default rounded-md text-text-primary outline-none focus:ring-2 focus:ring-primary/30"
						/>
					{/if}
				</div>
			{/if}

			{#if active && st.status === 'upcoming'}
				<p class="flex items-center gap-2 text-xs text-text-muted">
					<AlertCircle class="w-4 h-4 shrink-0" />
					Starts after {waitingOn.join(' and ') || 'the previous step'}.
				</p>
			{/if}

			<!-- Step-specific work -->
			{#if st.status !== 'skipped'}
				{#if step === 'notice' && inProgress}
					<label class="flex items-center gap-2 text-[11px] font-bold text-text-primary">
						Route
						<select
							value={record.route}
							onchange={(e) => onSetRoute(e.currentTarget.value as Route)}
							class="h-8 px-2.5 text-xs bg-surface border border-border-default rounded-lg outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
						>
							<option value="Corporate">Corporate</option>
							<option value="Factory">Factory</option>
							<option value="Sales">Sales</option>
						</select>
						<span class="font-medium text-text-muted">Sets the clearance departments and form; locked after HR acceptance</span>
					</label>
				{/if}

				{#if step === 'approvals'}
					<ApprovalsPanel {record} readonly={!inProgress} onRecord={onRecordApproval} />
				{:else if step === 'payment'}
					{#if st.status === 'upcoming'}
						<p class="text-xs text-text-muted">Net payable {fmt(record.settlement.netPayable)} will be paid after GCPO instruction.</p>
					{:else}
						<PaymentPanel {record} readonly={!inProgress} onConfirm={(p) => (pending = { kind: 'payment', p })} />
					{/if}
				{:else if step === 'clearance'}
					{@const cleared = record.clearances.filter((c) => c.status === 'Cleared').length}
					<p class="text-xs text-text-secondary">
						<strong class="tabular-nums text-text-primary">{cleared}/{record.clearances.length}</strong> departments cleared.
						{#if inProgress}Work each department in the clearance list below; complete this step once all are cleared.{/if}
					</p>
				{:else}
					<StepWorkPanel {items} work={record.work} readonly={!inProgress} onChange={onSetWork} {onOpenExitInterview} />
				{/if}

				{#if step === 'acceptance' && record.separationType !== 'Death'}
					{@const decision = String(record.work['acceptance.noticeDecision'] ?? '')}
					<div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-text-secondary">
						<span>Notice gap: <strong class="tabular-nums text-text-primary">{gap} day{gap === 1 ? '' : 's'}</strong></span>
						{#if decision}
							<span>{NOTICE_DECISIONS[decision as keyof typeof NOTICE_DECISIONS] ?? decision}</span>
						{/if}
						{#if record.settlement.deductionNoticeShortage > 0}
							<span class="font-bold text-status-absent-text">Deduction {fmt(record.settlement.deductionNoticeShortage)} to top sheet</span>
						{/if}
						{#if record.settlement.noticePayInLieu > 0}
							<span class="font-bold text-status-present-text">Notice pay {fmt(record.settlement.noticePayInLieu)} to top sheet</span>
						{/if}
					</div>
				{/if}
				{#if step === 'acceptance' && lwdWarning}
					<p class="flex items-start gap-2 text-[11px] font-semibold text-status-late-text">
						<AlertTriangle class="w-4 h-4 shrink-0" />
						{lwdWarning}
					</p>
				{/if}
				{#if step === 'topsheet' && st.status !== 'upcoming'}
					<p class="text-xs text-text-secondary">
						Net payable <strong class="tabular-nums {record.settlement.recoverable ? 'text-status-absent-text' : 'text-text-primary'}">{fmt(record.settlement.netPayable)}</strong>
						{#if inProgress}· review lines and add adjustments in the top sheet below{/if}
					</p>
				{/if}
			{/if}

			<!-- Gate summary -->
			{#if inProgress && missing.length}
				<div class="rounded-lg border border-border-default bg-surface/70 px-3 py-2.5">
					<p class="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">Pending before this step can complete</p>
					<ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5">
						{#each missing as m}
							<li class="flex items-start gap-1.5 text-[11px] text-text-secondary"><span class="mt-1.5 w-1 h-1 rounded-full bg-status-late shrink-0"></span>{m}</li>
						{/each}
					</ul>
				</div>
			{:else if inProgress && step !== 'payment'}
				<p class="flex items-center gap-1.5 text-[11px] font-bold text-status-present-text">
					<CheckCircle2 class="w-4 h-4" /> All mandatory items done
				</p>
			{/if}

			<!-- Case-level: withdraw / cancel before the top sheet starts -->
			{#if canWithdraw(record)}
				<div class="flex items-center justify-end gap-3 pt-1 border-t border-border-default/60">
					<span class="text-[11px] text-text-muted mr-auto pt-2">Available until the top sheet starts</span>
					{#if record.separationType === 'Resignation'}
						<button type="button" onclick={() => (pending = { kind: 'withdraw' })} class="pt-2 text-[11px] font-bold text-text-secondary hover:text-status-absent-text cursor-pointer inline-flex items-center gap-1">
							<RotateCcw class="w-3.5 h-3.5" /> Resignation withdrawn
						</button>
					{/if}
					<button type="button" onclick={() => (pending = { kind: 'cancel' })} class="pt-2 text-[11px] font-bold text-text-secondary hover:text-status-absent-text cursor-pointer inline-flex items-center gap-1">
						<Ban class="w-3.5 h-3.5" /> Cancel case
					</button>
				</div>
			{/if}
		{/if}
	</div>
</section>

{#if pending && dialog}
	<ConfirmDialog
		title={dialog.title}
		body={dialog.body}
		confirmLabel={dialog.confirmLabel}
		tone={dialog.tone}
		input={'input' in dialog ? dialog.input : undefined}
		onConfirm={runConfirmed}
		onCancel={() => (pending = null)}
	/>
{/if}
