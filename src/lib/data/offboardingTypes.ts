// Offboarding & final settlement domain types (SOP/AVG/HR/24/005/v1-595)

export type SeparationType =
	| 'Resignation'
	| 'Retirement'
	| 'Termination'
	| 'Dismissal'
	| 'Discharge'
	| 'Death';

export type Route = 'Corporate' | 'Factory' | 'Sales';

export type ClearanceStatus = 'Cleared' | 'Pending' | 'Action Required';

export type DeptId =
	| 'supervisor'
	| 'admin'
	| 'store'
	| 'canteen'
	| 'aefps'
	| 'it'
	| 'finance'
	| 'others'
	| 'rsm_asm'
	| 'distributor'
	| 'sales_admin';

export interface ClearanceResolution {
	method: 'deduct' | 'cash';
	receiptRef?: string;
}

export interface DepartmentClearance {
	deptId: DeptId;
	name: string;
	responsible: string;
	status: ClearanceStatus;
	slaDays: number;
	duesAmount?: number;
	damageValue?: number;
	remarks: string;
	checks: Record<string, boolean>;
	resolution?: ClearanceResolution;
	clearedAt?: string;
	clearedBy?: string;
}

export type StepKey =
	| 'notice'
	| 'acceptance'
	| 'handover'
	| 'clearance'
	| 'topsheet'
	| 'billing'
	| 'iac'
	| 'approvals'
	| 'payment'
	| 'closure';

export type StepStatus = 'upcoming' | 'in-progress' | 'completed' | 'skipped';

export interface StepState {
	status: StepStatus;
	startedAt?: string;
	completedAt?: string;
	/** Set on the top sheet when a later step sends the file back to HR */
	returnedBy?: StepKey;
	returnQuery?: string;
}

export type WorkValue = string | number | boolean;

export interface WorkItemDef {
	id: string;
	label: string;
	kind: 'check' | 'date' | 'text' | 'number' | 'select' | 'exit';
	required: boolean;
	clause?: string;
	options?: { value: string; label: string }[];
	hint?: string;
}

export type ApprovalRole = 'headHr' | 'cfo' | 'gcpo';

export interface ApprovalRecord {
	role: ApprovalRole;
	name: string;
	at: string;
	remarks?: string;
}

export interface PaymentRecord {
	mode: 'Cheque' | 'Online';
	payee: string;
	reference: string;
	amount: number;
	at: string;
	/** True when net payable was negative and the amount was recovered from the employee */
	recovery: boolean;
}

export interface TopSheetAdjustment {
	id: string;
	kind: 'earning' | 'deduction';
	label: string;
	amount: number;
	remark: string;
}

export interface ActivityEntry {
	id: string;
	at: string;
	step: StepKey | 'case';
	action: string;
	performedBy: string;
	onBehalfOf: string;
	remarks?: string;
}

/** Salary and accrual inputs the HR top sheet is computed from */
export interface PayInputs {
	basicSalary: number;
	grossSalary: number;
	workingDaysInMonth: number;
	payableDays: number;
	unpaidSalary: number;
	earnedLeaveDays: number;
	leaveEncashment: number;
	gratuityYears: number;
	gratuityAmount: number;
	wppfAmount: number;
	bonus: number;
	incentive: number;
	tax: number;
}

export interface SettlementBreakdown extends PayInputs {
	noticePayInLieu: number;
	adjustmentsEarning: number;
	totalEarnings: number;
	deductionNoticeShortage: number;
	deductionCanteen: number;
	deductionAefps: number;
	deductionItDamage: number;
	deductionLoanAdvance: number;
	deductionOther: number;
	deductionTax: number;
	adjustmentsDeduction: number;
	totalDeductions: number;
	netPayable: number;
	/** Net payable is negative: the employee owes the company */
	recoverable: boolean;
}

export type CaseStatus = 'Active' | 'Withdrawn' | 'Cancelled' | 'Closed';

export type OverallStatus =
	| 'In Clearance'
	| 'In Settlement'
	| 'In Audit'
	| 'In Approval'
	| 'Payment'
	| 'Closure'
	| 'Closed'
	| 'Withdrawn'
	| 'Cancelled';

export interface SeparationCase {
	enroll: string;
	employeeCode: string;
	name: string;
	designation: string;
	department: string;
	unit: 'AFBL' | 'ADL' | 'AFBLPPS';
	jobstation: string;
	joiningDate: string;
	/** ISO date; confirmed by HR in Step 2 */
	lastWorkingDay: string;
	officeContact: string;
	personalContact: string;
	bankAccountNo: string;
	bankName: string;
	branchName: string;
	separationType: SeparationType;
	route: Route;
	/** Management, or Sales at TSM grade and above: handover-takeover form required */
	managementGrade: boolean;
	initiatedAt: string;
	status: CaseStatus;
	statusReason?: string;
	steps: Record<StepKey, StepState>;
	work: Record<string, WorkValue>;
	clearances: DepartmentClearance[];
	exitInterviewSubmitted: boolean;
	pay: PayInputs;
	adjustments: TopSheetAdjustment[];
	approvals: ApprovalRecord[];
	payment?: PaymentRecord;
	activity: ActivityEntry[];
	// Derived by the lifecycle engine after every change; never edited directly
	settlement: SettlementBreakdown;
	overallStatus: OverallStatus;
	currentStage: string;
}

/** Legacy name kept for existing components */
export type SeparationRecord = SeparationCase;

export interface OffboardingKPIs {
	activeSeparations: number;
	pendingClearances: number;
	readyForAudit: number;
	totalDisbursedMonth: number;
	disbursedCount: number;
}

/** Context every Super Admin action carries */
export interface ActionCtx {
	at?: string;
	/** Optional department signatory name the Super Admin records */
	signatory?: string;
}

export interface ExitInterviewData {
	medium: 'Face-to-face' | 'Online' | 'Phone';
	date: string;
	conductedBy: string;
}
