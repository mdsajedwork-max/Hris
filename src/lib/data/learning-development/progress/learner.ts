// The Learn panel's view of one person's learning (FDD-02 FR-9.1 to 9.4; design D4). Pure: records in, figures out.
import { diffDays } from '../../offboardingDates';
import type { Certificate } from '../certificates/types';
import { kindOf, placeOf, type Brief, type Check, type ElearningCourse, type IltTraining, type Lesson, type Module, type Recording, type Training } from '../training/types';
import { dueOf, enrollments, isOverdue, manHours, pctOf, type Data, type Enrollment } from './metrics';
import { needsFinal } from './simulate';
import type { Progress } from './types';
import { markOf } from '../attendance/rules';
import { counts, type AttendanceSheet } from '../attendance/types';

// --- One course's rules ----------------------------------------------------------------------

export const lessonsOf = (c: ElearningCourse): { m: Module; l: Lesson }[] => c.content.modules.flatMap((m) => m.lessons.map((l) => ({ m, l })));

/** Modules whose quiz counts: one with questions */
const quizModules = (c: ElearningCourse) => c.content.modules.filter((m) => m.quiz && m.quiz.questions.length);

/** A passed final counts once released: verified, or on a course that does not verify results (D11) */
export const finalPassed = (p: Progress) => p.attempts.some((a) => a.kind === 'final' && a.passed && a.verified !== false);
export const preTaken = (p: Progress) => p.attempts.some((a) => a.kind === 'pre');
export const needsPre = (c: ElearningCourse) => c.flags.preAssessment && c.content.finalBank.length > 0;

// --- Lesson checks (ld-lesson-types-followups) ------------------------------------------------

/** A lesson's check: the quiz or assignment lesson itself, or the follow-up after a content lesson */
export interface LessonCheck {
	key: string;
	kind: 'quiz' | 'test' | 'assignment';
	mustPass: boolean;
	quiz?: Check;
	assignment?: Brief;
}

export const isContent = (l: Lesson) => ['video', 'text', 'audio'].includes(kindOf(l));

export function checkOf(l: Lesson): LessonCheck | undefined {
	const k = kindOf(l);
	if (k === 'quiz' && l.quiz?.questions.length) return { key: l.id, kind: 'quiz', mustPass: !!l.mustPass, quiz: l.quiz };
	if (k === 'assignment' && l.assignment) return { key: l.id, kind: 'assignment', mustPass: !!l.mustPass, assignment: l.assignment };
	const f = l.followUp;
	if (!isContent(l) || !f) return;
	if (f.kind !== 'assignment' && f.quiz?.questions.length) return { key: `${l.id}:f`, kind: f.kind, mustPass: f.mustPass, quiz: f.quiz };
	if (f.kind === 'assignment' && f.assignment) return { key: `${l.id}:f`, kind: 'assignment', mustPass: f.mustPass, assignment: f.assignment };
}

/** Taken, and passed when it must be: what lets the learner move on. A submitted assignment is enough (it waits on grading) */
export function satisfied(ck: LessonCheck, p: Progress) {
	const r = p.checks?.[ck.key];
	return !!r?.taken && (!ck.mustPass || r.passed || ck.kind === 'assignment');
}

/** What counts toward progress and completion: a must-pass check counts only once passed (an assignment once graded as passed) */
export function counted(ck: LessonCheck, p: Progress) {
	const r = p.checks?.[ck.key];
	return !!r?.taken && (!ck.mustPass || r.passed);
}

/** A content lesson's own part is done (a quiz or assignment lesson has none: its check is the lesson) */
export const contentDone = (l: Lesson, p: Progress) => !isContent(l) || !!p.done[l.id];

/** The lesson counts as done: its content done, or, for a quiz or assignment lesson, its check counted */
export function lessonDone(l: Lesson, p: Progress) {
	if (isContent(l)) return !!p.done[l.id];
	const ck = checkOf(l);
	return ck ? counted(ck, p) : !!p.done[l.id];
}

/** Everything about the lesson is done: the lesson, and its follow-up counted */
export function lessonComplete(l: Lesson, p: Progress) {
	const ck = checkOf(l);
	return lessonDone(l, p) && (!ck || counted(ck, p));
}

/** Steps for progress: each lesson, plus each content lesson's follow-up */
export function stepsOf(c: ElearningCourse, p: Progress) {
	return lessonsOf(c).flatMap(({ l }) => {
		const ck = checkOf(l);
		const own = lessonDone(l, p);
		return ck && isContent(l) ? [own, counted(ck, p)] : [own];
	});
}

/** Index in `lessonsOf` of the first lesson whose check holds the learner back; lessons after it are locked. -1: none */
export function blockedAt(c: ElearningCourse, p: Progress) {
	return lessonsOf(c).findIndex(({ l }) => {
		const ck = checkOf(l);
		return !!ck && !(contentDone(l, p) && satisfied(ck, p));
	});
}

/** What is left before the final test opens: lessons not done, module quizzes not passed, lesson checks not counted */
export function leftBeforeFinal(c: ElearningCourse, p: Progress) {
	const all = lessonsOf(c);
	return {
		lessons: all.filter(({ l }) => !lessonDone(l, p)).length,
		quizzes: quizModules(c).filter((m) => !p.quizzes[m.id]?.passed).length,
		checks: all.filter(({ l }) => isContent(l) && checkOf(l) && !counted(checkOf(l)!, p)).length
	};
}

/** Nothing left before the final test */
export const nothingLeft = (left: ReturnType<typeof leftBeforeFinal>) => !left.lessons && !left.quizzes && !left.checks;

/**
 * pct, status and completedAt from what the learner has done (D4). Lessons are 90% when a final test is required,
 * passing it the last 10%. Completed needs every lesson, every module quiz, the final (if required) and feedback (if mandatory).
 */
export function learnerProgress(c: ElearningCourse, p: Progress, now: string): Progress {
	const all = lessonsOf(c);
	const steps = stepsOf(c, p);
	const share = steps.length ? steps.filter(Boolean).length / steps.length : 1;
	const final = needsFinal(c);
	const passed = finalPassed(p);
	const complete = nothingLeft(leftBeforeFinal(c, p)) && (!final || passed) && (!c.flags.feedback || !!p.feedback);
	const lessonsDone = all.filter(({ l }) => lessonDone(l, p)).length;
	if (complete) return { ...p, lessonsDone, status: 'completed', pct: 100, startedAt: p.startedAt ?? now, completedAt: p.completedAt ?? now };
	const pct = Math.min(99, Math.round(final ? share * 90 + (passed ? 10 : 0) : share * 100));
	const started = lessonsDone > 0 || p.attempts.length > 0 || !!p.last || Object.keys(p.quizzes).length > 0 || Object.keys(p.checks ?? {}).length > 0;
	return { ...p, lessonsDone, pct, status: started ? 'in-progress' : 'not-started', startedAt: started ? (p.startedAt ?? now) : undefined, completedAt: undefined };
}

/**
 * A simulated record becomes the learner's own on their first action: its simulated lesson count becomes
 * the first lessons in order, and modules finished that way count their quiz as passed at the pass mark.
 */
export function goLive(c: ElearningCourse, p: Progress, now: string): Progress {
	if (p.live) return p;
	const done = { ...p.done };
	for (const { l } of lessonsOf(c).slice(0, p.status === 'completed' ? Infinity : p.lessonsDone)) done[l.id] ??= p.startedAt ?? now;
	const quizzes = { ...p.quizzes };
	for (const m of quizModules(c))
		if (m.lessons.every((l) => done[l.id])) quizzes[m.id] ??= { best: m.quiz!.passPct, passed: true, passedAt: m.lessons.map((l) => done[l.id]).sort().at(-1) };
	return { ...p, live: true, done, quizzes };
}

/** The lesson to open: where they left off if unfinished, else the first one not done, else the first */
export function nextLesson(c: ElearningCourse, p: Progress): { m: Module; l: Lesson; seconds: number } | undefined {
	const all = lessonsOf(c);
	const last = p.last && all.find(({ l }) => l.id === p.last!.lessonId);
	if (last && !lessonComplete(last.l, p)) return { ...last, seconds: p.done[last.l.id] ? 0 : p.last!.seconds };
	const next = all.find(({ l }) => !lessonComplete(l, p)) ?? all[0];
	return next && { ...next, seconds: 0 };
}

/** Next live-training session on or after today */
export const nextSession = (t: IltTraining, today: string) => t.sessions.filter((s) => s.date && s.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];

// --- One person -------------------------------------------------------------------------------

export const myEnrollments = (d: Data, personId: string) => enrollments(d).filter((x) => x.e.id === personId);

export const lastAccess = (x: Enrollment) => x.p.last?.at ?? x.p.completedAt ?? x.p.startedAt ?? '';

export function learnerFigures(mine: Enrollment[], certs: Certificate[], actions: number) {
	const finalsOf = mine.filter((x) => x.p.attempts.some((a) => a.kind === 'final'));
	return {
		assigned: mine.length,
		ongoing: mine.filter((x) => x.p.status === 'in-progress').length,
		completed: mine.filter((x) => x.p.status === 'completed').length,
		notStarted: mine.filter((x) => x.p.status === 'not-started').length,
		certificates: certs.filter((c) => c.status === 'issued').length,
		overallPct: mine.length ? Math.round(mine.reduce((n, x) => n + x.p.pct, 0) / mine.length) : 0,
		passed: finalsOf.filter((x) => finalPassed(x.p)).length,
		failed: finalsOf.filter((x) => !finalPassed(x.p)).length,
		pending: actions,
		elearningHours: Math.round(mine.filter((x) => x.t.kind === 'elearning').reduce((n, x) => n + manHours(x), 0) * 10) / 10,
		liveHours: Math.round(mine.filter((x) => x.t.kind === 'ilt').reduce((n, x) => n + manHours(x), 0) * 10) / 10
	};
}

export type ActionKind = 'start' | 'resume' | 'pre' | 'quiz' | 'final' | 'feedback' | 'session';

export interface Action {
	id: string;
	kind: ActionKind;
	trainingId: string;
	title: string;
	text: string;
	due?: string;
	overdue: boolean;
	href: string;
}

const PLAYER = '/learning-development/learn/courses';

/** What the person still has to do, by due date (none last). Attempts left decides whether "Take the final test" shows. */
export function actionCenter(mine: Enrollment[], today: string, finalOpen: (c: ElearningCourse, p: Progress) => boolean = () => true): Action[] {
	const out: Action[] = [];
	for (const x of mine) {
		if (x.p.status === 'completed') {
			// A completed live training asks for feedback until it is given (ld-tna-delivery)
			if (x.t.kind === 'ilt' && !x.p.feedback) out.push({ trainingId: x.t.id, due: undefined, overdue: false, href: `${PLAYER}/${x.t.id}`, id: `feedback-${x.t.id}`, kind: 'feedback', title: `Give feedback · ${x.t.title}`, text: 'Rate the training you completed' });
			continue;
		}
		const due = dueOf(x) || undefined;
		const overdue = isOverdue(x, today);
		const base = { trainingId: x.t.id, due, overdue, href: `${PLAYER}/${x.t.id}` };
		const when = due ? (overdue ? `Overdue since ${due}` : `Due ${due}`) : 'No due date';
		if (x.t.kind === 'ilt') {
			const s = nextSession(x.t, today);
			if (s) out.push({ ...base, id: `session-${x.t.id}`, kind: 'session', title: `Next session · ${x.t.title}`, text: `${s.date}${s.start ? ` at ${s.start}` : ''}, ${placeOf(s)}`, href: `${PLAYER}/${x.t.id}` });
			continue;
		}
		const c = x.t;
		if (needsPre(c) && !preTaken(x.p)) out.push({ ...base, id: `pre-${c.id}`, kind: 'pre', title: `Take the pre-test · ${c.title}`, text: when, href: `${PLAYER}/${c.id}/test?kind=pre` });
		const left = leftBeforeFinal(c, x.p);
		if (left.lessons) {
			const next = nextLesson(c, x.p);
			const started = x.p.status === 'in-progress';
			out.push({ ...base, id: `lesson-${c.id}`, kind: started ? 'resume' : 'start', title: `${started ? 'Resume' : 'Start'} · ${c.title}`, text: `${next ? `Next: ${next.l.title} · ` : ''}${left.lessons} lesson${left.lessons === 1 ? '' : 's'} left · ${when}` });
		} else if (left.quizzes) {
			const m = quizModules(c).find((m) => !x.p.quizzes[m.id]?.passed)!;
			out.push({ ...base, id: `quiz-${c.id}`, kind: 'quiz', title: `Pass the module quiz · ${m.title}`, text: `${c.title} · ${when}` });
		} else if (needsFinal(c) && !finalPassed(x.p)) {
			if (finalOpen(c, x.p)) out.push({ ...base, id: `final-${c.id}`, kind: 'final', title: `Take the final test · ${c.title}`, text: when, href: `${PLAYER}/${c.id}/test?kind=final` });
		} else if (c.flags.feedback && !x.p.feedback) out.push({ ...base, id: `feedback-${c.id}`, kind: 'feedback', title: `Give feedback · ${c.title}`, text: 'Rate the course to complete it' });
	}
	return out.sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'));
}

export interface TimelineEvent {
	id: string;
	at: string;
	kind: 'started' | 'lesson' | 'pre' | 'passed' | 'failed' | 'completed' | 'certificate';
	title: string;
	text: string;
}

/** Everything the person has done, newest first */
export function timeline(mine: Enrollment[], certs: Certificate[], limit = 12): TimelineEvent[] {
	const out: TimelineEvent[] = [];
	for (const x of mine) {
		const t = x.t;
		if (x.p.startedAt) out.push({ id: `s-${t.id}`, at: x.p.startedAt, kind: 'started', title: 'Started', text: t.title });
		if (t.kind === 'elearning')
			for (const { l } of lessonsOf(t)) if (x.p.done[l.id] && x.p.live) out.push({ id: `l-${l.id}`, at: x.p.done[l.id], kind: 'lesson', title: 'Lesson completed', text: `${l.title} · ${t.title}` });
		x.p.attempts.forEach((a, i) =>
			out.push({ id: `a-${t.id}-${i}`, at: a.at, kind: a.kind === 'pre' ? 'pre' : a.passed ? 'passed' : 'failed', title: a.kind === 'pre' ? 'Pre-test taken' : a.passed ? 'Final test passed' : 'Final test not passed', text: `${Math.round(pctOf(a))}% · ${t.title}` })
		);
		if (x.p.completedAt) out.push({ id: `c-${t.id}`, at: x.p.completedAt, kind: 'completed', title: 'Course completed', text: t.title });
	}
	const title = new Map(mine.map((x) => [x.t.id, x.t.title]));
	for (const c of certs) if (c.status === 'issued' && c.issuedAt) out.push({ id: `cert-${c.id}`, at: c.issuedAt, kind: 'certificate', title: 'Certificate issued', text: `${c.number} · ${title.get(c.trainingId) ?? ''}` });
	return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

/** The course to continue: the last opened in-progress e-learning course, else the not-started one due first */
export function continueLearning(mine: Enrollment[]): Enrollment | undefined {
	const courses = mine.filter((x) => x.t.kind === 'elearning');
	const going = courses.filter((x) => x.p.status === 'in-progress').sort((a, b) => lastAccess(b).localeCompare(lastAccess(a)));
	if (going.length) return going[0];
	return courses.filter((x) => x.p.status === 'not-started').sort((a, b) => (dueOf(a) || '9999').localeCompare(dueOf(b) || '9999'))[0];
}

/** Days until due (negative when overdue), or null */
export const daysLeft = (x: Enrollment, today: string) => (dueOf(x) ? diffDays(today, dueOf(x)) : null);

export const isCourse = (t: Training): t is ElearningCourse => t.kind === 'elearning';

/** FR-1.5: average learner rating and how many rated, from course feedback */
export function courseRating(records: Record<string, Progress>, trainingId: string): { avg: number; n: number } | null {
	const rs = Object.values(records).flatMap((p) => (p.trainingId === trainingId && p.feedback ? [p.feedback.rating] : []));
	return rs.length ? { avg: Math.round((rs.reduce((a, b) => a + b, 0) / rs.length) * 10) / 10, n: rs.length } : null;
}

/** "2 lessons and 1 quiz left" */
export function leftText(left: { lessons: number; quizzes: number; checks?: number }): string {
	const parts = [left.lessons && `${left.lessons} lesson${left.lessons === 1 ? '' : 's'}`, left.quizzes && `${left.quizzes} quiz${left.quizzes === 1 ? '' : 'zes'}`, left.checks && `${left.checks} follow-up${left.checks === 1 ? '' : 's'}`].filter(Boolean);
	return `${parts.join(' and ')} left`;
}

/**
 * FR-9.5: optional published e-learning courses the person is not in and whose window has not ended,
 * and that `see` allows (the course lister's folder audiences, course-lister-folder-audience; default: all).
 * ponytail: employees carry no organization yet (FR-11.1), so a course's visibility is not checked; filter on visibility.orgIds once the org master exists.
 */
export const browsable = (trainings: Training[], personId: string, today: string, see: (t: ElearningCourse) => boolean = () => true) =>
	trainings.filter((t): t is ElearningCourse => t.kind === 'elearning' && t.status === 'published' && !t.mandatory && !t.participants.includes(personId) && !(t.audience.endDate && t.audience.endDate < today) && see(t));

export type Segment = 'done' | 'current' | 'todo';

/**
 * One segment per module (e-learning: its lessons done and its quiz passed) or per session (live training: attended),
 * for the CaseCard-style progress bar. Simulated records count their first lessons as done, as going live would.
 */
export function segments(t: Training, p: Progress): Segment[] {
	if (t.kind === 'ilt') return t.sessions.map((_, i) => (p.status === 'completed' || i < p.attended ? 'done' : i === p.attended && p.status === 'in-progress' ? 'current' : 'todo'));
	const q = p.status === 'completed' ? null : goLive(t, p, '');
	const out = t.content.modules.map((m): Segment => (!q || (m.lessons.every((l) => lessonComplete(l, q)) && (!m.quiz?.questions.length || q.quizzes[m.id]?.passed)) ? 'done' : 'todo'));
	const next = out.indexOf('todo');
	if (next >= 0 && p.status === 'in-progress') out[next] = 'current';
	return out;
}

// --- Live trainings on the dashboard (ld-training-delivery) -----------------------------------

/** Minutes before the start an online session can be joined */
export const JOIN_EARLY_MIN = 15;

/** The person's live trainings with a session still to come (not yet ended), soonest next session first */
export function myTrainings(mine: Enrollment[], today: string, now = new Date()) {
	return mine
		.flatMap((x) => {
			if (x.t.kind !== 'ilt') return [];
			const t = x.t;
			const next = t.sessions.filter((s) => s.date && s.date >= today && joinState(s, t.sessionHours, now) !== 'ended').sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0];
			return next ? [{ x, t, next, index: t.sessions.indexOf(next) }] : [];
		})
		.sort((a, b) => (a.next.date + a.next.start).localeCompare(b.next.date + b.next.start));
}

/** A recording the person may watch: all of them when enrolled, otherwise only those an admin invited them to (ld-training-recordings) */
export const watchable = (recordings: Recording[], personId: string, enrolled: boolean) => recordings.filter((r) => enrolled || r.invited.includes(personId));

/** Finished live trainings with at least one recording the person may watch, most recent session first */
export function pastTrainings(trainings: Training[], personId: string, now = new Date()) {
	return trainings
		.flatMap((t) => {
			if (t.kind !== 'ilt' || (t.status !== 'published' && t.status !== 'archived') || !t.sessions.length) return [];
			if (!t.sessions.every((s) => s.date && joinState(s, t.sessionHours, now) === 'ended')) return [];
			const recordings = watchable(t.recordings ?? [], personId, t.participants.includes(personId));
			return recordings.length ? [{ t, recordings, last: t.sessions.map((s) => s.date).sort().at(-1) ?? '' }] : [];
		})
		.sort((a, b) => b.last.localeCompare(a.last));
}

/** Whether an online session can be joined now: from JOIN_EARLY_MIN before the start until it ends (local time) */
export function joinState(s: { date: string; start: string }, hours: number, now: Date): 'early' | 'open' | 'ended' {
	const start = new Date(`${s.date}T${s.start || '00:00'}:00`).getTime();
	const t = now.getTime();
	if (t < start - JOIN_EARLY_MIN * 60_000) return 'early';
	return t <= start + hours * 3_600_000 ? 'open' : 'ended';
}

export type SessionMark = 'attended' | 'missed' | 'unrecorded';

/**
 * The person's finished live trainings with how each session went (ld-courses-and-trainings): attended (present or late),
 * missed (marked otherwise, or not marked while others were), or unrecorded (no attendance taken for that session). Newest first.
 */
export function trainingHistory(trainings: Training[], sheets: Record<string, AttendanceSheet>, personId: string, now = new Date()) {
	return trainings
		.flatMap((t) => {
			if (t.kind !== 'ilt' || (t.status !== 'published' && t.status !== 'archived') || !t.participants.includes(personId) || !t.sessions.length) return [];
			if (!t.sessions.every((s) => s.date && joinState(s, t.sessionHours, now) === 'ended')) return [];
			const sheet = sheets[t.id];
			const marks = t.sessions.map((_, i): SessionMark => {
				const m = markOf(sheet, i, personId);
				if (m) return counts(m) ? 'attended' : 'missed';
				return Object.keys(sheet?.marks[String(i)] ?? {}).length ? 'missed' : 'unrecorded';
			});
			return [{ t, marks, attended: marks.filter((m) => m === 'attended').length, recorded: marks.some((m) => m !== 'unrecorded'), last: t.sessions.map((s) => s.date).sort().at(-1) ?? '' }];
		})
		.sort((a, b) => b.last.localeCompare(a.last));
}
