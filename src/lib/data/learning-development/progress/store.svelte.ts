// Learner progress per enrollment, kept in local storage. Simulated (see simulate.ts) until the learner acts; `live` records are real.
import { nowIso, todayIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { trainingStore } from '../training/store.svelte';
import { ACTOR, type ElearningCourse, type IltTraining, type Training } from '../training/types';
import { goLive, learnerProgress } from './learner';
import { attemptsLeft, drawQuestions, pendingResult, scoreAttempt } from './test';
import { employeeById } from '../employees';
import { progressFromAttendance } from '../attendance/rules';
import type { AttendanceSheet } from '../attendance/types';
import { advanceWeek, initialProgress, sampleProgress } from './simulate';
import { notStarted, progressKey, withDefaults, type Attempt, type Progress } from './types';

// v6: e-learning records with a spread of new, ongoing and finished; v5: records for the v10 sample catalogue
const KEY = 'ld-progress-v9';

interface Stored {
	records: Record<string, Progress>;
	week: number;
}

/** Trainings people are enrolled in: launched ones */
export const isLive = (t: Training) => t.status === 'published' || t.status === 'archived';

class ProgressStore {
	records = $state<Record<string, Progress>>({});
	week = $state(0);
	private loaded = false;

	private save() {
		writeJson(KEY, $state.snapshot({ records: this.records, week: this.week }));
	}

	/**
	 * Makes sure every enrollment has a record. The first time, records are simulated from how far each training
	 * has run; after that, people added to a training start as Not started.
	 */
	ensure() {
		if (!this.loaded) {
			const d = readJson<Stored>(KEY);
			if (d && d.records && typeof d.records === 'object') {
				this.records = Object.fromEntries(Object.entries(d.records).map(([k, p]) => [k, withDefaults(p)]));
				this.week = d.week ?? 0;
			}
			this.loaded = true;
		}
		const fresh = !Object.keys(this.records).length;
		const today = todayIso();
		let changed = false;
		for (const t of trainingStore.trainings.filter(isLive))
			for (const e of t.participants) {
				const k = progressKey(t.id, e);
				if (this.records[k]) continue;
				this.records[k] = fresh ? (t.kind === 'elearning' ? sampleProgress(t, e, today) : initialProgress(t, e, today)) : notStarted(t.id, e);
				changed = true;
			}
		if (changed) this.save();
	}

	get(trainingId: string, employeeId: string): Progress {
		return this.records[progressKey(trainingId, employeeId)] ?? notStarted(trainingId, employeeId);
	}

	/**
	 * Dev simulator: everyone moves one week forward. Trainings in `real` (live trainings with attendance recorded)
	 * take their progress from attendance, and `live` records are the learner's own, so both are left alone.
	 */
	simulateWeek(real: Set<string> = new Set()) {
		this.ensure();
		this.week++;
		const today = todayIso();
		const byId = new Map(trainingStore.trainings.map((t) => [t.id, t]));
		for (const [k, p] of Object.entries(this.records)) {
			const t = byId.get(p.trainingId);
			if (t && isLive(t) && !real.has(t.id) && !p.live) this.records[k] = advanceWeek(t, $state.snapshot(p) as Progress, this.week, today);
		}
		this.save();
	}

	/** An approved extension: this person's own finish date for the training */
	setPersonalEnd(trainingId: string, employeeId: string, date: string) {
		const k = progressKey(trainingId, employeeId);
		this.records[k] = { ...($state.snapshot(this.records[k] ?? notStarted(trainingId, employeeId)) as Progress), endDate: date };
		this.save();
	}

	/** Attendance is the source of a live training's progress once any is recorded (FR-6.3) */
	applyAttendance(t: IltTraining, sheet: AttendanceSheet) {
		for (const e of t.participants) {
			const k = progressKey(t.id, e);
			this.records[k] = progressFromAttendance(t, sheet, e, $state.snapshot(this.records[k] ?? notStarted(t.id, e)) as Progress);
		}
		this.save();
	}

	/** Called after a learner write completes a course (the certificate store hooks in; it imports this store) */
	onComplete: () => void = () => {};

	/**
	 * A learner's own action on an e-learning course (D4): the record goes live, `change` applies,
	 * and pct and status are worked out again. Returns the new record.
	 */
	private act(trainingId: string, employeeId: string, change: (p: Progress) => Progress): Progress | undefined {
		const t = trainingStore.byId(trainingId);
		if (!t || t.kind !== 'elearning' || !t.participants.includes(employeeId)) return;
		const k = progressKey(trainingId, employeeId);
		const now = nowIso();
		const before = $state.snapshot(this.records[k] ?? notStarted(trainingId, employeeId)) as Progress;
		const next = learnerProgress(t as ElearningCourse, change(goLive(t as ElearningCourse, before, now)), now);
		this.records[k] = next;
		this.save();
		if (next.status === 'completed' && before.status !== 'completed') this.onComplete();
		return next;
	}

	markLesson(trainingId: string, employeeId: string, lessonId: string) {
		return this.act(trainingId, employeeId, (p) => (p.done[lessonId] ? p : { ...p, done: { ...p.done, [lessonId]: nowIso() } }));
	}

	/** Where the learner is in a lesson, for resume */
	savePosition(trainingId: string, employeeId: string, lessonId: string, seconds: number) {
		return this.act(trainingId, employeeId, (p) => ({ ...p, last: { lessonId, seconds: Math.floor(seconds), at: nowIso() } }));
	}

	/** A module quiz try: the best score is kept */
	recordQuiz(trainingId: string, employeeId: string, moduleId: string, pct: number, passPct: number) {
		return this.act(trainingId, employeeId, (p) => {
			const was = p.quizzes[moduleId];
			const best = Math.max(pct, was?.best ?? 0);
			const passed = best >= passPct;
			return { ...p, quizzes: { ...p.quizzes, [moduleId]: { best, passed, passedAt: was?.passedAt ?? (passed ? nowIso() : undefined) } } };
		});
	}

	/** A lesson quiz or test try (ld-lesson-types-followups): taken, the best score kept */
	recordCheck(trainingId: string, employeeId: string, key: string, pct: number, passPct: number) {
		return this.act(trainingId, employeeId, (p) => {
			const was = p.checks?.[key];
			const best = Math.max(pct, was?.best ?? 0);
			return { ...p, checks: { ...(p.checks ?? {}), [key]: { taken: true, passed: best >= passPct, best, at: nowIso() } } };
		});
	}

	/** An assignment handed in, or graded (the assignments store calls this): taken once submitted, passed once graded as passed */
	setAssignment(trainingId: string, employeeId: string, key: string, graded?: 'passed' | 'failed' | 'returned') {
		return this.act(trainingId, employeeId, (p) => ({ ...p, checks: { ...(p.checks ?? {}), [key]: { taken: true, passed: graded === 'passed', graded, at: nowIso() } } }));
	}

	giveFeedback(trainingId: string, employeeId: string, rating: number, comment: string) {
		return this.act(trainingId, employeeId, (p) => ({ ...p, feedback: { rating, comment: comment.trim(), at: nowIso() } }));
	}

	/**
	 * Opens a test (D6): continues the open one of that kind, or starts the next attempt with a fresh draw.
	 * Undefined when no attempt is left, or another kind is open.
	 */
	startTest(trainingId: string, employeeId: string, kind: Attempt['kind']) {
		const t = trainingStore.byId(trainingId);
		if (!t || t.kind !== 'elearning') return;
		const cur = this.get(trainingId, employeeId);
		if (cur.open) return cur.open.kind === kind ? cur.open : undefined;
		if (!attemptsLeft(t, cur, kind) || (kind === 'final' && pendingResult(cur))) return;
		const n = cur.attempts.filter((a) => a.kind === kind).length + 1;
		return this.act(trainingId, employeeId, (p) => ({ ...p, open: { kind, n, startedAt: nowIso(), qids: drawQuestions(t, employeeId, kind, n), answers: {} } }))?.open;
	}

	saveAnswers(trainingId: string, employeeId: string, answers: Record<string, string[]>) {
		return this.act(trainingId, employeeId, (p) => (p.open ? { ...p, open: { ...p.open, answers } } : p));
	}

	/** Scores the open test and records the attempt; returns it */
	submitTest(trainingId: string, employeeId: string): Attempt | undefined {
		const t = trainingStore.byId(trainingId);
		const open = this.get(trainingId, employeeId).open;
		if (!t || t.kind !== 'elearning' || !open) return;
		const attempt = scoreAttempt(t, open.kind, open.qids, open.answers, nowIso());
		this.act(trainingId, employeeId, (p) => ({ ...p, open: undefined, attempts: [...p.attempts, attempt] }));
		return attempt;
	}

	/** D11: release a final result waiting for verification; completion, certificate and points follow */
	verifyAttempt(trainingId: string, employeeId: string, at: string) {
		const a = this.get(trainingId, employeeId).attempts.find((x) => x.at === at && x.verified === false);
		if (!a) return;
		this.act(trainingId, employeeId, (p) => ({ ...p, attempts: p.attempts.map((x) => (x.at === at ? { ...x, verified: true } : x)) }));
		trainingStore.logHistory(trainingId, `Result verified · ${employeeById(employeeId)?.name ?? employeeId} · ${Math.round((a.marks / a.total) * 100)}%`, ACTOR);
	}

	/** D11: void a final result waiting for verification; the attempt is given back and the learner sees why */
	returnAttempt(trainingId: string, employeeId: string, at: string, reason: string) {
		if (!reason.trim() || !this.get(trainingId, employeeId).attempts.some((x) => x.at === at && x.verified === false)) return;
		this.act(trainingId, employeeId, (p) => ({ ...p, attempts: p.attempts.filter((x) => x.at !== at), returned: [...(p.returned ?? []), { at: nowIso(), reason: reason.trim() }] }));
		trainingStore.logHistory(trainingId, `Result returned · ${employeeById(employeeId)?.name ?? employeeId} · ${reason.trim()}`, ACTOR);
	}

	/** An approved request for another final-test attempt */
	grantAttempt(trainingId: string, employeeId: string) {
		const k = progressKey(trainingId, employeeId);
		const p = $state.snapshot(this.records[k] ?? notStarted(trainingId, employeeId)) as Progress;
		this.records[k] = { ...p, extraAttempts: p.extraAttempts + 1 };
		this.save();
	}

	/** Testing aid: the person's e-learning courses start over (lessons, checks, tests, feedback) */
	resetPerson(employeeId: string) {
		const byId = new Map(trainingStore.trainings.map((t) => [t.id, t]));
		for (const [k, p] of Object.entries(this.records))
			if (p.employeeId === employeeId && byId.get(p.trainingId)?.kind === 'elearning') this.records[k] = { ...notStarted(p.trainingId, employeeId), live: true };
		this.save();
	}

	/** Demo states (ld-map-demo-states): writes a record as given */
	put(p: Progress) {
		this.records[progressKey(p.trainingId, p.employeeId)] = p;
		this.save();
	}

	/** Dev simulator: regenerate every record from scratch */
	reset() {
		this.records = {};
		this.week = 0;
		this.ensure();
	}
}

export const progressStore = new ProgressStore();
