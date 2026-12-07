// HR final settlement top sheet (SOP 6.1.5). Derived from case data only.
// Pro-rata notice uses basic / 30 per day; HR policy confirmation pending for the exact formulas.
import type { DepartmentClearance, DeptId, SeparationCase, SettlementBreakdown } from './offboardingTypes';

function num(v: unknown): number {
	const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
	return Number.isFinite(n) ? n : 0;
}

function deducted(clearances: DepartmentClearance[], ids: DeptId[] | ((id: DeptId) => boolean)): number {
	const match = typeof ids === 'function' ? ids : (id: DeptId) => ids.includes(id);
	return clearances
		.filter((d) => match(d.deptId) && d.resolution?.method === 'deduct')
		.reduce((sum, d) => sum + (d.duesAmount ?? 0) + (d.damageValue ?? 0), 0);
}

export function noticeGapDays(c: SeparationCase): number {
	return Math.max(0, num(c.work['acceptance.noticeRequired']) - num(c.work['acceptance.noticeServed']));
}

export function computeTopSheet(c: SeparationCase): SettlementBreakdown {
	const p = c.pay;
	const perDay = p.basicSalary / 30;
	const decision = c.work['acceptance.noticeDecision'];
	const gap = noticeGapDays(c);

	const noticePayInLieu = decision === 'paidInLieu' ? Math.round(gap * perDay) : 0;
	const deductionNoticeShortage = decision === 'shortfall' ? Math.round(gap * perDay) : 0;

	const deductionCanteen = deducted(c.clearances, ['canteen']);
	const deductionAefps = deducted(c.clearances, ['aefps']);
	const deductionItDamage = deducted(c.clearances, ['it']);
	const deductionLoanAdvance = deducted(c.clearances, ['finance']);
	const deductionOther = deducted(
		c.clearances,
		(id) => !['canteen', 'aefps', 'it', 'finance'].includes(id)
	);

	const adjustmentsEarning = c.adjustments.filter((a) => a.kind === 'earning').reduce((s, a) => s + a.amount, 0);
	const adjustmentsDeduction = c.adjustments.filter((a) => a.kind === 'deduction').reduce((s, a) => s + a.amount, 0);

	const totalEarnings =
		p.unpaidSalary +
		p.leaveEncashment +
		p.gratuityAmount +
		p.wppfAmount +
		p.bonus +
		p.incentive +
		noticePayInLieu +
		adjustmentsEarning;

	const totalDeductions =
		deductionNoticeShortage +
		deductionCanteen +
		deductionAefps +
		deductionItDamage +
		deductionLoanAdvance +
		deductionOther +
		p.tax +
		adjustmentsDeduction;

	const netPayable = totalEarnings - totalDeductions;

	return {
		...p,
		noticePayInLieu,
		adjustmentsEarning,
		totalEarnings,
		deductionNoticeShortage,
		deductionCanteen,
		deductionAefps,
		deductionItDamage,
		deductionLoanAdvance,
		deductionOther,
		deductionTax: p.tax,
		adjustmentsDeduction,
		totalDeductions,
		netPayable,
		recoverable: netPayable < 0
	};
}
