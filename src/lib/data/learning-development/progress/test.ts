// Scoring answers to course questions (design D5, D6). Pure.
import type { ElearningCourse, Question } from '../training/types';
import { finalPassed, leftBeforeFinal, leftText, needsPre, nothingLeft, preTaken } from './learner';
import { hash, needsFinal, rng } from './simulate';
import type { Attempt, Outcome, Progress } from './types';

/** Exactly the correct options: no partial credit on multi-choice */
export function isCorrect(q: Question, picked: string[]): boolean {
	return picked.length === q.correct.length && q.correct.every((c) => picked.includes(c));
}

export const outcomeOf = (q: Question, picked: string[] | undefined): Outcome => (!picked?.length ? 'skipped' : isCorrect(q, picked) ? 'correct' : 'wrong');

/** Marks earned out of the questions' total, the % and an outcome per question */
export function scoreAnswers(questions: Question[], answers: Record<string, string[]>) {
	let marks = 0;
	let total = 0;
	const outcomes: Record<string, Outcome> = {};
	for (const q of questions) {
		total += q.marks;
		outcomes[q.id] = outcomeOf(q, answers[q.id]);
		if (outcomes[q.id] === 'correct') marks += q.marks;
	}
	return { marks, total, pct: total ? Math.round((marks / total) * 100) : 0, outcomes };
}

// --- Course tests (D6) -----------------------------------------------------------------------


/** The course's rules with the defaults a course without an `assessment` block gets */
export function rulesOf(c: ElearningCourse) {
	const a = c.assessment;
	return {
		questions: Math.min(a?.questions || c.content.finalBank.length, c.content.finalBank.length),
		fullMark: a?.fullMark || 100,
		passPct: a?.passPct ?? 60,
		minutes: a?.minutes ?? 0,
		maxAttempts: a?.maxAttempts || 1,
		extraAttempts: a?.extraAttempts ?? false,
		showAnswers: a?.showAnswers ?? false,
		verifyResults: a?.verifyResults ?? false
	};
}

function shuffle<T>(xs: T[], rand: () => number): T[] {
	const a = [...xs];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

const seedOf = (c: ElearningCourse, personId: string, kind: Attempt['kind'], n: number) => hash(`${c.id}/${personId}/${kind}/${n}`);

/** The attempt's question ids: a shuffled draw from the bank, the same for the same person and attempt */
export function drawQuestions(c: ElearningCourse, personId: string, kind: Attempt['kind'], n: number): string[] {
	return shuffle(c.content.finalBank, rng(seedOf(c, personId, kind, n)))
		.slice(0, rulesOf(c).questions)
		.map((q) => q.id);
}

/** The attempt's questions in draw order, options shuffled per question; questions removed from the bank since are dropped */
export function attemptQuestions(c: ElearningCourse, personId: string, kind: Attempt['kind'], n: number, qids: string[]) {
	const rand = rng(seedOf(c, personId, kind, n) ^ 0x9e3779b9);
	return qids.flatMap((id) => {
		const q = c.content.finalBank.find((x) => x.id === id);
		return q ? [{ ...q, options: q.type === 'truefalse' ? q.options : shuffle(q.options, rand) }] : [];
	});
}

/** A submitted attempt: marks scaled to the course's full mark, passed against its pass mark */
export function scoreAttempt(c: ElearningCourse, kind: Attempt['kind'], qids: string[], picked: Record<string, string[]>, at: string): Attempt {
	const r = rulesOf(c);
	const qs = qids.flatMap((id) => c.content.finalBank.filter((q) => q.id === id));
	const s = scoreAnswers(qs, picked);
	const marks = s.total ? Math.round((s.marks / s.total) * r.fullMark * 10) / 10 : 0;
	const attempt: Attempt = { kind, at, marks, total: r.fullMark, passed: s.total > 0 && (s.marks / s.total) * 100 >= r.passPct, answers: s.outcomes, picked };
	return kind === 'final' && r.verifyResults ? { ...attempt, verified: false } : attempt;
}

export const attemptsUsed = (p: Progress, kind: Attempt['kind']) => p.attempts.filter((a) => a.kind === kind).length;

export function attemptsLeft(c: ElearningCourse, p: Progress, kind: Attempt['kind']): number {
	return Math.max(0, (kind === 'pre' ? 1 : rulesOf(c).maxAttempts + p.extraAttempts) - attemptsUsed(p, kind));
}

export type TestState = 'none' | 'locked' | 'available' | 'passed' | 'taken' | 'exhausted' | 'pending';

/** A final attempt waiting for verification (D11) */
export const pendingResult = (p: Progress) => p.attempts.find((a) => a.kind === 'final' && a.verified === false);

/** Where a person stands with a course's pre-test or final test, and why */
export function testState(c: ElearningCourse, p: Progress, kind: Attempt['kind']): { state: TestState; reason: string } {
	if (kind === 'pre') {
		if (!needsPre(c)) return { state: 'none', reason: 'No pre-test' };
		return preTaken(p) ? { state: 'taken', reason: 'Taken' } : { state: 'available', reason: 'Take it before the first lesson' };
	}
	if (!needsFinal(c)) return { state: 'none', reason: 'No final test' };
	if (finalPassed(p)) return { state: 'passed', reason: 'Passed' };
	if (pendingResult(p)) return { state: 'pending', reason: 'Submitted, result pending review' };
	const left = leftBeforeFinal(c, p);
	if (!nothingLeft(left)) return { state: 'locked', reason: `Finish the lessons first · ${leftText(left)}` };
	if (!attemptsLeft(c, p, 'final') && !p.open) return { state: 'exhausted', reason: rulesOf(c).extraAttempts ? 'No attempts left · you can ask for another' : 'No attempts left' };
	return { state: 'available', reason: `${attemptsLeft(c, p, 'final')} attempt${attemptsLeft(c, p, 'final') === 1 ? '' : 's'} left` };
}

/** Seconds left on an open test, or null when it has no time limit */
export function secondsLeft(c: ElearningCourse, open: { startedAt: string }, now: number): number | null {
	const m = rulesOf(c).minutes;
	return m ? Math.max(0, Math.round((Date.parse(open.startedAt) + m * 60_000 - now) / 1000)) : null;
}
