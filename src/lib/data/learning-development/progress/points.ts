// Points, Learning KPI and leaderboards (FDD-02 FR-8.4 to 8.6; design D7; ld-admin-people-profiles). Derived from progress, nothing stored. Pure.
import { pointsOf, QUIZ_POINTS, TEST_POINTS } from '../training/types';
import { enrollments, pctOf, type Data, type Enrollment } from './metrics';
import { goLive } from './learner';
import { needsFinal } from './simulate';

/**
 * E-learning only: each module quiz passed, the first released final pass and completion, each dated when earned.
 * A simulated record counts the quizzes of modules it has finished, as it would on going live.
 * A quiz pass without a date (older records) is dated when the course was started.
 */
export function credits(x: Enrollment): { pts: number; at: string }[] {
	if (x.t.kind !== 'elearning') return [];
	const p = x.p.live ? x.p : goLive(x.t, x.p, x.p.startedAt ?? '');
	const out = Object.values(p.quizzes)
		.filter((q) => q.passed)
		.map((q) => ({ pts: QUIZ_POINTS, at: q.passedAt || x.p.startedAt || '' }));
	const pass = x.p.attempts.find((a) => a.kind === 'final' && a.passed && a.verified !== false);
	if (pass) out.push({ pts: TEST_POINTS, at: pass.at });
	if (x.p.status === 'completed') out.push({ pts: pointsOf(x.t), at: x.p.completedAt ?? '' });
	return out;
}

const yearOf = (iso?: string) => (iso ? iso.slice(0, 4) : '');

/** Points earned, in one year when given */
export function pointsEarned(mine: Enrollment[], year?: string): number {
	return mine.flatMap(credits).reduce((n, c) => n + (!year || yearOf(c.at) === year ? c.pts : 0), 0);
}

/**
 * FR-8.6: progress % and points for the current year and all time. A course counts in the year its window
 * starts (or it was completed, when it has no window); points count in the year they were earned.
 */
export function learningKpi(mine: Enrollment[], today: string) {
	const year = yearOf(today);
	const thisYear = mine.filter((x) => yearOf(x.t.audience.startDate || x.p.completedAt || today) === year);
	const avg = (xs: Enrollment[]) => (xs.length ? Math.round(xs.reduce((n, x) => n + x.p.pct, 0) / xs.length) : 0);
	return { year, yearPct: avg(thisYear), yearPoints: pointsEarned(mine, year), allPct: avg(mine), allPoints: pointsEarned(mine) };
}

export interface PointsRow {
	rank: number;
	employeeId: string;
	name: string;
	department: string;
	points: number;
}

/** Everyone by points earned (in one year and department when given), highest first, ties by name; nobody with 0 */
export function pointsLeaderboard(d: Data, f: { year?: string; department?: string } = {}): PointsRow[] {
	const by = new Map<string, Enrollment[]>();
	for (const x of enrollments(d)) if (!f.department || x.e.department === f.department) by.set(x.e.id, [...(by.get(x.e.id) ?? []), x]);
	return [...by.values()]
		.map((mine) => ({ employeeId: mine[0].e.id, name: mine[0].e.name, department: mine[0].e.department, points: pointsEarned(mine, f.year) }))
		.filter((r) => r.points > 0)
		.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
		.map((r, i) => ({ ...r, rank: i + 1 }));
}

export interface LeaderRow {
	rank: number;
	employeeId: string;
	name: string;
	department: string;
	/** Best final-test %, or progress % when the course has no final test */
	score: number;
	completedAt?: string;
}

/** FR-8.5: one course's learners by best final score (or progress), earlier completion first on a tie */
export function leaderboard(d: Data, trainingId: string): LeaderRow[] {
	const rows = enrollments(d)
		.filter((x) => x.t.id === trainingId)
		.map((x) => {
			const finals = x.p.attempts.filter((a) => a.kind === 'final');
			const score = needsFinal(x.t) ? (finals.length ? Math.round(Math.max(...finals.map(pctOf))) : 0) : x.p.pct;
			return { employeeId: x.e.id, name: x.e.name, department: x.e.department, score, completedAt: x.p.completedAt };
		})
		.sort((a, b) => b.score - a.score || (a.completedAt ?? '9999').localeCompare(b.completedAt ?? '9999') || a.name.localeCompare(b.name));
	return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}
