// Offboarding mock data. Seed cases are produced by running the lifecycle engine,
// so every demo state is one the real flow can reach.
import type {
	DeptId,
	ExitInterviewData,
	OffboardingKPIs,
	PayInputs,
	Route,
	SeparationCase,
	SeparationType,
	StepKey,
	WorkValue
} from './offboardingTypes';
import {
	clearDepartment,
	completeStep,
	initiateCase,
	recordApproval,
	recordExitInterview,
	returnToHr,
	setClearanceAmount,
	setClearanceCheck,
	setClearanceResolution,
	setWorkItem,
	withdrawCase,
	activeSteps,
	confirmPayment,
	defaultPayee,
	type InitiateInput,
	type Result
} from './offboardingLifecycle';
import { STEP_ORDER, clearanceChecklist, routeFromJobstation, stepDef } from './offboardingSteps';
import { addWorkingDays, daysFromToday, parseDate } from './offboardingDates';

export type * from './offboardingTypes';

export const initialOffboardingKPIs: OffboardingKPIs = {
	activeSeparations: 18,
	pendingClearances: 7,
	readyForAudit: 4,
	totalDisbursedMonth: 1420500,
	disbursedCount: 12
};

// --- Seed helpers -----------------------------------------------------------------

function run(r: Result): SeparationCase {
	if (r.errors.length) throw new Error(`Seed failed: ${r.errors.join('; ')}`);
	return r.case;
}

const at = (day: string) => `${day}T10:30:00`;

const DEMO: Record<string, WorkValue> = {
	'notice.forwardedBy': 'Department Head',
	'notice.orderRef': 'MGT/ORD/2025/114',
	'notice.reportedBy': 'Plant Manager',
	'notice.unitDirectorSign': true,
	'notice.salesHeadSign': true,
	'acceptance.noticeRequired': 60,
	'acceptance.noticeServed': 60,
	'acceptance.noticeDecision': 'served',
	'handover.takenOverBy': 'Designated successor',
	'handover.items': 'Files, ledgers, ongoing tasks and system access',
	'billing.billNo': 'BILL-FS-0415',
	'iac.vettingRemarks': 'Vetted against payroll ledger and clearance form; no exceptions'
};

/** Fills every mandatory, still-empty work item of a step with demo values */
function fill(c: SeparationCase, key: StepKey, day: string): SeparationCase {
	for (const item of stepDef(key).workItems(c)) {
		if (!item.required || c.work[item.id] !== undefined) continue;
		if (item.kind === 'exit') {
			c = run(recordExitInterview(c, { medium: 'Face-to-face', date: day, conductedBy: 'HR Business Partner' }, { at: at(day) }));
			continue;
		}
		const value: WorkValue =
			item.id === 'acceptance.confirmedLwd' || item.id === 'notice.dateOfDeath'
				? c.lastWorkingDay
				: item.id === 'acceptance.clearanceForm'
					? c.route
					: (DEMO[item.id] ?? (item.kind === 'check' ? true : item.kind === 'date' ? day : 'Recorded'));
		c = run(setWorkItem(c, item.id, value));
	}
	return c;
}

function advance(c: SeparationCase, key: StepKey, day: string, signatory?: string): SeparationCase {
	return run(completeStep(fill(c, key, day), key, { at: at(day), signatory }));
}

function clearDept(c: SeparationCase, deptId: DeptId, day: string, amount = 0, method: 'deduct' | 'cash' = 'deduct'): SeparationCase {
	for (const chk of clearanceChecklist(deptId)) c = run(setClearanceCheck(c, deptId, chk.id, true));
	if (amount > 0) {
		c = run(setClearanceAmount(c, deptId, amount));
		c = run(setClearanceResolution(c, deptId, method === 'cash' ? { method, receiptRef: 'MR-89102' } : { method }));
	}
	return run(clearDepartment(c, deptId, { at: at(day) }));
}

function clearAll(c: SeparationCase, day: string): SeparationCase {
	for (const d of c.clearances.filter((x) => x.deptId !== 'finance')) c = clearDept(c, d.deptId, day);
	return clearDept(c, 'finance', day);
}

function approveAll(c: SeparationCase, day: string, upTo: 'headHr' | 'cfo' | 'gcpo' = 'gcpo'): SeparationCase {
	c = run(recordApproval(c, 'headHr', 'Kazi Md. G. Kibria', 'Acknowledged', { at: at(day) }));
	if (upTo === 'headHr') return c;
	c = run(recordApproval(c, 'cfo', 'Md. Sanowar Parvez', 'Clearance acknowledged', { at: at(day) }));
	if (upTo === 'cfo') return c;
	return run(recordApproval(c, 'gcpo', 'Sk. Shamim Uddin', 'Proceed with payment', { at: at(day) }));
}

function pay(c: SeparationCase, day: string): SeparationCase {
	const net = c.settlement.netPayable;
	return run(
		confirmPayment(
			c,
			{ mode: 'Cheque', payee: defaultPayee(c), reference: `CHQ-${c.enroll}-778`, amount: Math.abs(net) },
			{ at: at(day) }
		)
	);
}

function payFor(basic: number, opts: Partial<PayInputs> = {}): PayInputs {
	const gross = opts.grossSalary ?? Math.round(basic * 1.65);
	const payableDays = opts.payableDays ?? 22;
	const leaveDays = opts.earnedLeaveDays ?? 12;
	const years = opts.gratuityYears ?? 8;
	return {
		basicSalary: basic,
		grossSalary: gross,
		workingDaysInMonth: 30,
		payableDays,
		unpaidSalary: Math.round((gross / 30) * payableDays),
		earnedLeaveDays: leaveDays,
		leaveEncashment: Math.round((basic / 30) * leaveDays),
		gratuityYears: years,
		gratuityAmount: basic * years,
		wppfAmount: 0,
		bonus: 0,
		incentive: 0,
		tax: 0,
		...opts
	};
}

type EmpSeed = Omit<InitiateInput, 'route' | 'officeContact' | 'personalContact' | 'branchName'> &
	Partial<Pick<InitiateInput, 'route' | 'officeContact' | 'personalContact' | 'branchName'>>;

function start(e: EmpSeed, day: string): SeparationCase {
	return run(
		initiateCase(
			{
				officeContact: '01711000000',
				personalContact: '01811000000',
				branchName: 'Head Office',
				route: routeFromJobstation(e.jobstation),
				...e
			},
			{ at: at(day) }
		)
	);
}

// --- Seed cases (dates relative to today so SLA states stay meaningful) --------------

function buildSeeds(): SeparationCase[] {
	const d = daysFromToday;

	// 1. New intake: separation notice in progress
	const sabrina = start(
		{
			enroll: '1501', employeeCode: 'R512', name: 'Sabrina Akter', designation: 'Executive', department: 'Human Resources',
			unit: 'AFBL', jobstation: 'AFBL, Corporate Office', joiningDate: '05/03/2016', lastWorkingDay: d(30),
			bankAccountNo: '2050150100417', bankName: 'Dutch-Bangla Bank PLC', separationType: 'Resignation', managementGrade: false,
			pay: payFor(32000, { gratuityYears: 9 }), work: { 'acceptance.noticeRequired': 60 }
		},
		d(-1)
	);

	// 2. Corporate case in clearance with open dues and IT damage
	let ashik = start(
		{
			enroll: '1047', employeeCode: 'R370', name: 'Md. Ashikur Rahman', designation: 'Assistant Manager', department: 'Accounts And Finance',
			unit: 'AFBL', jobstation: 'AFBL, Corporate Office', joiningDate: '09/10/2009', lastWorkingDay: d(2),
			officeContact: '01716634376', personalContact: '01713020633', bankAccountNo: '2130201609717', bankName: 'Islami Bank Bangladesh Limited',
			separationType: 'Resignation', managementGrade: true,
			pay: payFor(38000, { grossSalary: 65000, gratuityYears: 15, wppfAmount: 34500, tax: 8500, earnedLeaveDays: 14 })
		},
		d(-32)
	);
	ashik = advance(ashik, 'notice', d(-31));
	ashik = advance(ashik, 'acceptance', d(-29));
	ashik = run(recordExitInterview(ashik, { medium: 'Face-to-face', date: d(-3), conductedBy: 'Kazi Md. G. Kibria' }, { at: at(d(-3)) }));
	ashik = run(setWorkItem(ashik, 'handover.takenOverBy', 'Md. Sheikh Sadi'));
	for (const dept of ['supervisor', 'admin', 'store', 'aefps'] as DeptId[]) ashik = clearDept(ashik, dept, d(-2));
	ashik = run(setClearanceAmount(ashik, 'canteen', 1450));
	ashik = run(setClearanceCheck(ashik, 'canteen', 'dues', true));
	ashik = run(setClearanceAmount(ashik, 'it', 2000));
	ashik = run(setClearanceCheck(ashik, 'it', 'accounts', true));
	ashik = run(setClearanceAmount(ashik, 'finance', 15000));

	// 3. Sales route: TSM with distributor dues and notice shortfall
	let tanvir = start(
		{
			enroll: '1502', employeeCode: 'R498', name: 'Tanvir Ahmed', designation: 'Territory Sales Manager (TSM)', department: 'Sales',
			unit: 'ADL', jobstation: 'ADL, Dhaka Depot', joiningDate: '14/08/2014', lastWorkingDay: d(-1),
			bankAccountNo: '1502007788112', bankName: 'BRAC Bank PLC', separationType: 'Resignation', managementGrade: true,
			pay: payFor(38000, { gratuityYears: 11, incentive: 12000, tax: 4200 })
		},
		d(-50)
	);
	tanvir = advance(tanvir, 'notice', d(-47));
	tanvir = run(setWorkItem(tanvir, 'acceptance.noticeServed', 45));
	tanvir = run(setWorkItem(tanvir, 'acceptance.noticeDecision', 'shortfall'));
	tanvir = advance(tanvir, 'acceptance', d(-45));
	tanvir = advance(tanvir, 'handover', d(-2));
	tanvir = clearDept(tanvir, 'supervisor', d(-3));
	tanvir = clearDept(tanvir, 'rsm_asm', d(-2));
	tanvir = run(setClearanceAmount(tanvir, 'distributor', 8500));

	// 4. Factory case returned by IAC to HR with a query
	let kharullah = start(
		{
			enroll: '1314', employeeCode: 'R251', name: 'A. N. M. Kharullah', designation: 'Manager', department: 'HR & Admin',
			unit: 'AFBL', jobstation: 'AFBL, Factory', joiningDate: '17/02/2008', lastWorkingDay: d(-12),
			officeContact: '01819839809', personalContact: '01777718009', bankAccountNo: '2130201229412', bankName: 'Islami Bank Bangladesh Limited',
			separationType: 'Resignation', managementGrade: true,
			pay: payFor(52000, { grossSalary: 88000, payableDays: 14, gratuityYears: 16, wppfAmount: 48000, tax: 16500, earnedLeaveDays: 22 })
		},
		d(-60)
	);
	kharullah = advance(kharullah, 'notice', d(-58));
	kharullah = advance(kharullah, 'acceptance', d(-56));
	kharullah = advance(kharullah, 'handover', d(-13));
	kharullah = clearAll(kharullah, d(-11));
	kharullah = advance(kharullah, 'clearance', d(-11));
	kharullah = advance(kharullah, 'topsheet', d(-7));
	kharullah = advance(kharullah, 'billing', d(-6));
	kharullah = run(
		returnToHr(kharullah, 'iac', 'Gratuity years do not match the joining date (17/02/2008); please recheck service length and resubmit.', { at: at(d(-2)) })
	);

	// 5. Awaiting GCPO payment instruction
	let anowar = start(
		{
			enroll: '1432', employeeCode: 'C041', name: 'Md. Anowar Hossain', designation: 'Deputy Manager', department: 'Civil',
			unit: 'AFBL', jobstation: 'AFBL, Corporate Office', joiningDate: '10/01/2011', lastWorkingDay: d(-14),
			officeContact: '01812192005', personalContact: '01812192005', bankAccountNo: '0018255616301', bankName: 'Standard Chartered Bank',
			branchName: 'Gulshan', separationType: 'Resignation', managementGrade: true,
			pay: payFor(42000, { grossSalary: 70000, payableDays: 18, gratuityYears: 13, wppfAmount: 36000, tax: 11000, earnedLeaveDays: 20 })
		},
		d(-70)
	);
	for (const [k, day] of [['notice', -68], ['acceptance', -66], ['handover', -15]] as [StepKey, number][]) anowar = advance(anowar, k, d(day));
	anowar = clearAll(anowar, d(-13));
	for (const [k, day] of [['clearance', -13], ['topsheet', -9], ['billing', -8], ['iac', -5]] as [StepKey, number][]) anowar = advance(anowar, k, d(day));
	anowar = approveAll(anowar, d(-3), 'cfo');

	// 6. Death case at payment: nominee is the payee, notice and exit interview skipped
	let kamal = start(
		{
			enroll: '1504', employeeCode: 'R431', name: 'Kamal Hossain', designation: 'Senior Manager', department: 'Supply Chain',
			unit: 'AFBLPPS', jobstation: 'AFBLPPS, Plant', joiningDate: '03/11/2010', lastWorkingDay: d(-20),
			bankAccountNo: '2130201504417', bankName: 'Islami Bank Bangladesh Limited', separationType: 'Death', managementGrade: true,
			pay: payFor(76000, { gratuityYears: 14, wppfAmount: 45600 }), work: { 'notice.nominee': 'Mst. Rokeya Begum (Spouse)' }
		},
		d(-19)
	);
	kamal = advance(kamal, 'notice', d(-18));
	kamal = advance(kamal, 'acceptance', d(-17));
	kamal = clearAll(kamal, d(-14));
	for (const [k, day] of [['clearance', -14], ['topsheet', -10], ['billing', -9], ['iac', -6]] as [StepKey, number][]) kamal = advance(kamal, k, d(day));
	kamal = approveAll(kamal, d(-4));
	kamal = advance(kamal, 'approvals', d(-4));

	// 7. Closed case (historic)
	let raihan = start(
		{
			enroll: '1023', employeeCode: 'R112', name: 'Md. Raihan Kabir', designation: 'Manager', department: 'Accounts And Finance',
			unit: 'AFBL', jobstation: 'AFBL, Corporate Office', joiningDate: '20/01/2007', lastWorkingDay: '2021-12-21',
			officeContact: '01942500620', personalContact: '01711000000', bankAccountNo: '2760200980203', bankName: 'Islami Bank Bangladesh Limited',
			branchName: 'Gulshan Circle-1', separationType: 'Resignation', managementGrade: true,
			pay: payFor(45000, { grossSalary: 75000, payableDays: 21, gratuityYears: 14, wppfAmount: 38000, tax: 12000, earnedLeaveDays: 18 })
		},
		'2021-11-14'
	);
	const hist = (n: number) => addWorkingDays('2021-11-15', n);
	for (const [k, n] of [['notice', 0], ['acceptance', 2], ['handover', 25]] as [StepKey, number][]) raihan = advance(raihan, k, hist(n));
	raihan = clearAll(raihan, hist(26));
	for (const [k, n] of [['clearance', 26], ['topsheet', 29], ['billing', 30], ['iac', 32]] as [StepKey, number][]) raihan = advance(raihan, k, hist(n));
	raihan = approveAll(raihan, hist(33));
	raihan = advance(raihan, 'approvals', hist(33));
	raihan = pay(raihan, hist(35));
	raihan = advance(raihan, 'closure', hist(37));

	// 8. Withdrawn during clearance
	let arun = start(
		{
			enroll: '1478', employeeCode: '14782251422', name: 'Arun Kumar Das', designation: 'Executive', department: 'Distribution',
			unit: 'AFBL', jobstation: 'AFBL, Factory', joiningDate: '20/02/2011', lastWorkingDay: d(10),
			officeContact: '01816201325', personalContact: '01816201325', bankAccountNo: '1781120003366', bankName: 'The City Bank Limited',
			separationType: 'Resignation', managementGrade: false, pay: payFor(32000, { gratuityYears: 14 })
		},
		d(-20)
	);
	arun = advance(arun, 'notice', d(-18));
	arun = advance(arun, 'acceptance', d(-16));
	arun = clearDept(arun, 'supervisor', d(-6));
	arun = run(withdrawCase(arun, 'Withdrawn', 'Employee retracted the resignation after a counter-offer from the unit head.', { at: at(d(-3)) }));

	return [sabrina, ashik, tanvir, kharullah, anowar, kamal, raihan, arun];
}

function sortKey(c: SeparationCase): number {
	if (c.status !== 'Active') return 100 + (c.status === 'Closed' ? 0 : 1);
	const first = activeSteps(c)[0];
	return first ? STEP_ORDER.indexOf(first) : 99;
}

export const mockSeparationRecords: SeparationCase[] = buildSeeds().sort((a, b) => sortKey(a) - sortKey(b));

// --- Exit interview ------------------------------------------------------------------

export interface ExitInterviewQuestion {
	id: string;
	question: string;
	type: 'rating' | 'choice' | 'text';
	options?: string[];
}

export const exitInterviewQuestions: ExitInterviewQuestion[] = [
	{
		id: 'primaryReason',
		question: 'What is your primary reason for leaving Akij Venture Group?',
		type: 'choice',
		options: [
			'Better Career Opportunity / Compensation',
			'Relocation / Personal Reasons',
			'Higher Education',
			'Health / Family Commitments',
			'Career Shift / New Industry'
		]
	},
	{
		id: 'cultureRating',
		question: 'How would you rate the organizational culture and team collaboration at AVG?',
		type: 'rating'
	},
	{
		id: 'supervisorSupport',
		question: 'How would you rate your direct supervisor/department head guidance and support?',
		type: 'rating'
	},
	{
		id: 'handoverComplete',
		question: 'Has complete handover of duties, projects, and files been conducted with your successor/supervisor?',
		type: 'choice',
		options: ['Yes, fully documented and signed', 'Partially handed over', 'Not yet started']
	},
	{
		id: 'feedback',
		question: 'What constructive suggestions do you have for AVG to improve the workplace experience?',
		type: 'text'
	}
];

export type { ExitInterviewData };

// --- Intake ----------------------------------------------------------------------------

export interface NewSeparationFormData {
	name: string;
	employeeCode: string;
	designation: string;
	department: string;
	unit: 'AFBL' | 'ADL' | 'AFBLPPS';
	jobstation: string;
	route: Route;
	managementGrade: boolean;
	joiningDate?: string;
	/** Requested last working day, or date of death */
	lastWorkingDay: string;
	separationType: SeparationType;
	noticePeriodDays?: number;
	nominee?: string;
	orderRef?: string;
	personalContact?: string;
	officeContact?: string;
	bankName?: string;
	bankAccountNo?: string;
	branchName?: string;
	basicSalary?: number;
	grossSalary?: number;
	earnedLeaveDays?: number;
	remarks?: string;
}

function serviceYears(joining?: string): number {
	const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(joining ?? '');
	const from = m ? new Date(+m[3], +m[2] - 1, +m[1]) : parseDate(joining);
	if (!from) return 3;
	return Math.max(0, Math.floor((Date.now() - from.getTime()) / (365.25 * 24 * 3600 * 1000)));
}

export function createNewSeparationRecord(data: NewSeparationFormData): Result {
	const basic = data.basicSalary || 35000;
	const work: Record<string, WorkValue> = {};
	if (data.separationType !== 'Death' && data.noticePeriodDays !== undefined) work['acceptance.noticeRequired'] = data.noticePeriodDays;
	if (data.nominee?.trim()) work['notice.nominee'] = data.nominee.trim();
	if (data.orderRef?.trim()) work['notice.orderRef'] = data.orderRef.trim();
	if (data.separationType === 'Death') work['notice.dateOfDeath'] = data.lastWorkingDay;

	return initiateCase({
		enroll: String(Date.now()).slice(-4),
		employeeCode: data.employeeCode,
		name: data.name,
		designation: data.designation,
		department: data.department,
		unit: data.unit || 'AFBL',
		jobstation: data.jobstation || `${data.unit || 'AFBL'}, Corporate Office`,
		joiningDate: data.joiningDate || '01/06/2021',
		lastWorkingDay: data.lastWorkingDay,
		officeContact: data.officeContact || '01700000000',
		personalContact: data.personalContact || '01800000000',
		bankAccountNo: data.bankAccountNo || '2050123456789',
		bankName: data.bankName || 'Dutch-Bangla Bank PLC',
		branchName: data.branchName || 'Principal Branch',
		separationType: data.separationType,
		route: data.route,
		managementGrade: data.managementGrade,
		pay: payFor(basic, {
			grossSalary: data.grossSalary || Math.round(basic * 1.6),
			earnedLeaveDays: data.earnedLeaveDays ?? 12,
			gratuityYears: serviceYears(data.joiningDate)
		}),
		work
	});
}
