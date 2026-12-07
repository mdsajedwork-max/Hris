// Domain types for the employee self-exit module (FRD NC/FRD/HR/OFB/001). Pure types: no logic, no Svelte.
import type { FileMeta } from '$lib/components/ui/FileInput.svelte';
import type { ListRow } from '$lib/components/ui/ListInput.svelte';

export type { FileMeta };

// --- Employee ---------------------------------------------------------------------------------

export type Route = 'Corporate' | 'Factory' | 'Sales';

export type JobType =
	| 'Permanent'
	| 'Probationary'
	| 'Contractual'
	| 'Apprentice'
	| 'TemporaryCasual'
	| 'TemporaryRegular';

export interface BankDetails {
	bankName: string;
	branch: string;
	accountNo: string;
}

/** Amounts HR already holds for the employee; used by the settlement estimate */
export interface Accruals {
	providentFund: number;
	wppf: number;
	bonus: number;
	incentive: number;
	allowance: number;
	otherBenefit: number;
	/** Monthly mobile allowance */
	mobile: number;
}

export interface EmployeeProfile {
	enroll: string;
	employeeCode: string;
	fullName: string;
	designation: string;
	department: string;
	unit: string;
	jobStation: string;
	mobile: string;
	email: string;
	jobType: JobType;
	joiningDate: string;
	manager: string;
	grossSalary: number;
	/** Management and TSM and above: the handover-takeover form is required */
	managementGrade: boolean;
	/** Director-nomination withdrawal must be cleared (FRD O-5) */
	nominatedDirector: boolean;
	bank: BankDetails;
	accruals: Accruals;
	/** Amounts departments would state if they clear with dues (mock data for the simulator) */
	mockDues: Partial<Record<string, number>>;
}

// --- Stages -----------------------------------------------------------------------------------

export type StageKey = 'application' | 'routing' | 'acceptance' | 'exitTasks' | 'settlement' | 'approval' | 'payment';
export type StageState = 'waiting' | 'current' | 'done' | 'returned';

/** FRD step numbers (1 to 12) a stage covers */
export type FrdStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

// --- Notice -----------------------------------------------------------------------------------

export type NoticeDecision = 'served' | 'shortfall' | 'waived';

export interface NoticeStatus {
	/** False when no rule exists for the job type (HR confirms the notice period) */
	hasRule: boolean;
	required: number;
	served: number;
	shortfall: number;
	/** The rule value is a placeholder pending HR / Legal confirmation (FRD O-1) */
	pending: boolean;
}

// --- Clearance --------------------------------------------------------------------------------

export type ClearanceStatus = 'waiting' | 'progress' | 'cleared' | 'dues' | 'rejected';

/** Tiny status glyph shown instead of a pill: hollow, half, check, warning, cross */
export type MarkStatus = 'pending' | 'estimate' | 'confirmed' | 'dues' | 'rejected';

export type DeductionHead = 'advance' | 'loan' | 'canteen' | 'aefps' | 'assetDamage' | 'noticeShortfall' | 'tax' | 'other';
export type PayableHead =
	| 'salary'
	| 'tada'
	| 'providentFund'
	| 'gratuity'
	| 'mobile'
	| 'bonus'
	| 'incentive'
	| 'wppf'
	| 'allowance'
	| 'otherBenefit';

/** One line of a clearance checklist (clearance-checklist-templates): copied from the admin's template when HR accepts,
 *  then ticked, added or removed by the department for this employee */
export interface ChecklistItem {
	id: string;
	label: string;
	done: boolean;
	/** Damage value (৳); counts toward the clearance's dues head */
	damageValue?: number;
	/** Set when the department added the item for this employee (not from the template) */
	addedBy?: string;
}

/** A due head Accounts states on its clearance (FR-SET-09) */
export type FinanceHead = 'salary' | 'advance' | 'loan' | 'tada' | 'others';

export interface FinanceLine {
	head: FinanceHead;
	amount: number;
	/** payable: owed to the employee; due: owed by the employee */
	direction: 'payable' | 'due';
	comment: string;
}

export interface ClearanceTask {
	/** Catalog id (supervisor, admin, canteen, ...) */
	id: string;
	label: string;
	owner: string;
	status: ClearanceStatus;
	duesAmount?: number;
	duesHead?: DeductionHead;
	/** Mandatory comment unless cleared (FR-CLR-04) */
	comment?: string;
	receivedAt?: string;
	releasedAt?: string;
	/** The checklist for this employee (from the template, then adjusted by the department) */
	items?: ChecklistItem[];
	/** Sales officers attach the distributor's letterhead clearance */
	letter?: FileMeta;
	/** Distributor letter check by RSM/ASM (FR-CLR-08) */
	verification?: { state: 'verified' | 'rejected'; by: string; at: string; reason?: string };
	/** IT: gadget damage value, flows into the asset damage deduction */
	damageValue?: number;
	/** Accounts: the dues and payables it states */
	lines?: FinanceLine[];
}

export interface ExitInterview {
	status: 'pending' | 'scheduled' | 'done';
	date?: string;
	mode?: 'face-to-face' | 'online' | 'phone';
	interviewer?: string;
	/** The route whose template the questions came from (FRD 9.4, 9.5); answers are visible to HR only */
	template?: Route;
	/** Copied from the admin's template when the resignation is submitted, so later edits never change it */
	questions?: InterviewQuestion[];
	/** The employee's answers by question id */
	answers?: Record<string, string>;
	answeredAt?: string;
	notes?: string;
}

/** One exit interview question in a template (Exit Settings › Exit interview) */
export interface InterviewQuestion {
	id: string;
	text: string;
	/** rating: 1 to 5; choice: one of options; text: written answer */
	kind: 'rating' | 'choice' | 'text';
	options?: string[];
	required?: boolean;
}

// --- Handover ---------------------------------------------------------------------------------

export type HandoverValue = string | ListRow[] | FileMeta | null;

export interface HandoverState {
	/** Field values keyed by field id (see handover.ts) */
	draft: Record<string, HandoverValue>;
	signedName: string;
	consent: boolean;
	submittedAt?: string;
	successorAck?: { name: string; at: string };
	/** Supervisor's e-signature on the handover (FRD step 5) */
	supervisorAck?: { name: string; at: string };
}

// --- Settlement -------------------------------------------------------------------------------

export interface EstimateLine {
	id: string;
	label: string;
	amount: number;
	hint?: string;
	/** Line added by HR: needs a reason and an attachment (FR-SET-03) */
	manual?: boolean;
	attachment?: string;
	/** Head is not applicable (e.g. not eligible); shown with the reason, never added */
	notApplicable?: string;
	pending?: boolean;
}

export interface Estimate {
	payable: EstimateLine[];
	deductions: EstimateLine[];
	totalPayable: number;
	totalDeductions: number;
	/** Rounded to a whole Taka (CR-06) */
	net: number;
	recoverable: boolean;
	service: { years: number; months: number; days: number };
	daysPayable: number;
	daysInMonth: number;
}

export interface TopSheetVersion {
	version: number;
	/** Frozen at publication; never recomputed from today's date (FR-SET-07) */
	calculatedOn: string;
	reference: string;
	reason: string;
	estimate: Estimate;
}

export type ApprovalState = 'waiting' | 'current' | 'done' | 'held' | 'skipped';

export interface ApprovalStep {
	id: string;
	label: string;
	owner: string;
	state: ApprovalState;
	/** Why an approver returned the file to HR */
	holdReason?: string;
	/** Who returned or rejected it */
	heldBy?: string;
	/** The file was rejected (not just returned): HR must publish a new Top Sheet version */
	rejected?: boolean;
	/** Each signer so far; a step with several lanes completes when all have signed */
	signatures?: { role: string; by: string; at: string; /** Set when an alternate signed for an absent role */ forRole?: string }[];
	doneAt?: string;
}

export type PaymentType = 'Online' | 'Cheque';

export interface PaymentRecord {
	type: PaymentType;
	reference: string;
	paidOn: string;
	amount: number;
}

// --- Request ----------------------------------------------------------------------------------

export interface Fix {
	id: string;
	stage: number;
	by: string;
	note: string;
	/** Form step indexes the employee may edit */
	steps: number[];
	at: string;
	resolved: boolean;
}

export interface RequestComment {
	id: string;
	stage: number;
	by: string;
	text: string;
	at: string;
	mine: boolean;
	read: boolean;
}

export interface RequestEvent {
	id: string;
	kind: 'step' | 'comment' | 'fix' | 'reply' | 'clearance' | 'settlement';
	text: string;
	by: string;
	at: string;
	unread: boolean;
}

export interface Withdrawal {
	state: 'pending' | 'rejected';
	reason: string;
	at: string;
}

export interface Acceptance {
	at: string;
	lastDay: string;
	decision: NoticeDecision;
	noticeRequired: number;
	noticeServed: number;
}

export type ExitType = 'Resignation' | 'Retirement' | 'Dismissal' | 'Discharge' | 'Termination' | 'Death';

export interface ExitRequest {
	/** Case owner: ME for the signed-in employee, otherwise a seeded or HR-started case id */
	ownerId: string;
	exitType: ExitType;
	/** Set when HR submitted the resignation on the employee's behalf */
	createdBy?: 'HR';
	/** Supervisor (or Sales Admin hand-off) has forwarded the resignation (FRD step 2) */
	routing?: { at: string; by: string; note?: string; signatures?: { unitDirector?: { by: string; at: string }; salesHead?: { by: string; at: string } } };
	/** Set for death cases reported by a supervisor or HR */
	death?: { date: string; reporter: string; nominee: string; documents?: FileMeta[] };
	/** HR-initiated dismissal, discharge, termination or retirement: the management order */
	order?: { reference: string; date: string };
	/** HR put the resignation on hold, or rejected it (a rejected case is closed as withdrawn) */
	hold?: { reason: string; at: string };
	rejection?: { reason: string; at: string };
	/** HR cross-checks employment information and documents before the Top Sheet (FR-CLR-10) */
	crossCheck?: Record<string, boolean>;
	/** Closing checklist (FRD step 12) */
	closing?: Record<string, boolean>;
	certificateIssued?: boolean;
	/** Head of HR and GCPO decision on a negative net (FRD 4.2) */
	recovery?: { decision: 'writeOff' | 'followUp'; at: string };
	/** Bumped when the saved shape changes; older data is discarded on load */
	dataVersion: number;
	reference: string;
	/** Snapshot of the profile at submission */
	profile: EmployeeProfile;
	route: Route;
	submittedAt: string;
	/** Requested last working day; replaced by the approved one on acceptance */
	lastDay: string;
	reason: string;
	letter: FileMeta;
	stage: number;
	stageEnteredAt: string;
	returned: boolean;
	closed: boolean;
	withdrawn: boolean;
	correction?: { note: string; at: string };
	withdrawal?: Withdrawal;
	accepted?: Acceptance;
	exitInterview: ExitInterview;
	handover: HandoverState;
	clearances: ClearanceTask[];
	/** Head of HR approved settling before every clearance was released */
	gateException?: { reason: string; at: string };
	topSheets: TopSheetVersion[];
	approvals: ApprovalStep[];
	/** Date the current approval round restarted after a return (FR-APR-02) */
	slaRestartedAt?: string;
	paymentType: PaymentType;
	payment?: PaymentRecord;
	closedAt?: string;
	certificateRequested: boolean;
	/** TA/DA and reimbursement claims the employee adds; feed the TA/DA head */
	claims: ListRow[];
	fixes: Fix[];
	comments: RequestComment[];
	events: RequestEvent[];
	/** Snapshot of the submitted form, used when the employee edits after a fix request */
	form: Record<string, unknown>;
}
