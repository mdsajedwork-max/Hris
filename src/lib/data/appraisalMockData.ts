// Appraisal module mock domain (front-end only, no persistence)

export type StageId =
	| 'setup'
	| 'topic-review'
	| 'self-rating'
	| 'supervisor-rating'
	| 'calculation'
	| 'result-published'
	| 'dispute-window'
	| 'closed';

export const STAGE_ORDER: StageId[] = [
	'setup',
	'topic-review',
	'self-rating',
	'supervisor-rating',
	'calculation',
	'result-published',
	'dispute-window',
	'closed'
];

export interface CycleStage {
	id: StageId;
	name: string;
	owner: string;
	start: string;
	end: string;
}

export interface GradeBand {
	min: number;
	max: number;
	grade: string;
	label: string;
}

/** Percentages, total 100 */
export interface ScoreWeights {
	self: number;
	supervisor: number;
	corp: number;
}

export interface AppraisalCycle {
	id: string;
	name: string;
	period: string;
	stage: StageId;
	stages: CycleStage[];
	weights: ScoreWeights;
	gradeScale: GradeBand[];
}

export interface Employee {
	id: string;
	name: string;
	code: string;
	designation: string;
	department: string;
	supervisorId?: string;
	roles: 'hr'[];
}

export interface Topic {
	id: string;
	title: string;
	description: string;
	/** Weight within the template, percentages total 100 */
	weight: number;
}

export type TopicDecision = 'pending' | 'ok' | 'change';

export interface TopicChangeRequest {
	topicId: string;
	reason: string;
	suggestion?: string;
	status: 'pending' | 'approved' | 'rejected';
	note?: string;
}

export interface TopicReview {
	decisions: Record<string, TopicDecision>;
	requests: TopicChangeRequest[];
	/** pending = not responded, submitted = change requests sent to HR, confirmed = topics final */
	status: 'pending' | 'submitted' | 'confirmed';
}

export interface RatingSet {
	ratings: Record<string, number>;
	comments: Record<string, string>;
	submitted: boolean;
	submittedAt?: string;
}

export interface SupervisorRatingSet extends RatingSet {
	remark: string;
}

export interface Dispute {
	topicIds: string[];
	reason: string;
	status: 'open' | 'resolved';
	raisedAt: string;
	resolution?: string;
	/** Supervisor's per-topic response, set when resolved */
	decisions?: DisputeDecision[];
	/** Final score in points before the supervisor's changes */
	previousFinal?: number;
	resolvedAt?: string;
}

export interface DisputeDecision {
	topicId: string;
	action: 'update' | 'keep';
	previousRating?: number;
	newRating?: number;
	note: string;
}

export interface EmployeeAppraisal {
	employeeId: string;
	topics: Topic[];
	/** Template the topics came from; undefined until HR assigns one */
	templateId?: string;
	/** Topics were adjusted for this employee; template edits no longer overwrite them */
	customised: boolean;
	topicReview: TopicReview;
	self: RatingSet;
	supervisor: SupervisorRatingSet;
	/** Corp score as a whole percentage (0-100), entered by HR */
	corpPercent?: number;
	resultStatus: 'pending' | 'accepted' | 'disputed';
	dispute?: Dispute;
}

export interface TopicTemplate {
	id: string;
	name: string;
	topics: Topic[];
}

export interface PastCycleResult {
	cycleName: string;
	period: string;
	finalScore: number;
	grade: string;
}

/** Topic ratings are whole percentages (0-100); these are the quick-pick presets */
export const RATING_PRESETS: { value: number; label: string }[] = [
	{ value: 20, label: 'Poor' },
	{ value: 40, label: 'Fair' },
	{ value: 60, label: 'Good' },
	{ value: 80, label: 'Very Good' },
	{ value: 100, label: 'Excellent' }
];

/** Ratings at or below / at or above these values need a comment */
export const COMMENT_REQUIRED_AT_OR_BELOW = 40;
export const COMMENT_REQUIRED_AT_OR_ABOVE = 90;

export function presetLabel(pct: number | undefined): string | undefined {
	return RATING_PRESETS.find((p) => p.value === pct)?.label;
}

export const DEFAULT_WEIGHTS: ScoreWeights = { self: 20, supervisor: 50, corp: 30 };

export const DEFAULT_GRADE_SCALE: GradeBand[] = [
	{ min: 4.5, max: 5, grade: 'A+', label: 'Outstanding' },
	{ min: 4, max: 4.49, grade: 'A', label: 'Excellent' },
	{ min: 3.5, max: 3.99, grade: 'B+', label: 'Very Good' },
	{ min: 3, max: 3.49, grade: 'B', label: 'Good' },
	{ min: 2, max: 2.99, grade: 'C', label: 'Needs Improvement' },
	{ min: 0, max: 1.99, grade: 'D', label: 'Unsatisfactory' }
];

export const mockCycle: AppraisalCycle = {
	id: 'APR-2026',
	name: 'Appraisal 2026',
	period: 'Jan – Dec 2026',
	stage: 'setup',
	weights: DEFAULT_WEIGHTS,
	gradeScale: DEFAULT_GRADE_SCALE,
	stages: [
		{ id: 'setup', name: 'Setup', owner: 'HR Admin', start: '01-Nov-2026', end: '05-Nov-2026' },
		{ id: 'topic-review', name: 'Topic Review', owner: 'Employee → HR', start: '06-Nov-2026', end: '15-Nov-2026' },
		{ id: 'self-rating', name: 'Self-Rating', owner: 'Employee', start: '16-Nov-2026', end: '15-Dec-2026' },
		{ id: 'supervisor-rating', name: 'Supervisor Rating', owner: 'Supervisor', start: '16-Dec-2026', end: '31-Dec-2026' },
		{ id: 'calculation', name: 'Calculation', owner: 'System + HR', start: '01-Jan-2027', end: '10-Jan-2027' },
		{ id: 'result-published', name: 'Result Published', owner: 'HR Admin', start: '11-Jan-2027', end: '14-Jan-2027' },
		{ id: 'dispute-window', name: 'Dispute Window', owner: 'Employee → Supervisor', start: '15-Jan-2027', end: '21-Jan-2027' },
		{ id: 'closed', name: 'Closed', owner: 'System', start: '22-Jan-2027', end: '22-Jan-2027' }
	]
};

export const mockEmployees: Employee[] = [
	{ id: 'E100', name: 'Tanvir Ahmed', code: 'R412', designation: 'Manager, HR Operations', department: 'Human Resources', supervisorId: 'E050', roles: ['hr'] },
	{ id: 'E050', name: 'Farhana Kabir', code: 'R105', designation: 'Head of HR', department: 'Human Resources', roles: ['hr'] },
	{ id: 'E201', name: 'Nusrat Jahan', code: 'R530', designation: 'Executive, Recruitment', department: 'Human Resources', supervisorId: 'E100', roles: [] },
	{ id: 'E202', name: 'Rakib Hasan', code: 'R547', designation: 'Senior Executive, Payroll', department: 'Human Resources', supervisorId: 'E100', roles: [] },
	{ id: 'E203', name: 'Sadia Islam', code: 'R561', designation: 'Executive, Employee Relations', department: 'Human Resources', supervisorId: 'E100', roles: [] }
];

export const CURRENT_USER_ID = 'E100';

const hrTopics: Topic[] = [
	{ id: 'T1', title: 'Process Delivery', description: 'Timely and accurate delivery of assigned HR operations (onboarding, separations, records).', weight: 25 },
	{ id: 'T2', title: 'Policy Compliance', description: 'Adherence to HR policies, SOPs and statutory requirements with no audit findings.', weight: 20 },
	{ id: 'T3', title: 'Stakeholder Service', description: 'Responsiveness and quality of support to employees and department heads.', weight: 15 },
	{ id: 'T4', title: 'Team Development', description: 'Coaching, delegation and capability building within the team.', weight: 15 },
	{ id: 'T5', title: 'Process Improvement', description: 'Ideas implemented that reduce turnaround time or manual effort.', weight: 15 },
	{ id: 'T6', title: 'Learning & Growth', description: 'Completion of planned trainings and application of new skills.', weight: 10 }
];

const execTopics: Topic[] = [
	{ id: 'T1', title: 'Task Accuracy', description: 'Error-free completion of assigned transactions and records.', weight: 30 },
	{ id: 'T2', title: 'Turnaround Time', description: 'Requests closed within the agreed service level.', weight: 25 },
	{ id: 'T3', title: 'Policy Compliance', description: 'Adherence to HR policies and SOPs.', weight: 20 },
	{ id: 'T4', title: 'Collaboration', description: 'Teamwork and communication with colleagues and stakeholders.', weight: 15 },
	{ id: 'T5', title: 'Learning & Growth', description: 'Completion of planned trainings.', weight: 10 }
];

export const mockTemplates: TopicTemplate[] = [
	{ id: 'tpl-exec', name: 'Executive', topics: execTopics },
	{ id: 'tpl-hr-manager', name: 'HR Manager', topics: hrTopics }
];

export function emptyReview(topics: Topic[]): TopicReview {
	return {
		decisions: Object.fromEntries(topics.map((t) => [t.id, 'pending' as TopicDecision])),
		requests: [],
		status: 'pending'
	};
}

function emptyRatings(): RatingSet {
	return { ratings: {}, comments: {}, submitted: false };
}

export const mockAppraisals: Record<string, EmployeeAppraisal> = {
	E100: {
		employeeId: 'E100',
		topics: [],
		customised: false,
		topicReview: emptyReview([]),
		self: emptyRatings(),
		supervisor: {
			ratings: { T1: 80, T2: 100, T3: 80, T4: 80, T5: 60, T6: 80 },
			comments: {
				T2: 'Zero audit findings across both internal reviews.',
				T5: 'Good ideas raised; implementation should be tracked more closely.'
			},
			remark: 'Reliable and well organised. Focus next year on driving improvement projects to completion.',
			submitted: true,
			submittedAt: '28-Dec-2026'
		},
		corpPercent: 84,
		resultStatus: 'pending'
	},
	E201: {
		employeeId: 'E201',
		topics: [],
		customised: false,
		topicReview: emptyReview([]),
		self: { ratings: { T1: 80, T2: 80, T3: 100, T4: 80, T5: 60 }, comments: { T3: 'Completed all compliance checklists on time.' }, submitted: true, submittedAt: '02-Dec-2026' },
		supervisor: { ratings: {}, comments: {}, remark: '', submitted: false },
		corpPercent: 84,
		resultStatus: 'pending'
	},
	E202: {
		employeeId: 'E202',
		topics: [],
		customised: false,
		topicReview: emptyReview([]),
		self: { ratings: { T1: 60 }, comments: {}, submitted: false },
		supervisor: { ratings: {}, comments: {}, remark: '', submitted: false },
		corpPercent: 84,
		resultStatus: 'pending'
	},
	E203: {
		employeeId: 'E203',
		topics: [],
		customised: false,
		topicReview: emptyReview([]),
		self: emptyRatings(),
		supervisor: { ratings: {}, comments: {}, remark: '', submitted: false },
		corpPercent: 84,
		resultStatus: 'pending'
	}
};

export const mockHistory: Record<string, PastCycleResult[]> = {
	E100: [
		{ cycleName: 'Appraisal 2025', period: 'Jan – Dec 2025', finalScore: 4.35, grade: 'A' },
		{ cycleName: 'Appraisal 2024', period: 'Jan – Dec 2024', finalScore: 3.82, grade: 'B+' }
	],
	E201: [{ cycleName: 'Appraisal 2025', period: 'Jan – Dec 2025', finalScore: 3.6, grade: 'B+' }],
	E202: [
		{ cycleName: 'Appraisal 2025', period: 'Jan – Dec 2025', finalScore: 4.1, grade: 'A' },
		{ cycleName: 'Appraisal 2024', period: 'Jan – Dec 2024', finalScore: 3.9, grade: 'B+' }
	],
	E203: []
};
