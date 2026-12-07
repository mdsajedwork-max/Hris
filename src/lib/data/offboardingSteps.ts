// Declarative SOP step catalog: drives the stepper, action panel, gates, SLA and voucher.
import type {
	DepartmentClearance,
	DeptId,
	Route,
	SeparationCase,
	SeparationType,
	StepKey,
	WorkItemDef
} from './offboardingTypes';
import { addWorkingDays, dateOnly } from './offboardingDates';

export const STEP_ORDER: StepKey[] = [
	'notice',
	'acceptance',
	'handover',
	'clearance',
	'topsheet',
	'billing',
	'iac',
	'approvals',
	'payment',
	'closure'
];

/** Steps 3 (handover) and 4 (clearance) run in parallel after HR acceptance */
export const STEP_DEPS: Record<StepKey, StepKey[]> = {
	notice: [],
	acceptance: ['notice'],
	handover: ['acceptance'],
	clearance: ['acceptance'],
	topsheet: ['handover', 'clearance'],
	billing: ['topsheet'],
	iac: ['billing'],
	approvals: ['iac'],
	payment: ['approvals'],
	closure: ['payment']
};

export const INVOLUNTARY_TYPES: SeparationType[] = ['Termination', 'Dismissal', 'Discharge'];

export const isDeath = (c: Pick<SeparationCase, 'separationType'>) => c.separationType === 'Death';
export const isInvoluntary = (c: Pick<SeparationCase, 'separationType'>) =>
	INVOLUNTARY_TYPES.includes(c.separationType);
export const handoverRequired = (c: SeparationCase) => c.managementGrade && !isDeath(c);

export function routeFromJobstation(jobstation: string): Route {
	const js = jobstation.toLowerCase();
	if (/(depot|territory|sales|distribution point|region)/.test(js)) return 'Sales';
	if (/(factory|plant|mill)/.test(js)) return 'Factory';
	return 'Corporate';
}

export const NOTICE_DECISIONS = {
	served: 'Served in full',
	shortfall: 'Shortfall deducted pro-rata (6.3.3)',
	waived: 'Waived',
	paidInLieu: 'Paid in lieu by company'
} as const;

export function noticeDecisionOptions(c: SeparationCase): { value: string; label: string }[] {
	const keys: (keyof typeof NOTICE_DECISIONS)[] = isInvoluntary(c)
		? ['served', 'waived', 'paidInLieu']
		: ['served', 'shortfall', 'waived'];
	return keys.map((k) => ({ value: k, label: NOTICE_DECISIONS[k] }));
}

const ROUTE_OPTIONS = [
	{ value: 'Corporate', label: 'Corporate clearance form (9.1)' },
	{ value: 'Factory', label: 'Factory clearance form (9.2)' },
	{ value: 'Sales', label: 'Sales clearance form (9.3)' }
];

export interface StepDef {
	key: StepKey;
	order: number;
	name: string;
	short: string;
	clause: string;
	/** SLA in working days, or null where the SOP sets none */
	slaWd: number | null;
	canReturn: boolean;
	owner: (c: SeparationCase) => string;
	appliesTo: (c: SeparationCase) => boolean;
	workItems: (c: SeparationCase) => WorkItemDef[];
	/** Due date (ISO) derived from the SOP timeline, or undefined when there is no SLA */
	due: (c: SeparationCase) => string | undefined;
}

const always = () => true;

/** Clearances start in the employee's last three working days (6.6.2) */
export function clearanceWindowStart(c: SeparationCase): string {
	return addWorkingDays(c.lastWorkingDay, -3);
}

export function clearanceDue(c: SeparationCase, d: DepartmentClearance): string {
	return addWorkingDays(clearanceWindowStart(c), d.slaDays);
}

export const STEPS: StepDef[] = [
	{
		key: 'notice',
		order: 1,
		name: 'Separation Notice',
		short: 'Notice',
		clause: '6.1.1 · 6.1.3 · 6.2',
		slaWd: 3,
		canReturn: false,
		owner: (c) => (isDeath(c) ? 'Supervisor → HR' : c.route === 'Sales' ? 'Sales Admin' : 'Department Head'),
		appliesTo: always,
		workItems: (c) => {
			if (isDeath(c)) {
				return [
					{ id: 'notice.receivedDate', label: 'Death notification received by HR', kind: 'date', required: true, clause: '6.2' },
					{ id: 'notice.dateOfDeath', label: 'Date of death', kind: 'date', required: true, clause: '6.2' },
					{ id: 'notice.reportedBy', label: 'Reported by (manager / supervisor)', kind: 'text', required: true, clause: '6.2' },
					{ id: 'notice.nominee', label: 'Nominee / legal heir (payee)', kind: 'text', required: true, clause: '6.2' }
				];
			}
			const items: WorkItemDef[] = [];
			if (isInvoluntary(c)) {
				items.push(
					{ id: 'notice.receivedDate', label: 'Management order received by HR', kind: 'date', required: true },
					{ id: 'notice.orderRef', label: 'Management order reference', kind: 'text', required: true },
					{ id: 'notice.forwardedBy', label: 'Issued by', kind: 'text', required: true }
				);
			} else {
				items.push(
					{ id: 'notice.receivedDate', label: 'Original resignation copy received by HR', kind: 'date', required: true, clause: '6.1.1' },
					{
						id: 'notice.forwardedBy',
						label: c.route === 'Sales' ? 'Forwarded by (supervisor → Sales Admin)' : 'Forwarded by (Department Head)',
						kind: 'text',
						required: true,
						clause: c.route === 'Sales' ? '6.1.3' : '6.1.1'
					}
				);
			}
			if (c.route === 'Sales') {
				items.push(
					{ id: 'notice.unitDirectorSign', label: 'Unit Director signature collected', kind: 'check', required: true, clause: '6.6.1 #2' },
					{ id: 'notice.salesHeadSign', label: 'Sales Head signature collected', kind: 'check', required: true, clause: '6.6.1 #2' }
				);
			}
			return items;
		},
		due: (c) => addWorkingDays(dateOnly(c.initiatedAt)!, c.route === 'Sales' ? 4 : 3)
	},
	{
		key: 'acceptance',
		order: 2,
		name: 'HR Acceptance & Notice Decision',
		short: 'HR Accept',
		clause: '6.1.2 · 6.3',
		slaWd: 2,
		canReturn: false,
		owner: () => 'HR Department',
		appliesTo: always,
		workItems: (c) => {
			const death = isDeath(c);
			const items: WorkItemDef[] = [
				{
					id: 'acceptance.issuedDate',
					label: death ? 'HR case acknowledgement issued' : 'Acceptance letter issued to employee & dept head',
					kind: 'date',
					required: true,
					clause: '6.1.2'
				},
				{
					id: 'acceptance.confirmedLwd',
					label: death ? 'Date of separation (date of death)' : 'Confirmed last working day',
					kind: 'date',
					required: true,
					clause: '6.3.2'
				}
			];
			if (!death) {
				items.push(
					{ id: 'acceptance.noticeRequired', label: 'Notice period required (days)', kind: 'number', required: true, clause: '6.3.1' },
					{ id: 'acceptance.noticeServed', label: 'Notice period served (days)', kind: 'number', required: true, clause: '6.3.1' },
					{
						id: 'acceptance.noticeDecision',
						label: 'Notice decision',
						kind: 'select',
						required: true,
						clause: '6.3.3',
						options: noticeDecisionOptions(c)
					}
				);
			}
			items.push({
				id: 'acceptance.clearanceForm',
				label: 'Clearance form issued',
				kind: 'select',
				required: true,
				clause: '6.1.2 · 9.1–9.3',
				options: ROUTE_OPTIONS
			});
			if (handoverRequired(c)) {
				items.push({
					id: 'acceptance.handoverFormIssued',
					label: 'Handover-takeover form attached (Management / TSM & above)',
					kind: 'check',
					required: true,
					clause: '6.1.2 · 9.6'
				});
			}
			return items;
		},
		due: (c) => {
			const prev = c.steps.notice.completedAt;
			return prev ? addWorkingDays(dateOnly(prev)!, 2) : undefined;
		}
	},
	{
		key: 'handover',
		order: 3,
		name: 'Handover & Exit Interview',
		short: 'Handover',
		clause: '6.1.2 · 6.1.4 · 3.3',
		slaWd: null,
		canReturn: false,
		owner: () => 'Supervisor · HR',
		appliesTo: (c) => !isDeath(c),
		workItems: (c) => {
			const items: WorkItemDef[] = [];
			if (handoverRequired(c)) {
				items.push(
					{ id: 'handover.takenOverBy', label: 'Taken over by (successor)', kind: 'text', required: true, clause: '9.6' },
					{ id: 'handover.items', label: 'Duties, files & assets handed over', kind: 'text', required: true, clause: '9.6' },
					{ id: 'handover.signed', label: 'Handover-takeover form signed by both parties', kind: 'check', required: true, clause: '9.6' }
				);
			}
			items.push({
				id: 'handover.exitInterview',
				label: 'Exit interview recorded',
				kind: 'exit',
				required: true,
				clause: '3.3 · 6.1.4',
				hint: c.route === 'Sales' ? 'Sales format (9.5)' : 'Corporate format (9.4)'
			});
			return items;
		},
		// Handover and exit interview happen during the notice period: due on the last working day
		due: (c) => dateOnly(c.lastWorkingDay)
	},
	{
		key: 'clearance',
		order: 4,
		name: 'Departmental Clearances',
		short: 'Clearance',
		clause: '6.6.2 · 7.1–7.9',
		slaWd: 4,
		canReturn: false,
		owner: () => 'Multi-Department',
		appliesTo: always,
		workItems: () => [],
		due: (c) =>
			c.clearances.map((d) => clearanceDue(c, d)).sort().at(-1) ?? dateOnly(c.lastWorkingDay)
	},
	{
		key: 'topsheet',
		order: 5,
		name: 'HR Final Settlement Top Sheet',
		short: 'Top Sheet',
		clause: '6.1.5 · 7.8',
		slaWd: 5,
		canReturn: false,
		owner: () => 'HR Department',
		appliesTo: always,
		workItems: () => [
			{
				id: 'topsheet.crossCheck',
				label: 'Employment information cross-checked against the clearance form',
				kind: 'check',
				required: true,
				clause: '7.8'
			}
		],
		due: (c) => addWorkingDays(dateOnly(c.lastWorkingDay)!, 5)
	},
	{
		key: 'billing',
		order: 6,
		name: 'Billing',
		short: 'Billing',
		clause: '6.6.2 #9',
		slaWd: null,
		canReturn: true,
		owner: () => 'Billing Section',
		appliesTo: always,
		workItems: () => [
			{ id: 'billing.fileCompiled', label: 'Settlement file compiled with all clearances', kind: 'check', required: true },
			{ id: 'billing.billNo', label: 'Bill number', kind: 'text', required: true }
		],
		due: () => undefined
	},
	{
		key: 'iac',
		order: 7,
		name: 'IAC Audit',
		short: 'IAC',
		clause: '6.1.6 · 7.11 · 7.12',
		slaWd: 3,
		canReturn: true,
		owner: () => 'Internal Audit & Compliance',
		appliesTo: always,
		workItems: () => [
			{ id: 'iac.vettingRemarks', label: 'IAC vetting remarks', kind: 'text', required: true, clause: '7.11' },
			{ id: 'iac.headAck', label: 'Head of IAC acknowledged the final clearance', kind: 'check', required: true, clause: '7.12' }
		],
		due: (c) => addWorkingDays(dateOnly(c.lastWorkingDay)!, 8)
	},
	{
		key: 'approvals',
		order: 8,
		name: 'Approvals',
		short: 'Approvals',
		clause: '6.1.6 · 7.10 · 7.13',
		slaWd: null,
		canReturn: true,
		owner: () => 'Head HR · CFO · GCPO',
		appliesTo: always,
		workItems: () => [],
		due: () => undefined
	},
	{
		key: 'payment',
		order: 9,
		name: 'Payment',
		short: 'Payment',
		clause: '6.4',
		slaWd: 3,
		canReturn: false,
		owner: () => 'Accounts & Finance',
		appliesTo: always,
		workItems: () => [],
		due: (c) => addWorkingDays(dateOnly(c.lastWorkingDay)!, 11)
	},
	{
		key: 'closure',
		order: 10,
		name: 'Closure & Release',
		short: 'Closure',
		clause: '6.5',
		slaWd: null,
		canReturn: false,
		owner: () => 'HR Department',
		appliesTo: always,
		workItems: (c) => [
			{
				id: 'closure.releaseLetter',
				label: isDeath(c) ? 'Service certificate issued to nominee' : 'Release / experience letter issued',
				kind: 'date',
				required: true
			},
			{ id: 'closure.inactive', label: 'Employee marked inactive in HRIS', kind: 'check', required: true },
			{ id: 'closure.archived', label: 'Personal file archived', kind: 'check', required: true, clause: '6.5' }
		],
		due: () => undefined
	}
];

const STEP_MAP = Object.fromEntries(STEPS.map((s) => [s.key, s])) as Record<StepKey, StepDef>;

export function stepDef(key: StepKey): StepDef {
	return STEP_MAP[key];
}

/** Steps downstream of `key` (transitively dependent on it) */
export function downstreamOf(key: StepKey): StepKey[] {
	const out = new Set<StepKey>();
	const walk = (k: StepKey) => {
		for (const s of STEP_ORDER) {
			if (STEP_DEPS[s].includes(k) && !out.has(s)) {
				out.add(s);
				walk(s);
			}
		}
	};
	walk(key);
	return STEP_ORDER.filter((s) => out.has(s));
}

/** Which step a work item id belongs to ('notice.receivedDate' → 'notice') */
export function stepOfItem(id: string): StepKey {
	return id.split('.')[0] as StepKey;
}

// --- Departmental clearances -------------------------------------------------

interface DeptDef {
	name: string;
	responsible: string;
	slaDays: number;
	amount: 'dues' | 'damage' | null;
	checks: { id: string; label: string; clause: string }[];
}

export const DEPT_DEFS: Record<DeptId, DeptDef> = {
	supervisor: {
		name: 'Supervisor / Dept Head',
		responsible: 'Department Head',
		slaDays: 3,
		amount: null,
		checks: [{ id: 'handover', label: 'Duties & files handed over; employee cleared by supervisor', clause: '7.1' }]
	},
	admin: {
		name: 'Admin Department',
		responsible: 'Admin & Logistics',
		slaDays: 2,
		amount: 'dues',
		checks: [
			{ id: 'idCard', label: 'Employee ID card returned', clause: '7.2' },
			{ id: 'assets', label: 'Laptop / desktop / printer / scanner / monitor returned', clause: '7.2' },
			{ id: 'vehicle', label: 'Official car / motorcycle & SIM returned (if any)', clause: '7.2' },
			{ id: 'checklist', label: 'Admin handover checklist completed', clause: '9.7' }
		]
	},
	store: {
		name: 'Store Department',
		responsible: 'Store In-Charge',
		slaDays: 2,
		amount: 'dues',
		checks: [{ id: 'fixedAssets', label: 'Fixed assets allocated to the employee checked', clause: '7.3' }]
	},
	canteen: {
		name: 'Canteen',
		responsible: 'Canteen In-Charge',
		slaDays: 2,
		amount: 'dues',
		checks: [{ id: 'dues', label: 'Canteen due / no-due status checked', clause: '7.4' }]
	},
	aefps: {
		name: 'AEFPS (Fair Price Shop)',
		responsible: 'AEFPS Ledger',
		slaDays: 1,
		amount: 'dues',
		checks: [{ id: 'ledger', label: 'Purchase ledger checked and balance written on the form', clause: '7.5' }]
	},
	it: {
		name: 'IT Department',
		responsible: 'IT Infrastructure',
		slaDays: 1,
		amount: 'damage',
		checks: [
			{ id: 'accounts', label: 'Email and login IDs disabled', clause: '7.7' },
			{ id: 'gadgets', label: 'Gadgets inspected for damage', clause: '7.7' }
		]
	},
	finance: {
		name: 'Finance & Accounts',
		responsible: 'Payroll & Settlement',
		slaDays: 4,
		amount: 'dues',
		checks: [{ id: 'balances', label: 'Loan, advance, TA/DA and other dues listed', clause: '7.9' }]
	},
	others: {
		name: 'Other Departments',
		responsible: 'As applicable',
		slaDays: 2,
		amount: 'dues',
		checks: [{ id: 'others', label: 'Any other applicable department cleared (or not applicable)', clause: '7.6' }]
	},
	rsm_asm: {
		name: 'RSM / ASM',
		responsible: 'Regional Sales Manager',
		slaDays: 3,
		amount: null,
		checks: [{ id: 'form', label: 'Clearance form signed and file sent to Sales Admin', clause: '6.6.2 #2' }]
	},
	distributor: {
		name: 'Distributors',
		responsible: 'Distributors (via RSM)',
		slaDays: 3,
		amount: 'dues',
		checks: [{ id: 'letters', label: 'Distributor clearance letters received on original letterheads', clause: '6.6.2 #2' }]
	},
	sales_admin: {
		name: 'Sales Admin',
		responsible: 'Sales Admin',
		slaDays: 3,
		amount: null,
		checks: [{ id: 'verified', label: 'Documents verified, signatures taken, original sent to HR', clause: '6.6.2 #3' }]
	}
};

const BASE_DEPTS: DeptId[] = ['supervisor', 'admin', 'store', 'canteen', 'aefps', 'it', 'others', 'finance'];
const SALES_DEPTS: DeptId[] = ['rsm_asm', 'distributor', 'sales_admin'];

export function clearanceDeptIdsFor(route: Route): DeptId[] {
	// Finance stays last: it signs after the other units
	return route === 'Sales'
		? ['supervisor', ...SALES_DEPTS, ...BASE_DEPTS.filter((d) => d !== 'supervisor')]
		: BASE_DEPTS;
}

export function newClearance(deptId: DeptId): DepartmentClearance {
	const d = DEPT_DEFS[deptId];
	return {
		deptId,
		name: d.name,
		responsible: d.responsible,
		status: 'Pending',
		slaDays: d.slaDays,
		remarks: 'Awaiting clearance',
		checks: Object.fromEntries(d.checks.map((c) => [c.id, false]))
	};
}

/** Fresh clearance rows for a route; existing rows for the same departments are kept */
export function clearanceDeptsFor(route: Route, existing: DepartmentClearance[] = []): DepartmentClearance[] {
	return clearanceDeptIdsFor(route).map((id) => existing.find((e) => e.deptId === id) ?? newClearance(id));
}

export function clearanceChecklist(deptId: DeptId) {
	return DEPT_DEFS[deptId].checks;
}

export function clearanceAmountKind(deptId: DeptId): 'dues' | 'damage' | null {
	return DEPT_DEFS[deptId].amount;
}

export function clearanceAmount(d: DepartmentClearance): number {
	return (d.duesAmount ?? 0) + (d.damageValue ?? 0);
}

export const APPROVAL_ROLES: { role: 'headHr' | 'cfo' | 'gcpo'; label: string; clause: string }[] = [
	{ role: 'headHr', label: 'Head of HR', clause: '6.1.6' },
	{ role: 'cfo', label: 'Head of F&A / CFO', clause: '7.10' },
	{ role: 'gcpo', label: 'GCPO — payment instruction', clause: '7.13' }
];
