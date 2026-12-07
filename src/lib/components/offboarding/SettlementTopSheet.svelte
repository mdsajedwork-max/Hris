<script lang="ts">
	import { Landmark, ArrowDownRight, ArrowUpRight, FileCheck, Printer, Plus, X, AlertTriangle } from '@lucide/svelte';
	import type { SeparationRecord, TopSheetAdjustment } from '$lib/data/offboardingMockData';

	interface Props {
		record: SeparationRecord;
		onOpenSettlementSlip: () => void;
		onAddAdjustment: (adj: Omit<TopSheetAdjustment, 'id'>) => void;
		onRemoveAdjustment: (id: string) => void;
	}

	let { record, onOpenSettlementSlip, onAddAdjustment, onRemoveAdjustment }: Props = $props();

	let s = $derived(record.settlement);
	let editable = $derived(record.status === 'Active' && record.steps.topsheet.status === 'in-progress');

	function format(val: number): string {
		return '৳ ' + Math.round(val).toLocaleString('en-IN');
	}

	let earnings = $derived(
		[
			{ label: `Unpaid Salary (${s.payableDays}/${s.workingDaysInMonth} days)`, value: s.unpaidSalary },
			{ label: `Earned Leave Encashment (${s.earnedLeaveDays} days)`, value: s.leaveEncashment },
			{ label: `Gratuity (${s.gratuityYears} yrs service)`, value: s.gratuityAmount },
			{ label: 'WPPF Profit Share', value: s.wppfAmount },
			{ label: 'Bonus', value: s.bonus },
			{ label: 'Incentive', value: s.incentive },
			{ label: 'Notice Pay in Lieu (company)', value: s.noticePayInLieu }
		].filter((r, i) => i < 4 || r.value > 0)
	);

	let deductions = $derived([
		{ label: 'Notice Period Shortage', value: s.deductionNoticeShortage },
		{ label: 'Canteen Dues', value: s.deductionCanteen },
		{ label: 'AEFPS Fair Price Shop Ledger', value: s.deductionAefps },
		{ label: 'IT Gadget Damage', value: s.deductionItDamage },
		{ label: 'Loan / Advance / TA-DA (Finance)', value: s.deductionLoanAdvance },
		{ label: 'Other Department Recoveries', value: s.deductionOther },
		{ label: 'Tax (TDS)', value: s.deductionTax }
	]);

	// Manual adjustment form (remark mandatory)
	let adding = $state(false);
	let kind = $state<'earning' | 'deduction'>('deduction');
	let label = $state('');
	let amount = $state<number | ''>('');
	let remark = $state('');
	let canAdd = $derived(!!label.trim() && Number(amount) > 0 && !!remark.trim());

	function submit() {
		if (!canAdd) return;
		onAddAdjustment({ kind, label, amount: Number(amount), remark });
		adding = false;
		label = '';
		amount = '';
		remark = '';
	}

	const field =
		'w-full h-8 px-2.5 text-xs bg-surface border border-border-default rounded-md text-text-primary outline-none focus:ring-2 focus:ring-primary/30';
</script>

<div class="rounded-xl border border-border-default/90 bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none p-5 space-y-4">
	<div class="flex items-center justify-between gap-3">
		<div class="min-w-0">
			<h3 class="text-sm font-extrabold text-text-primary">HR Settlement Top Sheet (6.1.5)</h3>
			<p class="text-xs text-text-muted mt-0.5">
				Prepared by HR · {editable ? 'open for calculation' : record.steps.topsheet.status === 'completed' ? 'submitted' : 'computed live from case data'}
			</p>
		</div>
		<button
			type="button"
			onclick={onOpenSettlementSlip}
			class="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-bold rounded-lg bg-inset hover:bg-surface-alt border border-border-default text-text-primary transition-colors cursor-pointer shrink-0 whitespace-nowrap shadow-2xs"
		>
			<Printer class="w-3.5 h-3.5 text-text-muted shrink-0" />
			<span>View Slip</span>
		</button>
	</div>

	<div class="space-y-3.5">
		<!-- Earnings -->
		<div class="p-4 rounded-xl border border-status-present/30 bg-status-present-bg/25">
			<div class="flex items-center justify-between pb-2 border-b border-status-present/20 text-xs font-bold text-status-present-text">
				<span class="flex items-center gap-1.5"><ArrowUpRight class="w-4 h-4 text-status-present" /> Payable Earnings</span>
				<span>Amount</span>
			</div>
			<div class="divide-y divide-status-present/15 text-xs mt-2 space-y-1.5">
				{#each earnings as row}
					<div class="flex items-center justify-between pt-1.5 text-text-secondary">
						<span>{row.label}</span>
						<span class="font-bold text-text-primary tabular-nums">{format(row.value)}</span>
					</div>
				{/each}
				{#each record.adjustments.filter((a) => a.kind === 'earning') as a (a.id)}
					<div class="flex items-center justify-between gap-2 pt-1.5 text-text-secondary">
						<span class="min-w-0 truncate" title={a.remark}>{a.label} <em class="not-italic text-text-muted">(adj.)</em></span>
						<span class="flex items-center gap-1 font-bold text-text-primary tabular-nums">
							{format(a.amount)}
							{#if editable}<button type="button" onclick={() => onRemoveAdjustment(a.id)} class="text-text-muted hover:text-status-absent-text cursor-pointer" aria-label="Remove {a.label}"><X class="w-3.5 h-3.5" /></button>{/if}
						</span>
					</div>
				{/each}
				<div class="flex items-center justify-between pt-2.5 text-xs font-extrabold text-status-present-text">
					<span>Gross Settlement Earnings</span>
					<span class="tabular-nums">{format(s.totalEarnings)}</span>
				</div>
			</div>
		</div>

		<!-- Deductions -->
		<div class="p-4 rounded-xl border border-status-absent/30 bg-status-absent-bg/25">
			<div class="flex items-center justify-between pb-2 border-b border-status-absent/20 text-xs font-bold text-status-absent-text">
				<span class="flex items-center gap-1.5"><ArrowDownRight class="w-4 h-4 text-status-absent" /> Recoveries & Deductions</span>
				<span>Amount</span>
			</div>
			<div class="divide-y divide-status-absent/15 text-xs mt-2 space-y-1.5">
				{#each deductions as row}
					<div class="flex items-center justify-between pt-1.5 text-text-secondary">
						<span>{row.label}</span>
						<span class="font-bold tabular-nums {row.value > 0 ? 'text-status-absent-text' : 'text-text-primary'}">{format(row.value)}</span>
					</div>
				{/each}
				{#each record.adjustments.filter((a) => a.kind === 'deduction') as a (a.id)}
					<div class="flex items-center justify-between gap-2 pt-1.5 text-text-secondary">
						<span class="min-w-0 truncate" title={a.remark}>{a.label} <em class="not-italic text-text-muted">(adj.)</em></span>
						<span class="flex items-center gap-1 font-bold text-status-absent-text tabular-nums">
							{format(a.amount)}
							{#if editable}<button type="button" onclick={() => onRemoveAdjustment(a.id)} class="text-text-muted hover:text-status-absent-text cursor-pointer" aria-label="Remove {a.label}"><X class="w-3.5 h-3.5" /></button>{/if}
						</span>
					</div>
				{/each}
				<div class="flex items-center justify-between pt-2.5 text-xs font-extrabold text-status-absent-text">
					<span>Total Deductions & Recoveries</span>
					<span class="tabular-nums">- {format(s.totalDeductions)}</span>
				</div>
			</div>
		</div>

		<!-- Manual adjustments (Step 5 only) -->
		{#if editable}
			{#if adding}
				<div class="p-3 rounded-xl border border-border-default bg-inset/60 space-y-2">
					<div class="grid grid-cols-2 gap-2">
						<select class="{field} cursor-pointer" bind:value={kind} aria-label="Adjustment type">
							<option value="deduction">Deduction</option>
							<option value="earning">Earning</option>
						</select>
						<input class="{field} tabular-nums" type="number" min="0" bind:value={amount} placeholder="Amount ৳" aria-label="Adjustment amount" />
					</div>
					<input class={field} bind:value={label} placeholder="Line label (e.g. Festival bonus arrear)" aria-label="Adjustment label" />
					<input class={field} bind:value={remark} placeholder="Remark (required)" aria-label="Adjustment remark" />
					<div class="flex justify-end gap-2">
						<button type="button" onclick={() => (adding = false)} class="h-8 px-3 rounded-md border border-border-default text-xs font-bold text-text-secondary cursor-pointer hover:bg-surface">Cancel</button>
						<button type="button" disabled={!canAdd} onclick={submit} class="h-8 px-3 rounded-md bg-primary text-white text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">Add line</button>
					</div>
				</div>
			{:else}
				<button type="button" onclick={() => (adding = true)} class="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-dashed border-border-default text-xs font-bold text-text-secondary hover:text-primary hover:border-primary/50 cursor-pointer">
					<Plus class="w-3.5 h-3.5" /> Add manual adjustment
				</button>
			{/if}
		{/if}

		<!-- Net -->
		<div class="p-4.5 rounded-xl border border-border-default/90 bg-surface dark:bg-surface-alt shadow-xs space-y-3 relative overflow-hidden">
			<div class="flex items-center justify-between gap-2">
				<div class="flex items-center gap-2">
					<span class="w-1.5 h-4.5 rounded-full shrink-0 {s.recoverable ? 'bg-status-absent' : 'bg-status-present'}"></span>
					<p class="text-[11px] font-extrabold uppercase tracking-wider text-text-muted">{s.recoverable ? 'Recoverable from Employee' : 'Net Settlement Payable'}</p>
				</div>
				<span class="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-status-present-bg text-status-present-text border border-status-present/30 shrink-0">
					<FileCheck class="w-3.5 h-3.5" />
					{record.payment?.mode ?? 'Cheque'} Route
				</span>
			</div>

			<p class="text-2xl lg:text-[30px] font-black tracking-tight tabular-nums leading-none {s.recoverable ? 'text-status-absent-text' : 'text-status-present-text'}">
				{format(Math.abs(s.netPayable))}
			</p>
			{#if s.recoverable}
				<p class="flex items-center gap-1.5 text-[11px] font-semibold text-status-absent-text">
					<AlertTriangle class="w-3.5 h-3.5" /> Deductions exceed earnings; the balance is recovered at payment.
				</p>
			{/if}

			<div class="rounded-lg bg-inset dark:bg-surface/70 border border-border-subtle/80 p-3 space-y-2 text-xs">
				<div class="flex items-center justify-between gap-2">
					<div class="flex items-center gap-2 min-w-0">
						<Landmark class="w-3.5 h-3.5 text-status-present shrink-0" />
						<span class="font-bold text-text-primary truncate" title={record.bankName}>{record.bankName}</span>
					</div>
					<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-surface dark:bg-surface-alt border border-border-subtle text-text-muted shrink-0">{record.unit}</span>
				</div>
				<div class="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle/70 text-[11px] text-text-secondary">
					<div class="flex items-center gap-1.5 min-w-0 truncate">
						<span class="text-text-muted">A/C:</span>
						<span class="tabular-nums font-bold text-text-primary tracking-wide">{record.bankAccountNo}</span>
					</div>
					<span class="text-text-muted truncate shrink-0">({record.branchName})</span>
				</div>
			</div>
		</div>
	</div>
</div>
