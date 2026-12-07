// Settlement estimate from the FRD calculation rules CR-01 to CR-08. Pure functions: the same code
// prices the form summary (before dues are known) and the tracker statement (with dues).
import type { ListRow } from '$lib/components/ui/ListInput.svelte';
import { dateOnly, daysInMonth, parseDate } from '../offboardingDates';
import { BENEFIT_RULES, DEDUCTION_HEADS, PAYABLE_HEADS, SETTLEMENT_RULES } from './config';
import { noticeStatus } from './notice';
import type { ClearanceTask, DeductionHead, FinanceHead, EmployeeProfile, Estimate, EstimateLine, ExitRequest } from './types';

export interface EstimateInput {
	profile: EmployeeProfile;
	lastDay: string;
	/** Shortfall days that HR accepted or is expected to deduct */
	shortfallDays?: number;
	/** Departments' stated dues; each maps to a deduction head */
	clearances?: Pick<ClearanceTask, 'duesAmount' | 'duesHead' | 'items' | 'lines'>[];
	claims?: ListRow[];
}

export function claimTotal(claims: ListRow[] = []): number {
	return claims.reduce((sum, c) => sum + (Number(c.extra) || 0), 0);
}

/** CR-07: years, months and days between joining date and the last working day, the last day counted (+1) */
export function lengthOfService(joining: string, lastDay: string) {
	const from = parseDate(joining);
	const to = parseDate(lastDay);
	if (!from || !to || to < from) return { years: 0, months: 0, days: 0 };
	const end = new Date(to);
	end.setDate(end.getDate() + 1);
	let years = end.getFullYear() - from.getFullYear();
	let months = end.getMonth() - from.getMonth();
	let days = end.getDate() - from.getDate();
	if (days < 0) {
		months -= 1;
		days += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
	}
	if (months < 0) {
		years -= 1;
		months += 12;
	}
	return { years, months, days };
}

/** CR-08 shortfall deduction: gross over the day basis times shortfall days */
export function shortfallDeduction(gross: number, lastDay: string, shortfallDays: number): number {
	const basis = SETTLEMENT_RULES.shortfallDayBasis === 'thirty' ? 30 : daysInMonth(lastDay);
	return Math.round((gross / basis) * shortfallDays);
}

/** How Accounts' stated lines land in the estimate: dues become deductions, payables join a payable head */
const DUE_HEAD: Record<FinanceHead, DeductionHead> = { advance: 'advance', loan: 'loan', others: 'other', salary: 'other', tada: 'other' };
const PAYABLE_HEAD: Record<FinanceHead, 'tada' | 'otherBenefit'> = { tada: 'tada', salary: 'otherBenefit', others: 'otherBenefit', advance: 'otherBenefit', loan: 'otherBenefit' };

const sum = (lines: EstimateLine[]) => lines.reduce((s, l) => s + (l.notApplicable ? 0 : l.amount), 0);

export function computeEstimate(input: EstimateInput): Estimate {
	const { profile: p, lastDay } = input;
	const dim = daysInMonth(lastDay);
	const daysPayable = parseDate(lastDay)?.getDate() ?? dim;
	const service = lengthOfService(p.joiningDate, lastDay);
	const benefit = BENEFIT_RULES[p.jobType];
	const eligible = benefit.eligible && service.years >= benefit.minYears;
	const why = !benefit.eligible ? `Not applicable to ${p.jobType}` : `Needs ${benefit.minYears} year${benefit.minYears === 1 ? '' : 's'} of service`;

	// Lines stated by Accounts: payables add to heads, dues are collected below
	const extra = { tada: 0, otherBenefit: 0 };
	for (const c of input.clearances ?? []) {
		for (const l of c.lines ?? []) if (l.direction === 'payable') extra[PAYABLE_HEAD[l.head]] += l.amount;
	}

	const basic = Math.round(p.grossSalary * SETTLEMENT_RULES.basicRatio); // CR-01
	const salary = Math.round((p.grossSalary / dim) * daysPayable); // CR-02
	const amounts: Record<string, Pick<EstimateLine, 'amount' | 'hint' | 'notApplicable' | 'pending'>> = {
		salary: { amount: salary, hint: `${daysPayable} of ${dim} days` },
		tada: { amount: claimTotal(input.claims) + extra.tada, hint: 'Claims and amounts Accounts stated, confirmed by Finance' },
		providentFund: eligible ? { amount: p.accruals.providentFund, pending: benefit.pending } : { amount: 0, notApplicable: why },
		gratuity: eligible
			? { amount: Math.round(basic * service.years * benefit.factor), hint: `${service.years} years of service`, pending: benefit.pending } // CR-04
			: { amount: 0, notApplicable: why },
		mobile: { amount: Math.round((p.accruals.mobile / dim) * daysPayable) }, // CR-05
		bonus: { amount: p.accruals.bonus },
		incentive: { amount: p.accruals.incentive },
		wppf: eligible ? { amount: p.accruals.wppf, pending: benefit.pending } : { amount: 0, notApplicable: why },
		allowance: { amount: p.accruals.allowance },
		otherBenefit: { amount: p.accruals.otherBenefit + extra.otherBenefit }
	};
	// Heads with no amount are omitted unless they carry an explanation
	const payable: EstimateLine[] = PAYABLE_HEADS.map((h) => ({ id: h.id, label: h.label, ...amounts[h.id] })).filter((l) => l.amount > 0 || l.notApplicable);

	const dues = new Map<DeductionHead, number>();
	const add = (head: DeductionHead, n: number) => dues.set(head, (dues.get(head) ?? 0) + n);
	for (const c of input.clearances ?? []) {
		if (c.lines?.length) {
			for (const l of c.lines) if (l.direction === 'due') add(DUE_HEAD[l.head], l.amount);
		} else if (c.duesAmount && c.duesHead) add(c.duesHead, c.duesAmount);
		// Damage recorded on checklist items counts toward the clearance's dues head (asset damage when it has none)
		for (const a of c.items ?? []) if (a.damageValue) add(c.duesHead ?? 'assetDamage', a.damageValue);
	}
	if (input.shortfallDays) add('noticeShortfall', shortfallDeduction(p.grossSalary, lastDay, input.shortfallDays));
	add('tax', Math.round(salary * SETTLEMENT_RULES.taxRateOnSalary));

	const deductions: EstimateLine[] = DEDUCTION_HEADS.map((h) => ({
		id: h.id,
		label: h.label,
		amount: dues.get(h.id) ?? 0,
		pending: h.id === 'tax' ? SETTLEMENT_RULES.pending.taxRate : h.id === 'noticeShortfall' ? SETTLEMENT_RULES.pending.shortfallDayBasis : undefined
	})).filter((l) => l.amount > 0);

	const totalPayable = sum(payable);
	const totalDeductions = sum(deductions);
	const net = Math.round(totalPayable - totalDeductions); // CR-06
	return { payable, deductions, totalPayable, totalDeductions, net, recoverable: net < 0, service, daysPayable, daysInMonth: dim };
}

/** Notice shortfall days that will be deducted: HR's decision once accepted, otherwise the expected shortfall */
export function shortfallDaysFor(r: Pick<ExitRequest, 'accepted' | 'submittedAt' | 'lastDay' | 'profile'>): number {
	if (r.accepted) return r.accepted.decision === 'shortfall' ? Math.max(r.accepted.noticeRequired - r.accepted.noticeServed, 0) : 0;
	return noticeStatus(dateOnly(r.submittedAt)!, r.lastDay, r.profile.jobType).shortfall;
}

/** Live estimate for a submitted request */
export function estimateForRequest(r: ExitRequest): Estimate {
	return computeEstimate({ profile: r.profile, lastDay: r.lastDay, shortfallDays: shortfallDaysFor(r), clearances: r.clearances, claims: r.claims });
}
