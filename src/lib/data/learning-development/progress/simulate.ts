// Deterministic stand-in for real learner activity: the same trainings give the same records every time.
// `initialProgress` fills a fresh enrollment; `advanceWeek` moves a record forward by one simulated week.
import { addCalendarDays, diffDays } from '../../offboardingDates';
import type { ElearningCourse, Question, Training } from '../training/types';
import { notStarted, progressKey, type Attempt, type Outcome, type Progress } from './types';

/** Small seeded random generator (mulberry32) */
export function rng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function hash(s: string): number {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
	return h >>> 0;
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/** How far today is into the training's start-finish window (0..1) */
function windowShare(t: Training, today: string): number {
	const { startDate, endDate } = t.audience;
	if (!startDate || !endDate) return 0.5;
	const span = Math.max(diffDays(startDate, endDate), 1);
	return clamp01(diffDays(startDate, today) / span);
}

/** Questions a final or pre-assessment draws: the bank, up to the rule's count */
export function examQuestions(c: ElearningCourse): Question[] {
	const n = c.assessment?.questions ?? c.content.finalBank.length;
	return c.content.finalBank.slice(0, n || c.content.finalBank.length);
}

export const needsFinal = (t: Training): t is ElearningCourse => t.kind === 'elearning' && t.flags.finalAssessment && t.content.finalBank.length > 0;
const needsPre = (t: Training): t is ElearningCourse => t.kind === 'elearning' && t.flags.preAssessment && t.content.finalBank.length > 0;

/** Each question has a fixed difficulty for the course, so the hardest questions are consistent across people */
const difficulty = (trainingId: string, qid: string) => (hash(`${trainingId}/${qid}`) % 1000) / 1000;

function takeExam(c: ElearningCourse, kind: Attempt['kind'], ability: number, try_: number, at: string, rand: () => number): Attempt {
	const answers: Record<string, Outcome> = {};
	let marks = 0;
	let total = 0;
	for (const q of examQuestions(c)) {
		total += q.marks;
		const r = rand();
		const chance = clamp01(ability - difficulty(c.id, q.id) * 0.6 + 0.2 + try_ * 0.08 - (kind === 'pre' ? 0.15 : 0));
		const outcome: Outcome = r < 0.04 ? 'skipped' : r < 0.04 + chance * 0.96 ? 'correct' : 'wrong';
		answers[q.id] = outcome;
		if (outcome === 'correct') marks += q.marks;
	}
	const passPct = c.assessment?.passPct ?? 60;
	return { kind, at, marks, total, passed: total > 0 && (marks / total) * 100 >= passPct, answers };
}

/** Turns wrong answers right until the attempt passes (a completed learner always has a passing final) */
function forcePass(c: ElearningCourse, a: Attempt): Attempt {
	const passPct = c.assessment?.passPct ?? 60;
	const marksOf = new Map(examQuestions(c).map((q) => [q.id, q.marks]));
	const answers = { ...a.answers };
	let marks = a.marks;
	for (const [id, o] of Object.entries(answers)) {
		if (a.total && (marks / a.total) * 100 >= passPct) break;
		if (o !== 'correct') {
			answers[id] = 'correct';
			marks += marksOf.get(id) ?? 0;
		}
	}
	return { ...a, answers, marks, passed: true };
}

function lessonCount(t: Training) {
	return t.kind === 'elearning' ? t.content.modules.reduce((n, m) => n + m.lessons.length, 0) : 0;
}

/** Progress-dependent fields for a given percent */
function shape(t: Training, p: Progress): Progress {
	return {
		...p,
		lessonsDone: Math.round((lessonCount(t) * p.pct) / 100),
		attended: t.kind === 'ilt' ? (p.status === 'completed' ? t.sessionCount : Math.floor((t.sessionCount * p.pct) / 100)) : 0
	};
}

/** Finishing: 100%, and when a final is required, attempts until one passes (at most 3, the last forced) */
function complete(t: Training, p: Progress, ability: number, at: string, rand: () => number): Progress {
	let attempts = p.attempts;
	if (needsFinal(t)) {
		const finals = attempts.filter((a) => a.kind === 'final');
		let tries = finals.length;
		while (!finals.some((a) => a.passed)) {
			const next = takeExam(t, 'final', ability, tries++, at, rand);
			const last = next.passed || tries >= 3;
			attempts = [...attempts, last ? (next.passed ? next : forcePass(t, next)) : next];
			if (last) break;
		}
	}
	return shape(t, { ...p, status: 'completed', pct: 100, completedAt: at, attempts });
}

const abilityOf = (key: string) => 0.35 + rng(hash(`${key}/ability`))() * 0.6;

/** A fresh enrollment's simulated progress, given how far the training's window has run */
export function initialProgress(t: Training, employeeId: string, today: string): Progress {
	const key = progressKey(t.id, employeeId);
	const rand = rng(hash(key));
	const ability = abilityOf(key);
	const share = t.status === 'archived' ? 1 : windowShare(t, today);
	const start = t.audience.startDate || addCalendarDays(today, -14);
	const elapsed = Math.max(diffDays(start, today), 0);
	const roll = rand();
	const base = notStarted(t.id, employeeId);
	if (elapsed === 0 || roll >= share * 0.75 + 0.35) return base;

	const startedAt = addCalendarDays(start, Math.floor(rand() * Math.max(elapsed * 0.5, 1)));
	let p: Progress = { ...base, status: 'in-progress', startedAt, pct: Math.round(10 + rand() * 80) };
	if (needsPre(t)) p.attempts = [takeExam(t, 'pre', ability, 0, startedAt, rand)];
	if (roll < share * 0.75) {
		const at = addCalendarDays(startedAt, Math.floor(rand() * Math.max(diffDays(startedAt, today), 0)));
		return complete(t, p, ability, at, rand);
	}
	// Close to the end: some have tried the final and not passed yet
	if (needsFinal(t) && p.pct >= 75 && rand() < 0.6) p.attempts = [...p.attempts, takeExam(t, 'final', ability, 0, today, rand)];
	if (p.attempts.some((a) => a.kind === 'final' && a.passed)) return complete(t, p, ability, today, rand);
	return shape(t, p);
}

/** Sample progress with a fixed spread for e-learning: about a third not started, a third in progress, a third finished */
export function sampleProgress(t: ElearningCourse, employeeId: string, today: string): Progress {
	const key = progressKey(t.id, employeeId);
	const rand = rng(hash(`${key}/sample`));
	const base = notStarted(t.id, employeeId);
	const bucket = hash(key) % 3;
	if (bucket === 0) return base;
	const p: Progress = { ...base, status: 'in-progress', startedAt: addCalendarDays(today, -(3 + Math.floor(rand() * 20))), pct: 30 + Math.floor(rand() * 40) };
	if (bucket === 1) return shape(t, p);
	return complete(t, p, abilityOf(key), today, rand);
}

/** One simulated week: some start, progress grows, some try the final, some finish. Never goes backwards. */
export function advanceWeek(t: Training, p: Progress, week: number, today: string): Progress {
	if (p.status === 'completed') return p;
	const key = progressKey(t.id, p.employeeId);
	const rand = rng(hash(`${key}/week${week}`));
	const ability = abilityOf(key);
	if (p.status === 'not-started') {
		if (rand() >= 0.45) return p;
		const started: Progress = { ...p, status: 'in-progress', startedAt: today, pct: Math.round(10 + rand() * 20) };
		if (needsPre(t)) started.attempts = [takeExam(t, 'pre', ability, 0, today, rand)];
		return shape(t, started);
	}
	const pct = Math.min(100, p.pct + Math.round(10 + rand() * 25));
	let next: Progress = { ...p, pct };
	if (pct >= 100 && !needsFinal(t)) return complete(t, next, ability, today, rand);
	if (needsFinal(t) && pct >= 80 && rand() < 0.55) {
		const tries = next.attempts.filter((a) => a.kind === 'final').length;
		const attempt = takeExam(t, 'final', ability, tries, today, rand);
		next = { ...next, attempts: [...next.attempts, attempt] };
		if (attempt.passed) return complete(t, next, ability, today, rand);
	}
	return shape(t, { ...next, pct: Math.min(pct, 99) });
}
