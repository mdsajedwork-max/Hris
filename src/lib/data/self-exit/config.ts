// Business configuration for the self-exit module. Everything the FRD leaves open (O-1 to O-6) lives here
// so that confirming a value is a data edit. Entries with `pending: true` are placeholders and are shown
// to the employee as "pending confirmation".
import type { DeptList } from './checklist';
import type { Role } from '../exit-cases/roles';
import type { DeductionHead, JobType, PayableHead, Route } from './types';

// --- Notice period (FR-NTC-01, O-1) -----------------------------------------------------------

export interface NoticeRule {
	days: number;
	pending: boolean;
}

/** Required notice in calendar days by job type. Placeholder values: the SOP is silent on days (O-1). */
export const NOTICE_RULES: Partial<Record<JobType, NoticeRule>> = {
	Permanent: { days: 30, pending: true },
	Probationary: { days: 15, pending: true },
	Contractual: { days: 30, pending: true },
	Apprentice: { days: 15, pending: true },
	TemporaryCasual: { days: 7, pending: true },
	TemporaryRegular: { days: 15, pending: true }
};

// --- Settlement rules (CR-01 to CR-08, O-3, O-6) ----------------------------------------------

export const SETTLEMENT_RULES = {
	/** CR-01: basic as a share of gross */
	basicRatio: 0.5,
	/** CR-08 day basis for the notice shortfall deduction (O-6): days in the month or a flat 30 */
	shortfallDayBasis: 'daysInMonth' as 'daysInMonth' | 'thirty',
	/** Tax withheld on pro-rata salary (placeholder rate) */
	taxRateOnSalary: 0.05,
	pending: { shortfallDayBasis: true, taxRate: true }
};

export interface BenefitRule {
	eligible: boolean;
	/** Completed years of service required */
	minYears: number;
	/** Gratuity factor applied to basic x years (CR-04) */
	factor: number;
	pending: boolean;
}

const standardBenefit: BenefitRule = { eligible: true, minYears: 1, factor: 1, pending: true };
const noBenefit: BenefitRule = { eligible: false, minYears: 0, factor: 0, pending: true };

/** Gratuity by job type and service years (FR-SET-06, O-3). Provident Fund and WPPF use the same eligibility. */
export const BENEFIT_RULES: Record<JobType, BenefitRule> = {
	Permanent: standardBenefit,
	Probationary: noBenefit,
	Contractual: noBenefit,
	Apprentice: noBenefit,
	TemporaryCasual: noBenefit,
	TemporaryRegular: { ...standardBenefit, minYears: 2 }
};

// --- Heads (FR-SET-02, FR-SET-03) -------------------------------------------------------------

export const PAYABLE_HEADS: { id: PayableHead; label: string }[] = [
	{ id: 'salary', label: 'Salary (pro-rata)' },
	{ id: 'tada', label: 'TA/DA and claims' },
	{ id: 'providentFund', label: 'Provident Fund' },
	{ id: 'gratuity', label: 'Gratuity' },
	{ id: 'mobile', label: 'Mobile' },
	{ id: 'bonus', label: 'Bonus' },
	{ id: 'incentive', label: 'Incentive' },
	{ id: 'wppf', label: 'WPPF' },
	{ id: 'allowance', label: 'Allowance' },
	{ id: 'otherBenefit', label: 'Others benefit' }
];

export const DEDUCTION_HEADS: { id: DeductionHead; label: string }[] = [
	{ id: 'advance', label: 'Advance' },
	{ id: 'loan', label: 'Loan' },
	{ id: 'canteen', label: 'Canteen' },
	{ id: 'aefps', label: 'AEFPS (fair price shop)' },
	{ id: 'assetDamage', label: 'Asset damage' },
	{ id: 'noticeShortfall', label: 'Notice shortfall' },
	{ id: 'tax', label: 'Tax' },
	{ id: 'other', label: 'Other' }
];

// --- SLA (FR-NTF-01, SOP 6.6) -----------------------------------------------------------------

/** Working-day SLAs. Employee tasks count back from the last working day; the rest count forward from it. */
export const SLA_WD: Record<'routing' | 'routingSales' | 'acceptance' | 'handoverWindow' | 'settlement' | 'iac' | 'payment', number> = {
	routing: 3,
	routingSales: 4,
	acceptance: 2,
	/** Employee handover and clearance form: the last N working days before the last working day */
	handoverWindow: 3,
	settlement: 5,
	iac: 3,
	payment: 3
};

/** Who a delay is escalated to, by working days overdue (FR-NTF-02). Thresholds are placeholders. */
export const ESCALATION: { afterWd: number; to: string }[] = [
	{ afterWd: 1, to: 'Department Head' },
	{ afterWd: 3, to: 'Head of HR' },
	{ afterWd: 5, to: 'GCPO' }
];

// --- Clearance catalog (FR-CLR-01, FR-CLR-02, FR-CLR-08) --------------------------------------

export interface ClearanceDef {
	id: string;
	label: string;
	owner: string;
	/** Working days from the last working day; null when the SOP sets none */
	slaWd: number | null;
	routes?: Route[];
	/** Row only applies when the predicate holds (e.g. nominated directors) */
	onlyIf?: 'nominatedDirector';
	duesHead?: DeductionHead;
	/** The checklist template, copied into each case when HR accepts; the System Admin edits it in Exit Settings */
	checklist?: string[];
	/** Employee-department versions of the checklist, added to or replacing it (clearance-checklist-by-department) */
	checklistByDept?: DeptList[];
	/** Sales officers attach the distributor's letterhead clearance */
	acceptsLetter?: boolean;
}

export const CLEARANCE_CATALOG: ClearanceDef[] = [
	{ id: 'supervisor', label: 'Supervisor', owner: 'Your supervisor', slaWd: null, checklist: ['Work handed over', 'Pending tasks reassigned'] },
	{ id: 'hod', label: 'Head of Department', owner: 'Your department head', slaWd: null, checklist: ['Department files returned', 'No pending approvals'] },
	{
		id: 'admin',
		label: 'Admin',
		owner: 'Admin Department',
		slaWd: 2,
		duesHead: 'assetDamage',
		checklist: ['Laptop', 'Desktop', 'Scanner', 'Monitor', 'Notepad', 'Printer', 'Official car', 'Motorcycle', 'ID card']
	},
	{ id: 'store', label: 'Store', owner: 'Store Department', slaWd: null, duesHead: 'assetDamage', checklist: ['Issued stock returned', 'Tools and equipment returned'] },
	{ id: 'canteen', label: 'Canteen', owner: 'Canteen', slaWd: null, duesHead: 'canteen', checklist: ['Canteen card returned', 'Meal bill settled'] },
	{ id: 'aefps', label: 'AEFPS', owner: 'Fair Price Shop', slaWd: 1, duesHead: 'aefps', checklist: ['Shop card returned', 'Credit purchases settled'] },
	{ id: 'it', label: 'IT', owner: 'IT Department', slaWd: 1, duesHead: 'assetDamage', checklist: ['Email and login ID disabled', 'Other system access revoked'] },
	{ id: 'legal', label: 'Legal', owner: 'Legal Department', slaWd: null, checklist: ['No pending legal matter', 'Confidentiality reminder signed'] },
	{ id: 'director', label: 'Director nomination withdrawal', owner: 'Legal Department', slaWd: null, onlyIf: 'nominatedDirector', checklist: ['Board resignation letter received', 'Registrar filing done'] },
	{ id: 'rsm_asm', label: 'RSM / ASM', owner: 'Regional / Area Sales Manager', slaWd: null, routes: ['Sales'], checklist: ['Market dues collected', 'Territory handed over'] },
	{ id: 'distributor', label: 'Distributor', owner: 'Distributor', slaWd: null, routes: ['Sales'], acceptsLetter: true },
	{ id: 'sales_admin', label: 'Sales Admin', owner: 'Sales Admin', slaWd: 3, routes: ['Sales'], checklist: ['Sales samples returned', 'Sales records handed over'] },
	{ id: 'finance', label: 'Finance & Accounts', owner: 'Accounts & Finance', slaWd: 4, duesHead: 'loan', checklist: ['Advances and loans checked', 'Petty cash settled'] }
];

/** Clearance form sign-offs that happen after settlement; shown in the approval chain (FR-APR-01, O-4) */
export const APPROVAL_CHAIN: { id: string; label: string; owner: string; slaKey: 'settlement' | 'iac' | 'doa' | 'payment' | null }[] = [
	{ id: 'hr', label: 'HR prepares the Top Sheet', owner: 'HR Department', slaKey: 'settlement' },
	{ id: 'billing', label: 'Billing section', owner: 'Billing', slaKey: null },
	{ id: 'iac', label: 'IAC reviews the payment', owner: 'Internal Audit and Compliance', slaKey: 'iac' },
	{ id: 'headIac', label: 'Head of IAC acknowledges', owner: 'Head of IAC', slaKey: null },
	{ id: 'headHrCfo', label: 'Head of HR and Head of F&A / CFO acknowledge', owner: 'Head of HR, CFO', slaKey: 'doa' },
	{ id: 'gcpo', label: 'GCPO gives the payment instruction', owner: 'GCPO', slaKey: 'doa' },
	{ id: 'payment', label: 'Finance pays', owner: 'Accounts & Finance', slaKey: 'payment' }
];

/**
 * Who signs each step of the chain (FRD steps 9 and 10, FR-APR-02). `needs: 'all'` means every listed role must sign.
 * The sequence and owners are open issue O-4, so they live here and not in code. Billing is handled with IAC (FRD step 9).
 */
export interface ApprovalLane {
	stepId: string;
	roles: Role[];
	needs: 'any' | 'all';
	/** The lane is required only when the net payable is at least this; unset means always required (FRD O-4, DoA limits) */
	minNet?: number;
}

export const APPROVAL_LANES: ApprovalLane[] = [
	{ stepId: 'billing', roles: ['iac'], needs: 'any' },
	{ stepId: 'iac', roles: ['iac'], needs: 'any' },
	{ stepId: 'headIac', roles: ['headIac'], needs: 'any' },
	{ stepId: 'headHrCfo', roles: ['hr', 'cfo'], needs: 'all' },
	{ stepId: 'gcpo', roles: ['gcpo'], needs: 'any' },
	{ stepId: 'payment', roles: ['accounts'], needs: 'any' }
];

/** Alternate signer for a role while it is marked absent (FR-APR-03). None by default. */
export const ALTERNATES: Partial<Record<Role, Role>> = {};

/** Roles currently marked absent by the System Admin */
export const ABSENT: Role[] = [];

// --- Misc -------------------------------------------------------------------------------------

export const REASONS = [
	'Better career opportunity',
	'Higher studies',
	'Relocation',
	'Health or family reasons',
	'Compensation',
	'Work environment',
	'Personal reasons',
	'Other'
].map((r) => ({ value: r, label: r }));

export const LETTER_LIMITS = {
	maxBytes: 5 * 1024 * 1024,
	types: ['application/pdf', 'image/png', 'image/jpeg'],
	accept: '.pdf,.png,.jpg,.jpeg'
};

/** Bumped when saved request or draft shapes change; older data is discarded */
export const DATA_VERSION = 2;

/** Owner id of the signed-in employee's own case */
export const ME = 'me';
