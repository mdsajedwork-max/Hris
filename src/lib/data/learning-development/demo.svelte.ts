// Demo states for the L&D mind map (ld-map-demo-states): each one switches to a role, seeds the mock data a screen needs
// to show one state of a flow, and names the address to open. Applied by the L&D layout from `?demo=<id>`.
// Lesson states use Excel Essentials (t-2: a must-pass quiz after lesson 1, a must-pass assignment after lesson 2,
// a quiz-only lesson); final-test states use Customer Service Excellence (t-11: final test, 3 attempts).
import { nowIso } from '../offboardingDates';
import { EMPLOYEES } from './employees';
import { ldRole, type LdRole } from './role.svelte';
import { trainingStore } from './training/store.svelte';
import { progressStore } from './progress/store.svelte';
import { requestStore } from './requests/store.svelte';
import { engagementStore } from './engagement/store.svelte';
import { assignmentStore } from './assignments/store.svelte';
import { browsable, checkOf, isContent, learnerProgress, lessonsOf } from './progress/learner';
import { notStarted, type Progress } from './progress/types';
import type { ElearningCourse } from './training/types';

export interface DemoState {
	role: LdRole;
	/** Where the state shows */
	href: string;
	/** Seeds the data for the acting person */
	seed?: (personId: string) => void;
}

const L = '/learning-development/learn/courses';
const XL = 't-2';
const CS = 't-11';
const course = (id: string) => trainingStore.byId(id) as ElearningCourse | undefined;

function enrol(id: string, pid: string) {
	const t = trainingStore.byId(id);
	if (t && !t.participants.includes(pid)) trainingStore.addPeople(id, [pid]);
}

/** A fresh record for the person, the first `n` lessons done with their checks passed, then `more` applied */
function progress(id: string, pid: string, n: number, more: (p: Progress, c: ElearningCourse) => void = () => {}) {
	const c = course(id);
	if (!c) return;
	enrol(id, pid);
	const at = nowIso();
	const p: Progress = { ...notStarted(id, pid), live: true, startedAt: at, done: {}, checks: {}, quizzes: {} };
	for (const { l } of lessonsOf(c).slice(0, n)) {
		if (isContent(l)) p.done[l.id] = at;
		const ck = checkOf(l);
		if (ck) p.checks[ck.key] = { taken: true, passed: true, best: ck.kind === 'assignment' ? undefined : 100, graded: ck.kind === 'assignment' ? 'passed' : undefined, at };
	}
	// Module quizzes pass once all their lessons are done
	for (const m of c.content.modules) if (m.quiz?.questions.length && m.lessons.every((l) => !isContent(l) || p.done[l.id])) p.quizzes[m.id] = { best: 100, passed: true, passedAt: at };
	more(p, c);
	progressStore.put(learnerProgress(c, p, at));
}

const finalTry = (passed: boolean) => ({ kind: 'final' as const, at: nowIso(), marks: passed ? 80 : 40, total: 100, passed, answers: {} });
const ALL = 99;

/** An optional published course the person is not in, for Explore requests */
const optionalFor = (pid: string) => browsable(trainingStore.trainings, pid, nowIso().slice(0, 10), () => true)[0];

/** Someone other than the acting person, enrolled in the Excel course, for admin views */
const otherLearner = () => EMPLOYEES.find((e) => e.id !== ldRole.personId)!.id;

function submission(pid: string, status: 'submitted' | 'passed' | 'returned', id = `demo-sub-${pid}`) {
	assignmentStore.put({
		id,
		trainingId: XL,
		key: 'xl-l12:f',
		employeeId: pid,
		text: 'I removed 42 duplicate rows from the March ledger using Remove Duplicates on the invoice-number column, then checked the totals.',
		files: [],
		at: nowIso(),
		status,
		...(status === 'submitted' ? {} : { marks: status === 'passed' ? 8 : 4, feedback: status === 'passed' ? 'Clear and correct. Well done.' : 'Good start. Also explain how you checked nothing valid was removed.', gradedBy: 'L&D Admin', gradedAt: nowIso(), seen: false })
	});
}

export const DEMO: Record<string, DemoState> = {
	// --- Lesson player (Excel Essentials) ---
	'course-new': { role: 'employee', href: `${L}/${XL}`, seed: (pid) => progress(XL, pid, 0) },
	'lesson-not-done': { role: 'employee', href: `${L}/${XL}?lesson=xl-l11`, seed: (pid) => progress(XL, pid, 0) },
	'followup-open': { role: 'employee', href: `${L}/${XL}?lesson=xl-l11`, seed: (pid) => progress(XL, pid, 0, (p) => (p.done['xl-l11'] = nowIso())) },
	'quiz-failed': {
		role: 'employee',
		href: `${L}/${XL}?lesson=xl-l11&check=1`,
		seed: (pid) => progress(XL, pid, 0, (p) => ((p.done['xl-l11'] = nowIso()), (p.checks['xl-l11:f'] = { taken: true, passed: false, best: 50, at: nowIso() })))
	},
	'quiz-passed': { role: 'employee', href: `${L}/${XL}?lesson=xl-l11`, seed: (pid) => progress(XL, pid, 1) },
	'assignment-open': { role: 'employee', href: `${L}/${XL}?lesson=xl-l12&check=1`, seed: (pid) => progress(XL, pid, 2, (p) => (p.done['xl-l12'] = nowIso())) },
	'assignment-submitted': {
		role: 'employee',
		href: `${L}/${XL}?lesson=xl-l12&check=1`,
		seed: (pid) => (progress(XL, pid, 2, (p) => ((p.done['xl-l12'] = nowIso()), (p.checks['xl-l12:f'] = { taken: true, passed: false, at: nowIso() }))), submission(pid, 'submitted'))
	},
	'assignment-returned': {
		role: 'employee',
		href: `${L}/${XL}?lesson=xl-l12&check=1`,
		seed: (pid) => (progress(XL, pid, 2, (p) => ((p.done['xl-l12'] = nowIso()), (p.checks['xl-l12:f'] = { taken: true, passed: false, graded: 'returned', at: nowIso() }))), submission(pid, 'returned'))
	},
	'assignment-passed': { role: 'employee', href: `${L}/${XL}?lesson=xl-l12&check=1`, seed: (pid) => (progress(XL, pid, 3), submission(pid, 'passed')) },
	'quiz-optional-failed': {
		role: 'employee',
		href: `${L}/${XL}?lesson=xl-q1`,
		seed: (pid) => progress(XL, pid, 4, (p) => (p.checks['xl-q1'] = { taken: true, passed: false, best: 0, at: nowIso() }))
	},
	'course-completed': { role: 'employee', href: `${L}/${XL}`, seed: (pid) => progress(XL, pid, ALL) },

	// --- Final test (Customer Service Excellence) ---
	'final-locked': { role: 'employee', href: `${L}/${CS}/test?kind=final`, seed: (pid) => progress(CS, pid, 2) },
	'final-available': { role: 'employee', href: `${L}/${CS}/test?kind=final`, seed: (pid) => progress(CS, pid, ALL) },
	'final-failed': { role: 'employee', href: `${L}/${CS}/test?kind=final`, seed: (pid) => progress(CS, pid, ALL, (p) => (p.attempts = [finalTry(false)])) },
	'final-exhausted': { role: 'employee', href: `${L}/${CS}/test?kind=final`, seed: (pid) => progress(CS, pid, ALL, (p) => (p.attempts = [finalTry(false), finalTry(false), finalTry(false)])) },

	// --- Explore, requests, achievements ---
	'join-requested': {
		role: 'employee',
		href: `${L}?tab=explore`,
		seed: (pid) => {
			const t = optionalFor(pid);
			if (t) requestStore.requestEnrol(t.id, pid, 'I would like to use this in my current work.');
		}
	},
	'join-rejected': {
		role: 'employee',
		href: `${L}?tab=explore`,
		seed: (pid) => {
			const t = optionalFor(pid);
			if (!t) return;
			requestStore.requestEnrol(t.id, pid, 'I would like to use this in my current work.');
			const r = [...requestStore.items].reverse().find((i) => i.kind === 'enrol' && i.trainingId === t.id && i.employeeId === pid && !i.decision);
			if (r) requestStore.reject(r.id, 'This batch is full; please ask again next quarter.');
		}
	},
	'my-requests': { role: 'employee', href: `${L}?show=requests` },
	'reward-requested': {
		role: 'employee',
		href: '/learning-development/learn/achievements?tab=points',
		seed: (pid) => {
			const g = engagementStore.gifts.find((x) => x.active);
			if (g) engagementStore.requestRedeem(pid, g.id, 100000);
		}
	},

	// --- Teach and Manage ---
	'grade-waiting': {
		role: 'admin',
		href: '/learning-development/teach/submissions?case=demo-sub-grade',
		seed: () => {
			const pid = otherLearner();
			progress(XL, pid, 2, (p) => ((p.done['xl-l12'] = nowIso()), (p.checks['xl-l12:f'] = { taken: true, passed: false, at: nowIso() })));
			submission(pid, 'submitted', 'demo-sub-grade');
		}
	},
	'enrollment-request': {
		role: 'admin',
		href: '/learning-development/enrollment?view=requests',
		seed: () => {
			const pid = otherLearner();
			const t = optionalFor(pid);
			if (t) requestStore.requestEnrol(t.id, pid, 'My manager suggested this course.');
		}
	},
	'editor-content': { role: 'admin', href: '/learning-development/create-plan-training/create?edit=t-2&step=content' },
	'pending-review': { role: 'admin', href: '/learning-development/create-plan-training?training=t-3' },
	'draft-missing': { role: 'admin', href: '/learning-development/create-plan-training?training=t-8' }
};

/** Seeds the state (the Super Admin opens every screen, so the role stays); returns false for an unknown id */
export function applyDemo(id: string): boolean {
	const d = DEMO[id];
	if (!d) return false;
	d.seed?.(ldRole.personId);
	return true;
}

/** The address that opens a state: its own, with ?demo= added */
export const demoHref = (id: string) => {
	const d = DEMO[id];
	return d ? `${d.href}${d.href.includes('?') ? '&' : '?'}demo=${id}` : '';
};
