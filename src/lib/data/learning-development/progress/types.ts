// One learner's progress in one training. Simulated, until the learner acts in the Learn panel: then `live` and never simulated again.

export type ProgressStatus = 'not-started' | 'in-progress' | 'completed';
export type Outcome = 'correct' | 'wrong' | 'skipped';

export interface Attempt {
	kind: 'pre' | 'final';
	at: string;
	marks: number;
	total: number;
	passed: boolean;
	/** Outcome per question id */
	answers: Record<string, Outcome>;
	/** What the learner picked per question id (real attempts only), for review and verification */
	picked?: Record<string, string[]>;
	/** D11: false while waiting for verification; missing when the course does not verify results */
	verified?: boolean;
}

/** A test under way: kept so a reload continues the same questions and clock */
export interface OpenTest {
	kind: Attempt['kind'];
	/** Attempt number of this kind, from 1 (seeds the question draw) */
	n: number;
	startedAt: string;
	qids: string[];
	answers: Record<string, string[]>;
}

export interface Progress {
	trainingId: string;
	employeeId: string;
	status: ProgressStatus;
	pct: number;
	startedAt?: string;
	completedAt?: string;
	/** E-learning: lessons finished */
	lessonsDone: number;
	/** Live training: sessions attended */
	attended: number;
	attempts: Attempt[];
	/** A personal finish date from an approved extension; replaces the training's for this person */
	endDate?: string;
	/** Set on the learner's first real action; the simulator leaves the record alone from then on */
	live?: true;
	/** E-learning: finished lessons, lesson id to when */
	done: Record<string, string>;
	/** Where to resume */
	last?: { lessonId: string; seconds: number; at: string };
	/** Module quiz results by module id: best score %, whether it passed and when it first did */
	quizzes: Record<string, { best: number; passed: boolean; passedAt?: string }>;
	feedback?: { rating: number; comment: string; at: string };
	/** Lesson checks (ld-lesson-types-followups) by `checkKey`: a quiz/test's best score, or an assignment's state */
	checks: Record<string, CheckResult>;
	/** Final-test attempts granted on top of the course's maximum (approved requests) */
	extraAttempts: number;
	open?: OpenTest;
	/** D11: attempts L&D returned (voided, the attempt given back), with why */
	returned?: { at: string; reason: string }[];
}

/** A lesson check's result. Taken: tried (quiz) or submitted (assignment). Passed: at the pass mark, or graded as passed */
export interface CheckResult {
	taken: boolean;
	passed: boolean;
	best?: number;
	/** Assignment: the latest grading, if any */
	graded?: 'passed' | 'failed' | 'returned';
	at: string;
}

export const progressKey = (trainingId: string, employeeId: string) => `${trainingId}:${employeeId}`;

export const STATUS_TEXT: Record<ProgressStatus, string> = {
	'not-started': 'Not started',
	'in-progress': 'In progress',
	completed: 'Completed'
};

export const notStarted = (trainingId: string, employeeId: string): Progress => ({ trainingId, employeeId, status: 'not-started', pct: 0, lessonsDone: 0, attended: 0, attempts: [], done: {}, quizzes: {}, checks: {}, extraAttempts: 0 });

/** Fills fields added after a record was stored (v1 records) */
export const withDefaults = (p: Progress): Progress => ({ ...p, done: p.done ?? {}, quizzes: p.quizzes ?? {}, checks: p.checks ?? {}, extraAttempts: p.extraAttempts ?? 0 });
