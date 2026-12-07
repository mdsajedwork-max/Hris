<script lang="ts">
	import { X, Printer, Building2, CheckCircle2, Landmark, FileCheck } from '@lucide/svelte';
	import type { ApprovalRole, SeparationRecord, StepKey } from '$lib/data/offboardingMockData';
	import { formatDate } from '$lib/data/offboardingDates';

	interface Props {
		isOpen: boolean;
		record: SeparationRecord;
		onClose: () => void;
	}

	let { isOpen, record, onClose }: Props = $props();

	let s = $derived(record.settlement);

	// Signatories stamp only when the corresponding action is recorded
	function stepSigner(key: StepKey): string | undefined {
		if (record.steps[key].status !== 'completed') return undefined;
		const entry = record.activity.find((a) => a.step === key && / completed| resubmitted/.test(a.action));
		const m = entry?.performedBy.match(/signatory: (.+)\)$/);
		return m ? m[1] : 'Super Admin';
	}
	function approver(role: ApprovalRole): string | undefined {
		return record.approvals.find((a) => a.role === role)?.name;
	}

	let signatories = $derived([
		{ title: 'Prepared By', unit: 'HR Department', signer: stepSigner('topsheet'), pending: 'Awaiting HR' },
		{ title: 'Billed By', unit: 'Billing Section', signer: stepSigner('billing'), pending: 'Awaiting Billing' },
		{ title: 'Audited & Vetted', unit: 'Head of IAC', signer: stepSigner('iac'), pending: 'Awaiting IAC' },
		{ title: 'Acknowledged', unit: 'Head of HR', signer: approver('headHr'), pending: 'Awaiting Head HR' },
		{ title: 'Acknowledged', unit: 'Head of F&A / CFO', signer: approver('cfo'), pending: 'Awaiting CFO' },
		{ title: 'Payment Instruction', unit: 'GCPO', signer: approver('gcpo'), pending: 'Awaiting GCPO' }
	]);

	let isPaid = $derived(!!record.payment);

	function format(val: number): string {
		return '৳ ' + Math.round(val).toLocaleString('en-IN');
	}

	function printSlip() {
		window.print();
	}
</script>

{#if isOpen}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
		<div
			class="w-full max-w-3xl bg-surface border border-border-default rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]"
		>
			<!-- Top Modal Bar -->
			<div class="px-6 py-3.5 border-b border-border-default flex items-center justify-between bg-surface-alt/70 dark:bg-slate-900/70 print:hidden">
				<div class="flex items-center gap-2 text-xs font-bold text-text-primary">
					<div class="w-2 h-2 rounded-full bg-status-present"></div>
					<span>Settlement Top-Sheet Voucher</span>
					<span class="text-text-muted font-normal">• {record.employeeCode}</span>
				</div>
				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={printSlip}
						class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
					>
						<Printer class="w-3.5 h-3.5" />
						Print Voucher
					</button>
					<button
						type="button"
						onclick={onClose}
						class="w-8 h-8 rounded-lg hover:bg-inset text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer"
					>
						<X class="w-4 h-4" />
					</button>
				</div>
			</div>

			<!-- Printable Top-Sheet Body -->
			<div class="p-6 md:p-8 overflow-y-auto space-y-5 text-xs text-text-primary bg-surface dark:bg-slate-950 print:bg-white print:text-black print:p-0 print:overflow-visible" id="printable-slip">
				<!-- AVG Corporate Header -->
				<div class="text-center pb-4 border-b border-border-default space-y-1.5">
					<div class="flex items-center justify-center gap-2 text-text-primary">
						<Building2 class="w-5 h-5 text-primary shrink-0" />
						<h2 class="text-base md:text-lg font-black tracking-widest uppercase">AKIJ VENTURE GROUP</h2>
					</div>
					<p class="text-[11px] text-text-muted font-medium">Tejgaon Industrial Area, Dhaka, Bangladesh</p>
					<div class="inline-flex items-center gap-2 mt-1 px-3 py-1 rounded-full bg-inset dark:bg-slate-900 border border-border-subtle text-[10px] font-extrabold uppercase tracking-wider text-text-secondary">
						<span>SOP/AVG/HR/24/005/v1</span>
						<span class="text-text-muted">•</span>
						<span>Employee Final Settlement Top-Sheet Voucher</span>
					</div>
				</div>

				<!-- Two Column Metadata Cards: Employee & Tenure vs Disbursement & Banking -->
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
					<!-- Card 1: Employee Identity & Service Tenure -->
					<div class="p-3.5 rounded-xl bg-inset dark:bg-slate-900/60 border border-border-subtle/80 space-y-2.5">
						<div class="flex items-center justify-between pb-1.5 border-b border-border-subtle/60">
							<span class="text-[10px] font-extrabold uppercase tracking-wider text-text-muted">Employee & Service Tenure</span>
							<span class="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-surface border border-border-subtle text-text-muted">
								{record.unit}
							</span>
						</div>
						<div class="grid grid-cols-2 gap-2 text-[11px]">
							<div>
								<span class="text-text-muted block text-[10px] uppercase font-bold">Employee Name</span>
								<strong class="text-text-primary text-xs">{record.name}</strong>
							</div>
							<div>
								<span class="text-text-muted block text-[10px] uppercase font-bold">Code / Enroll</span>
								<strong class="text-text-primary tabular-nums">{record.employeeCode} (#{record.enroll})</strong>
							</div>
							<div>
								<span class="text-text-muted block text-[10px] uppercase font-bold">Designation</span>
								<span class="text-text-primary font-medium">{record.designation}</span>
							</div>
							<div>
								<span class="text-text-muted block text-[10px] uppercase font-bold">Department</span>
								<span class="text-text-primary font-medium">{record.department}</span>
							</div>
							<div>
								<span class="text-text-muted block text-[10px] uppercase font-bold">Joining Date</span>
								<span class="text-text-secondary tabular-nums">{record.joiningDate}</span>
							</div>
							<div>
								<span class="text-text-muted block text-[10px] uppercase font-bold">Last Working Day</span>
								<span class="text-text-primary font-bold tabular-nums">{formatDate(record.lastWorkingDay)}</span>
							</div>
						</div>
					</div>

					<!-- Card 2: Disbursement & Banking Channel -->
					<div class="p-3.5 rounded-xl bg-inset dark:bg-slate-900/60 border border-border-subtle/80 space-y-2.5 flex flex-col justify-between">
						<div>
							<div class="flex items-center justify-between pb-1.5 border-b border-border-subtle/60">
								<span class="text-[10px] font-extrabold uppercase tracking-wider text-text-muted">Disbursement & Banking</span>
								<span class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-status-present-bg text-status-present-text border border-status-present/30">
									<FileCheck class="w-3 h-3" />
									Cheque Route
								</span>
							</div>
							<div class="space-y-2 mt-2 text-[11px]">
								<div>
									<span class="text-text-muted block text-[10px] uppercase font-bold">Bank Name & Institution</span>
									<div class="flex items-center gap-1.5 mt-0.5">
										<Landmark class="w-3.5 h-3.5 text-status-present shrink-0" />
										<strong class="text-text-primary font-bold">{record.bankName}</strong>
									</div>
								</div>
								<div class="grid grid-cols-2 gap-2 pt-1.5 border-t border-border-subtle/50">
									<div>
										<span class="text-text-muted block text-[10px] uppercase font-bold">Account Number</span>
										<span class="tabular-nums font-bold text-text-primary text-xs">{record.bankAccountNo}</span>
									</div>
									<div>
										<span class="text-text-muted block text-[10px] uppercase font-bold">Branch</span>
										<span class="text-text-secondary font-medium">{record.branchName}</span>
									</div>
								</div>
							</div>
						</div>
						<div class="pt-1.5 border-t border-border-subtle/50 flex items-center justify-between text-[10px] text-text-muted">
							<span>Payment Method: Corporate Advice</span>
							<span class="font-semibold text-status-present-text">Ready for Transfer</span>
						</div>
					</div>
				</div>

				<!-- Two Column Earnings and Deductions Ledger -->
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<!-- Earnings Column -->
					<div class="border border-border-default rounded-xl overflow-hidden bg-surface dark:bg-slate-900/40 flex flex-col justify-between">
						<div>
							<div class="bg-status-present-bg/30 px-3.5 py-2.5 border-b border-status-present/20 font-bold text-status-present-text flex items-center justify-between text-xs">
								<span class="tracking-wide">A. PARTICULARS OF EARNINGS</span>
								<span class="text-[10px] uppercase font-extrabold tracking-wider">AMOUNT (BDT)</span>
							</div>
							<div class="p-3.5 space-y-2 divide-y divide-border-subtle/70 text-[11px]">
								<div class="flex items-center justify-between pt-1">
									<span class="text-text-secondary">Unpaid Salary ({s.payableDays} Days)</span>
									<span class="font-bold text-text-primary tabular-nums">{format(s.unpaidSalary)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">Earned Leave Encashment ({s.earnedLeaveDays} D)</span>
									<span class="font-bold text-text-primary tabular-nums">{format(s.leaveEncashment)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">Gratuity Fund ({s.gratuityYears} Years)</span>
									<span class="font-bold text-text-primary tabular-nums">{format(s.gratuityAmount)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">WPPF Profit Distribution</span>
									<span class="font-bold text-text-primary tabular-nums">{format(s.wppfAmount)}</span>
								</div>
								{#each [{ l: 'Bonus', v: s.bonus }, { l: 'Incentive', v: s.incentive }, { l: 'Notice Pay in Lieu', v: s.noticePayInLieu }, { l: 'Manual Adjustments', v: s.adjustmentsEarning }].filter((r) => r.v > 0) as r}
									<div class="flex items-center justify-between pt-1.5">
										<span class="text-text-secondary">{r.l}</span>
										<span class="font-bold text-text-primary tabular-nums">{format(r.v)}</span>
									</div>
								{/each}
							</div>
						</div>
						<div class="p-3.5 border-t border-status-present/20 bg-status-present-bg/15 flex items-center justify-between font-extrabold text-status-present-text text-xs">
							<span>TOTAL EARNINGS (A)</span>
							<span class="tabular-nums text-sm">{format(s.totalEarnings)}</span>
						</div>
					</div>

					<!-- Deductions Column -->
					<div class="border border-border-default rounded-xl overflow-hidden bg-surface dark:bg-slate-900/40 flex flex-col justify-between">
						<div>
							<div class="bg-status-absent-bg/30 px-3.5 py-2.5 border-b border-status-absent/20 font-bold text-status-absent-text flex items-center justify-between text-xs">
								<span class="tracking-wide">B. PARTICULARS OF RECOVERIES</span>
								<span class="text-[10px] uppercase font-extrabold tracking-wider">AMOUNT (BDT)</span>
							</div>
							<div class="p-3.5 space-y-2 divide-y divide-border-subtle/70 text-[11px]">
								<div class="flex items-center justify-between pt-1">
									<span class="text-text-secondary">Notice Shortage Deduction</span>
									<span class="tabular-nums {s.deductionNoticeShortage > 0 ? 'text-status-absent-text font-bold' : 'text-text-muted opacity-50'}">{format(s.deductionNoticeShortage)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">Canteen Mess Outstanding Dues</span>
									<span class="tabular-nums {s.deductionCanteen > 0 ? 'text-status-absent-text font-bold' : 'text-text-muted opacity-50'}">{format(s.deductionCanteen)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">AEFPS Fair Price Shop Balance</span>
									<span class="tabular-nums {s.deductionAefps > 0 ? 'text-status-absent-text font-bold' : 'text-text-muted opacity-50'}">{format(s.deductionAefps)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">IT Gadget Damage Assessment</span>
									<span class="tabular-nums {s.deductionItDamage > 0 ? 'text-status-absent-text font-bold' : 'text-text-muted opacity-50'}">{format(s.deductionItDamage)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">Loan & Advance Adjustments</span>
									<span class="tabular-nums {s.deductionLoanAdvance > 0 ? 'text-status-absent-text font-bold' : 'text-text-muted opacity-50'}">{format(s.deductionLoanAdvance)}</span>
								</div>
								<div class="flex items-center justify-between pt-1.5">
									<span class="text-text-secondary">Income Tax Deduction (TDS)</span>
									<span class="tabular-nums {s.deductionTax > 0 ? 'text-status-absent-text font-bold' : 'text-text-muted opacity-50'}">{format(s.deductionTax)}</span>
								</div>
								{#each [{ l: 'Other Department Recoveries', v: s.deductionOther }, { l: 'Manual Adjustments', v: s.adjustmentsDeduction }].filter((r) => r.v > 0) as r}
									<div class="flex items-center justify-between pt-1.5">
										<span class="text-text-secondary">{r.l}</span>
										<span class="tabular-nums text-status-absent-text font-bold">{format(r.v)}</span>
									</div>
								{/each}
							</div>
						</div>
						<div class="p-3.5 border-t border-status-absent/20 bg-status-absent-bg/15 flex items-center justify-between font-extrabold text-status-absent-text text-xs">
							<span>TOTAL DEDUCTIONS (B)</span>
							<span class="tabular-nums text-sm">- {format(s.totalDeductions)}</span>
						</div>
					</div>
				</div>

				<!-- Net Payable Highlight Card -->
				<div class="p-4 rounded-xl bg-status-present-bg/25 border border-status-present/35 flex items-center justify-between shadow-xs">
					<div class="flex items-center gap-3">
						<span class="w-1.5 h-8 rounded-full bg-status-present shrink-0"></span>
						<div>
							<span class="text-[10px] font-extrabold uppercase text-text-muted tracking-wider">NET SETTLEMENT AMOUNT PAYABLE (A - B)</span>
							<p class="text-2xl font-black text-status-present-text tabular-nums tracking-tight leading-none mt-1">
								{format(s.netPayable)}
							</p>
						</div>
					</div>
					<div class="text-right">
						{#if isPaid}
							<span class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-status-present text-white shadow-xs">
								<CheckCircle2 class="w-3.5 h-3.5" />
								{record.payment?.recovery ? 'Recovered' : `Paid · ${record.payment?.mode} ${record.payment?.reference}`}
							</span>
						{:else}
							<span class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-surface dark:bg-slate-900 border border-status-present/30 text-status-present-text shadow-xs">
								<CheckCircle2 class="w-3.5 h-3.5 text-status-present" />
								{record.approvals.some((a) => a.role === 'gcpo') ? 'GCPO instructed payment' : 'Pending approvals'}
							</span>
						{/if}
					</div>
				</div>

				<!-- Signatories (SOP 6.1.5 · 6.1.6 · 7.10 · 7.12 · 7.13) -->
				<div class="pt-6 border-t border-border-default">
					<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
						{#each signatories as sig}
							<div class="space-y-1">
								<div class="h-12 border-b-2 border-dashed {sig.signer ? 'border-status-present/60 bg-status-present-bg/10' : 'border-border-default/80'} rounded-t flex items-end justify-center pb-1 px-1">
									{#if sig.signer}
										<span class="text-[10px] text-status-present-text font-bold truncate" title={sig.signer}>{sig.signer} ✓</span>
									{:else}
										<span class="text-[10px] text-text-muted italic">{sig.pending}</span>
									{/if}
								</div>
								<p class="text-[11px] font-bold text-text-primary mt-1">{sig.title}</p>
								<p class="text-[9px] text-text-muted">{sig.unit}</p>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}
