// TNA cycles and MDPs (ld-tna-cycle-mdp; LMS_TNA_Workflow_Plan §3, §5, §7).
import type { Competency, CourseSource, TrainerRef } from '../training/types';

/** The four catalogue categories plus free-text Additional lines */
export type TnaCategory = Competency | 'Additional';
export const TNA_CATEGORIES: TnaCategory[] = ['Soft Skills', 'IT Skills', 'Physio', 'Functional', 'Additional'];

export interface CategoryRule {
	min: number;
	max: number;
}

/** One Type of the catalogue as it was when the cycle was published */
export interface Offering {
	/** `${cycleId}:${typeId}` */
	id: string;
	typeId: string;
	courseId: string;
	title: string;
	category: Competency;
	path: { categoryId: string; categoryName: string; subId: string; subName: string };
	/** Level ids it is open to; never empty */
	levels: string[];
	/** Functional only: cluster ids it is open to; empty means any cluster */
	clusters: string[];
	defaultType: CourseSource;
}

export interface Cycle {
	id: string;
	/** Appraisal period, e.g. 2026-2027 */
	period: string;
	/** ISO dates, inclusive: the MDP window */
	opens: string;
	closes: string;
	/** When the cycle's trainings run and its budget applies (ld-tna-period-budget); set at setup, Draft only */
	training: { from: string; to: string };
	/** Closed: HR consolidation is done (ld-tna-mdp-admin); employees and supervisors only view */
	status: 'draft' | 'published' | 'closed';
	rules: Record<TnaCategory, CategoryRule>;
	/** Empty means everyone */
	businesses: string[];
	levels: string[];
	/** Filled at publish */
	offerings: Offering[];
	publishedAt?: string;
	closedAt?: string;
	/** Smallest in-person batch (ld-tna-batches); 10 when not set */
	minBatch?: number;
	/** Cycle events for the audit log: published, closed (ld-tna-roles-scope) */
	log?: { at: string; by: string; action: string }[];
	/** Supervisor deadline in working days (ld-tna-admin-notices); 3 and 5 when not set */
	sla?: { reminder: number; escalation: number };
	/** Training budget (ld-tna-calendar-budget); none means nothing is checked. It covers trainings and e-learning courses */
	budget?: Budget;
	/** What each e-learning course asked for in the MDPs costs, by course key `el:<id>` or `el-new:<title>` (ld-tna-period-budget) */
	coursePlans?: Record<string, { expenses: ExpenseLine[] }>;
}

/** Where a batch's money goes (ld-tna-period-budget); the same list for expenses, budgets and reports */
export const EXPENSE_HEADS = ['Course fee', 'Trainer fee', 'Venue', 'Materials', 'Food & refreshments', 'Travel & stay', 'Certificates & printing', 'Other'] as const;
export type ExpenseHead = (typeof EXPENSE_HEADS)[number];

/** One expense of a batch: planned (a fixed amount, or per person) and, after delivery, what was really spent */
export interface ExpenseLine {
	id: string;
	head: ExpenseHead;
	basis: 'fixed' | 'person';
	/** The total when fixed, the amount per person otherwise; 0 for an unplanned line */
	planned: number;
	note: string;
	actual?: number;
	/** Bill or reference */
	actualNote?: string;
}

/** An amount, optionally split by expense head (the parts never above the amount) */
export interface Allocation {
	amount: number;
	heads?: Partial<Record<ExpenseHead, number>>;
}

/** The cycle's training budget: a total and optional allocations; only the category split must stay within the total */
export interface Budget {
	total: number;
	heads?: Partial<Record<ExpenseHead, number>>;
	byCategory: Partial<Record<TnaCategory, Allocation>>;
	/** By month the batch starts, 'YYYY-MM' */
	byMonth?: Record<string, Allocation>;
	/** By course key */
	byCourse?: Record<string, Allocation>;
	byBatch?: Record<string, Allocation>;
}

/** A planned run of one course for part of a closed cycle's approved demand (ld-tna-batches; doc §6) */
export interface Batch {
	id: string;
	cycleId: string;
	/** A course id, or `new:<title>` for an Additional line kept as a new course */
	courseKey: string;
	title: string;
	/** Empty lists mean everyone approved for the course */
	audience: { levels: string[]; clusters: string[]; locations: string[]; businesses: string[] };
	startDate: string;
	endDate: string;
	delivery: 'in-person' | 'online';
	capacity: number;
	/** Its cost (ld-tna-period-budget); replaces the single cost per head */
	expenses: ExpenseLine[];
	/** `${mdpId}/${lineId}` of the lines placed, in order */
	placed: string[];
	waitlist: string[];
	trainingId?: string;
	/** Who teaches it and, in person, where (ld-tna-admin-notices; doc §6 T5); carried into its training */
	trainer?: TrainerRef;
	venue?: string;
}

export const MIN_BATCH = 10;

export interface MdpLine {
	id: string;
	category: TnaCategory;
	/** Catalogue line */
	offeringId?: string;
	/** Additional line */
	title?: string;
	type?: CourseSource;
	justification?: string;
	/** Supervisor: added, replaced or nominated by the supervisor */
	source: LineSource;
	status: LineStatus;
	/** Why it was rejected, deferred or declined, or "Replaced by …" */
	reason?: string;
	/** HR kept an Additional line as a new course */
	newCourse?: true;
	/** A No-show line HR put back in the pool; only once (ld-tna-delivery) */
	rebatched?: true;
	/** When its person completed the batch's training */
	completedAt?: string;
	/** The supervisor's effectiveness review, from 30 days after completion */
	review?: LineReview;
}

/** An e-learning course the employee asks for (the MDP's Course column): a published course under a skill, or an Additional one by title.
 *  Courses go with the MDP: approved when HR approves it, which enrolls the employee in each catalogue course */
export interface MdpCourse {
	id: string;
	category: TnaCategory;
	/** Catalogue course: the e-learning course's id */
	trainingId?: string;
	/** Additional course */
	title?: string;
	justification?: string;
}

/** Courses are optional: up to this many per skill, and per Additional */
export const COURSE_MAX = 2;

export interface LineReview {
	applied: 'Yes' | 'Partly' | 'No';
	rating: number;
	comment: string;
	by: string;
	at: string;
}

export type LineSource = 'Self' | 'Supervisor' | 'HR';
export type LineStatus = 'Proposed' | 'Supervisor Approved' | 'Rejected' | 'HR Approved' | 'Deferred' | 'Scheduled' | 'Enrolled' | 'Completed' | 'No-show';
export type ActorRole = 'Employee' | 'Supervisor' | 'HOD' | 'HR';

export interface LogEntry {
	at: string;
	/** Employee id, or the admin's label */
	by: string;
	role: ActorRole;
	action: string;
	lineId?: string;
	comment?: string;
}

/** What the MDP records about the employee when submitted; later master changes don't touch it */
export interface MdpSnapshot {
	/** Recorded at submit (ld-tna-mdp-record); older records read the live master */
	name?: string;
	dob?: string;
	joiningDate?: string;
	currentPosition?: string;
	jobStartedOn?: string;
	supervisorEmail?: string;
	supervisorMobile?: string;
	designation: string;
	levelId: string;
	levelName: string;
	department: string;
	clusterId: string | null;
	clusterName: string;
	business: string;
	location: string;
	email: string;
	mobile: string;
	qualification: string;
	supervisorId: string;
	manualSupervisor: boolean;
}

export interface MdpContact {
	email: string;
	mobile: string;
	qualification: string;
}

export interface Mdp {
	id: string;
	cycleId: string;
	employeeId: string;
	status: MdpStatus;
	lines: MdpLine[];
	/** Older MDPs have none */
	courses?: MdpCourse[];
	contact: MdpContact;
	/** Entered by hand when the master has no valid supervisor */
	manualSupervisorId?: string;
	snapshot?: MdpSnapshot;
	/** When the employee last opened it: decision notices count what happened after (ld-tna-admin-notices) */
	seenAt?: string;
	/** The signed-in person's digital acknowledgment on submit (doc V8; ld-tna-mdp-record) */
	acknowledged?: { by: string; at: string };
	submittedAt?: string;
	submittedBy?: string;
	/** The comment of the last Return or Unlock */
	returnComment?: string;
	/** The supervisor who nominated it */
	nominatedBy?: string;
	/** HR started it on the employee's behalf (ld-tna-mdp-admin) */
	addedByHr?: true;
	/** Created by HR direct assignment of a mandatory course (ld-tna-batches) */
	assignedByHr?: true;
	sentAt?: string;
	approvedAt?: string;
	updatedAt: string;
	log: LogEntry[];
}

export type MdpStatus = 'draft' | 'pending-supervisor' | 'returned' | 'pending-hr' | 'approved';

export const MDP_STATUS_LABEL: Record<MdpStatus, string> = { draft: 'Draft', 'pending-supervisor': 'Pending Supervisor', returned: 'Returned', 'pending-hr': 'Pending HR', approved: 'Approved' };
