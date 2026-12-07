// Learning Overview figures (FDD-02 FR-10.1-10.4, FR-4.4/4.5). Pure: trainings, records, employees and today in, numbers out.
import { diffDays } from '../../offboardingDates';
import { DEPARTMENTS, employeeById, type Employee } from '../employees';
import type { ElearningCourse, IltTraining, Training } from '../training/types';
import type { AttendanceSheet, Mark } from '../attendance/types';
import type { Certificate } from '../certificates/types';
import { pointsEarned, pointsLeaderboard } from './points';
import { examQuestions, needsFinal } from './simulate';
import { notStarted, progressKey, type Attempt, type Progress, type ProgressStatus } from './types';

export interface Enrollment {
	t: Training;
	e: Employee;
	p: Progress;
}

export interface Data {
	trainings: Training[];
	records: Record<string, Progress>;
	employees: Employee[];
	today: string;
}

const live = (t: Training) => t.status === 'published' || t.status === 'archived';
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
export const pctOf = (a: Pick<Attempt, 'marks' | 'total'>) => (a.total ? (a.marks / a.total) * 100 : 0);
const finals = (p: Progress) => p.attempts.filter((a) => a.kind === 'final');
const best = (p: Progress) => (finals(p).length ? Math.max(...finals(p).map(pctOf)) : null);

export function enrollments(d: Data): Enrollment[] {
	const out: Enrollment[] = [];
	for (const t of d.trainings.filter(live))
		for (const id of t.participants) {
			const e = employeeById(id, d.employees);
			if (e) out.push({ t, e, p: d.records[progressKey(t.id, id)] ?? notStarted(t.id, id) });
		}
	return out;
}

/** A person's own finish date (an approved extension) replaces the training's */
export const dueOf = (x: Enrollment) => x.p.endDate ?? x.t.audience.endDate;
export const isOverdue = (x: Enrollment, today: string) => x.p.status !== 'completed' && !!dueOf(x) && dueOf(x) < today;

/** Hours a learner has put in: e-learning by progress, live training by sessions attended */
export const manHours = (x: Enrollment) => (x.t.kind === 'elearning' ? (x.t.durationHours * x.p.pct) / 100 : x.p.attended * x.t.sessionHours);

function passRate(attempts: Attempt[]) {
	return attempts.length ? (attempts.filter((a) => a.passed).length / attempts.length) * 100 : null;
}

// --- Hero and attention -------------------------------------------------------------------------

export function heroFigures(d: Data) {
	const all = enrollments(d);
	const attempts = all.flatMap((x) => finals(x.p));
	return {
		enrolled: new Set(all.map((x) => x.e.id)).size,
		active: all.filter((x) => x.p.status === 'in-progress').length,
		completed: all.filter((x) => x.p.status === 'completed').length,
		avgPct: Math.round(avg(all.map((x) => x.p.pct))),
		passRate: passRate(attempts),
		overdue: all.filter((x) => isOverdue(x, d.today)).length,
		manHours: Math.round(all.reduce((n, x) => n + manHours(x), 0))
	};
}

/** Monthly series for trend charts (ld-overview-redesign): the last `months` calendar months up to today's, oldest first.
 *  started/completed: records whose start or completion fell in the month. enrolled: people in trainings that had begun
 *  by the month's end. completionPct: completed by the month's end over those enrollments. passRate: final attempts taken
 *  that month (null when none). overdue: enrollments past their finish date and not completed at the month's end. */
export function monthly(d: Data, months = 12) {
	const all = enrollments(d);
	const [y, m] = d.today.slice(0, 7).split('-').map(Number);
	return Array.from({ length: months }, (_, i) => {
		const dt = new Date(Date.UTC(y, m - 1 - (months - 1 - i), 1));
		const key = dt.toISOString().slice(0, 7);
		const end = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
		const cut = end < d.today ? end : d.today;
		const begun = all.filter((x) => (x.t.audience.startDate || x.p.startedAt || cut) <= cut);
		const doneBy = (x: Enrollment) => !!x.p.completedAt && x.p.completedAt.slice(0, 10) <= cut;
		const tries = all.flatMap((x) => finals(x.p)).filter((a) => a.at.slice(0, 7) === key);
		return {
			month: key,
			label: dt.toLocaleString('en', { month: 'short', timeZone: 'UTC' }),
			started: all.filter((x) => x.p.startedAt?.slice(0, 7) === key).length,
			completed: all.filter((x) => x.p.completedAt?.slice(0, 7) === key).length,
			enrolled: new Set(begun.map((x) => x.e.id)).size,
			completionPct: begun.length ? Math.round((begun.filter(doneBy).length / begun.length) * 100) : 0,
			passRate: tries.length ? Math.round((tries.filter((a) => a.passed).length / tries.length) * 100) : null,
			overdue: begun.filter((x) => !doneBy(x) && !!dueOf(x) && dueOf(x) < cut).length
		};
	});
}
export type Month = ReturnType<typeof monthly>[number];

/** Change between the last two months of a series (null when either is missing) */
export function delta(series: (number | null)[]) {
	const [a, b] = series.slice(-2);
	return a === null || b === null || a === undefined || b === undefined ? null : b - a;
}

export interface AttentionRow {
	id: string;
	kind: 'overdue' | 'behind' | 'lowpass';
	trainingId: string;
	title: string;
	text: string;
}

export function attention(d: Data): AttentionRow[] {
	const all = enrollments(d);
	const out: AttentionRow[] = [];
	for (const t of d.trainings.filter(live)) {
		const mine = all.filter((x) => x.t.id === t.id);
		if (!mine.length) continue;
		const late = mine.filter((x) => isOverdue(x, d.today)).length;
		if (late) out.push({ id: `o-${t.id}`, kind: 'overdue', trainingId: t.id, title: `${late} overdue · ${t.title}`, text: 'The finish date has passed and they have not completed it.' });
		const end = t.audience.endDate;
		const done = mine.filter((x) => x.p.status === 'completed').length / mine.length;
		if (t.status === 'published' && end && end >= d.today && diffDays(d.today, end) <= 7 && done < 0.5)
			out.push({ id: `b-${t.id}`, kind: 'behind', trainingId: t.id, title: `Behind schedule · ${t.title}`, text: `${Math.round(done * 100)}% completed, finishing in ${diffDays(d.today, end)} days.` });
		const rate = passRate(mine.flatMap((x) => finals(x.p)));
		if (rate !== null && mine.flatMap((x) => finals(x.p)).length >= 3 && rate < 60)
			out.push({ id: `p-${t.id}`, kind: 'lowpass', trainingId: t.id, title: `Low pass rate · ${t.title}`, text: `${Math.round(rate)}% of final attempts passed.` });
	}
	return out;
}

// --- Overview tab -----------------------------------------------------------------------------

export function statusSnapshot(d: Data): Record<ProgressStatus, number> {
	const all = enrollments(d);
	return {
		completed: all.filter((x) => x.p.status === 'completed').length,
		'in-progress': all.filter((x) => x.p.status === 'in-progress').length,
		'not-started': all.filter((x) => x.p.status === 'not-started').length
	};
}

/** Average progress or total man-hours per department (departments without enrollments are left out) */
export function byDepartment(d: Data, measure: 'pct' | 'hours') {
	const all = enrollments(d);
	return DEPARTMENTS.map((dept) => {
		const mine = all.filter((x) => x.e.department === dept);
		return { label: dept, value: measure === 'pct' ? Math.round(avg(mine.map((x) => x.p.pct))) : Math.round(mine.reduce((n, x) => n + manHours(x), 0)), n: mine.length };
	}).filter((r) => r.n > 0);
}

export function operations(d: Data) {
	const courses = d.trainings.filter((t) => t.kind === 'elearning');
	const liveSessions = d.trainings.filter((t): t is IltTraining => t.kind === 'ilt' && t.status === 'published').flatMap((t) => t.sessions.map((s) => ({ t, s })));
	return {
		courses: courses.length,
		published: courses.filter((t) => t.status === 'published').length,
		pending: courses.filter((t) => t.status === 'pending').length,
		liveTrainings: d.trainings.filter((t) => t.kind === 'ilt').length,
		upcoming: liveSessions
			.filter(({ s }) => s.date && s.date >= d.today && diffDays(d.today, s.date) <= 30)
			.sort((a, b) => a.s.date.localeCompare(b.s.date))
	};
}

// --- Courses tab --------------------------------------------------------------------------------

export function courseRows(d: Data) {
	const all = enrollments(d);
	return d.trainings.filter(live).map((t) => {
		const mine = all.filter((x) => x.t.id === t.id);
		const bests = mine.map((x) => best(x.p)).filter((b): b is number => b !== null);
		return {
			t,
			enrolled: mine.length,
			completed: mine.filter((x) => x.p.status === 'completed').length,
			inProgress: mine.filter((x) => x.p.status === 'in-progress').length,
			notStarted: mine.filter((x) => x.p.status === 'not-started').length,
			avgPct: Math.round(avg(mine.map((x) => x.p.pct))),
			avgScore: bests.length ? Math.round(avg(bests)) : null,
			overdue: mine.filter((x) => isOverdue(x, d.today)).length
		};
	});
}

/** Marks in 10% bands: index 0 = 0-9%, 9 = 90-100% */
export function bands(attempts: Attempt[]) {
	const out = Array(10).fill(0) as number[];
	for (const a of attempts) out[Math.min(9, Math.floor(pctOf(a) / 10))]++;
	return out;
}

/** Correct rate per question in exam order (questions nobody answered are left out) */
export function questionRates(c: ElearningCourse, attempts: Attempt[]) {
	return examQuestions(c)
		.map((q) => {
			const seen = attempts.filter((a) => q.id in a.answers);
			return { q, c, rate: seen.length ? (seen.filter((a) => a.answers[q.id] === 'correct').length / seen.length) * 100 : null, n: seen.length };
		})
		.filter((r): r is typeof r & { rate: number } => r.rate !== null);
}

/** The hardest questions first */
export const hardest = (c: ElearningCourse, attempts: Attempt[], limit: number) => questionRates(c, attempts).sort((a, b) => a.rate - b.rate).slice(0, limit);

export function courseAnalytics(d: Data, trainingId: string) {
	const t = d.trainings.find((x) => x.id === trainingId);
	if (!t) return null;
	const mine = enrollments(d).filter((x) => x.t.id === trainingId);
	const people = mine.map((x) => ({ ...x, attempts: finals(x.p).length, best: best(x.p), overdue: isOverdue(x, d.today) }));
	if (!needsFinal(t)) return { t, people, exam: null };
	const attempts = mine.flatMap((x) => finals(x.p));
	const outcomes = { correct: 0, wrong: 0, skipped: 0 };
	for (const a of attempts) for (const o of Object.values(a.answers)) outcomes[o]++;
	const tried = mine.filter((x) => finals(x.p).length);
	return {
		t,
		people,
		exam: {
			attempts: attempts.length,
			passRate: passRate(attempts),
			passed: attempts.filter((a) => a.passed).length,
			failed: attempts.filter((a) => !a.passed).length,
			outcomes,
			bands: bands(attempts),
			hardest: hardest(t, attempts, 5),
			questions: questionRates(t, attempts),
			passPct: t.assessment?.passPct ?? 60,
			firstAvg: tried.length ? Math.round(avg(tried.map((x) => pctOf(finals(x.p)[0])))) : null,
			latestAvg: tried.length ? Math.round(avg(tried.map((x) => pctOf(finals(x.p).at(-1)!)))) : null
		}
	};
}

// --- Assessments tab ----------------------------------------------------------------------------

export function assessmentSummary(d: Data) {
	const all = enrollments(d);
	const courses = d.trainings.filter(live).filter(needsFinal);
	const attempts = all.flatMap((x) => finals(x.p));
	return {
		attempts: attempts.length,
		passRate: passRate(attempts),
		avgScore: attempts.length ? Math.round(avg(attempts.map(pctOf))) : null,
		bands: bands(attempts),
		perCourse: courses
			.map((c) => {
				const a = all.filter((x) => x.t.id === c.id).flatMap((x) => finals(x.p));
				return { id: c.id, label: c.title, value: passRate(a), n: a.length };
			})
			.filter((r) => r.n > 0),
		hardest: courses
			.flatMap((c) =>
				hardest(
					c,
					all.filter((x) => x.t.id === c.id).flatMap((x) => finals(x.p)),
					Infinity
				)
			)
			.sort((a, b) => a.rate - b.rate)
			.slice(0, 10)
	};
}

// --- People tab ---------------------------------------------------------------------------------

export interface PeopleFilters {
	department: string;
	employmentType: string;
	designation: string;
	/** '' | a progress status | 'overdue' */
	status: string;
	trainingId: string;
	/** Trainings whose window starts within this range */
	from: string;
	to: string;
	/** Name or employee ID, any part, any case */
	q: string;
}

export const NO_FILTERS: PeopleFilters = { department: '', employmentType: '', designation: '', status: '', trainingId: '', from: '', to: '', q: '' };

export function peopleRows(d: Data, f: PeopleFilters) {
	const inRange = (x: Enrollment) => {
		const s = x.t.audience.startDate;
		return (!f.from || (!!s && s >= f.from)) && (!f.to || (!!s && s <= f.to)) && (!f.trainingId || x.t.id === f.trainingId);
	};
	const matches = (x: Enrollment) => !f.status || (f.status === 'overdue' ? isOverdue(x, d.today) : x.p.status === f.status);
	const all = enrollments(d).filter(inRange);
	const q = f.q.trim().toLowerCase();
	return d.employees
		.filter((e) => (!f.department || e.department === f.department) && (!f.employmentType || e.employmentType === f.employmentType) && (!f.designation || e.designation === f.designation))
		.filter((e) => !q || e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q))
		.map((e) => {
			const mine = all.filter((x) => x.e.id === e.id);
			const bests = mine.map((x) => best(x.p)).filter((b): b is number => b !== null);
			return {
				e,
				enrolled: mine.length,
				completed: mine.filter((x) => x.p.status === 'completed').length,
				avgPct: Math.round(avg(mine.map((x) => x.p.pct))),
				avgBest: bests.length ? Math.round(avg(bests)) : null,
				overdue: mine.filter((x) => isOverdue(x, d.today)).length,
				hit: mine.some(matches)
			};
		})
		.filter((r) => r.enrolled > 0 && r.hit);
}

/** RFC 4180-style CSV: fields with commas, quotes or line breaks are quoted */
export function toCsv(header: string[], rows: (string | number | null)[][]): string {
	const cell = (v: string | number | null) => {
		const s = v === null ? '' : String(v);
		return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
	};
	return [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}

// --- Guided view: the learning journey and plain-language insights -----------------------------

/** Enrolled -> started -> halfway -> completed (-> passed when any course has a final) */
export function journey(d: Data) {
	const all = enrollments(d);
	const stages = [
		{ label: 'Enrolled', value: all.length },
		{ label: 'Started', value: all.filter((x) => x.p.status !== 'not-started').length },
		{ label: 'Halfway', value: all.filter((x) => x.p.pct >= 50).length },
		{ label: 'Completed', value: all.filter((x) => x.p.status === 'completed').length }
	];
	const examined = all.filter((x) => needsFinal(x.t));
	if (examined.length) stages.push({ label: 'Passed final', value: examined.filter((x) => finals(x.p).some((a) => a.passed)).length });
	return stages;
}

export interface Insight {
	tone: 'good' | 'warn' | 'bad' | 'info';
	/** Short tile label, e.g. "Overdue" */
	label: string;
	/** The big figure, e.g. "5" or "+21 pts" */
	value: string;
	/** One line under the figure */
	caption: string;
	/** A tiny visual for the tile */
	viz?: { kind: 'ring'; pct: number } | { kind: 'columns'; values: { label: string; value: number }[]; highlight: string } | { kind: 'delta'; from: number; to: number };
	/** Query string for the overview page, such as `tab=people&department=Sales` */
	link?: string;
	linkLabel?: string;
}

/** Up to four headline tiles a manager can act on, most urgent first */
export function insights(d: Data): Insight[] {
	const all = enrollments(d);
	if (!all.length) return [{ tone: 'info', label: 'Enrollments', value: '0', caption: 'Launch a training with people to see how learning is going.' }];
	const out: Insight[] = [];
	const rows = courseRows(d);
	const overdue = rows.reduce((n, r) => n + r.overdue, 0);
	const worst = rows.filter((r) => r.overdue).sort((a, b) => b.overdue - a.overdue)[0];
	out.push(
		worst
			? { tone: 'bad', label: 'Overdue', value: String(overdue), caption: `Most on ${worst.t.title} (${worst.overdue})`, viz: { kind: 'ring', pct: (overdue / all.length) * 100 }, link: `tab=people&status=overdue&training=${worst.t.id}`, linkLabel: 'See who' }
			: { tone: 'good', label: 'Overdue', value: '0', caption: 'Everyone is within their finish date', viz: { kind: 'ring', pct: 0 } }
	);
	const depts = byDepartment(d, 'pct').filter((r) => r.n >= 2).sort((a, b) => b.value - a.value);
	if (depts.length >= 2) {
		const top = depts[0];
		const low = depts.at(-1)!;
		out.push({ tone: 'good', label: 'Leading department', value: `${top.value}%`, caption: `${top.label} leads; ${low.label} trails at ${low.value}%`, viz: { kind: 'columns', values: depts.map((r) => ({ label: r.label, value: r.value })), highlight: top.label }, link: `tab=people&department=${encodeURIComponent(low.label)}`, linkLabel: `Look at ${low.label}` });
	}
	const idle = all.filter((x) => x.p.status === 'not-started').length;
	out.push({ tone: idle ? 'warn' : 'good', label: 'Not started', value: String(idle), caption: `${Math.round((idle / all.length) * 100)}% of ${all.length} enrollments`, viz: { kind: 'ring', pct: (idle / all.length) * 100 }, link: idle ? 'tab=people&status=not-started' : undefined, linkLabel: 'Nudge them' });
	const lift = d.trainings
		.filter(live)
		.map((t) => ({ t, x: courseAnalytics(d, t.id)?.exam }))
		.filter((r) => r.x && r.x.firstAvg !== null && r.x.latestAvg !== null)
		.sort((a, b) => b.x!.latestAvg! - b.x!.firstAvg! - (a.x!.latestAvg! - a.x!.firstAvg!))[0];
	if (lift?.x) {
		const gain = lift.x.latestAvg! - lift.x.firstAvg!;
		out.push({ tone: gain > 0 ? 'good' : 'bad', label: 'Retake effect', value: `${gain >= 0 ? '+' : ''}${gain} pts`, caption: lift.t.title, viz: { kind: 'delta', from: lift.x.firstAvg!, to: lift.x.latestAvg! }, link: `course=${lift.t.id}`, linkLabel: 'Open course' });
	} else {
		const hard = assessmentSummary(d).hardest[0];
		if (hard) out.push({ tone: 'warn', label: 'Hardest question', value: `${Math.round(hard.rate)}%`, caption: `correct · ${hard.c.title}`, viz: { kind: 'ring', pct: hard.rate }, link: `course=${hard.c.id}`, linkLabel: 'Review it' });
	}
	return out.slice(0, 4);
}

// --- Enrolled view on a training's edit page ---------------------------------------------------

type Marks = Record<string, Record<string, Mark>>;

/** One training's figures: status counts, averages, progress per department and, for live trainings, attendance per session */
export function enrolledFigures(d: Data, trainingId: string, marks: Marks = {}) {
	const a = courseAnalytics(d, trainingId);
	if (!a) return null;
	const { t, people } = a;
	const count = (s: ProgressStatus) => people.filter((r) => r.p.status === s).length;
	const bests = people.map((r) => r.best).filter((b): b is number => b !== null);
	const depts = [...new Set(people.map((r) => r.e.department))].map((label) => ({ label, value: Math.round(avg(people.filter((r) => r.e.department === label).map((r) => r.p.pct))), n: people.filter((r) => r.e.department === label).length }));
	return {
		t,
		people,
		exam: a.exam,
		status: { completed: count('completed'), 'in-progress': count('in-progress'), 'not-started': count('not-started') },
		avgPct: Math.round(avg(people.map((r) => r.p.pct))),
		avgBest: bests.length ? Math.round(avg(bests)) : null,
		overdue: people.filter((r) => r.overdue).length,
		depts,
		attendance:
			t.kind === 'ilt'
				? t.sessions.map((_, i) => {
						const m = Object.values(marks[String(i)] ?? {});
						return { session: i + 1, marked: m.length, rate: m.length ? Math.round((m.filter((x) => x !== 'absent').length / m.length) * 100) : null };
					})
				: []
	};
}

/** One person: their row here, their figures across L&D, their other trainings and, for a live training, their mark per session */
export function personProfile(d: Data, employeeId: string, trainingId: string, marks: Marks = {}) {
	const e = employeeById(employeeId, d.employees);
	if (!e) return null;
	const mine = enrollments(d).filter((x) => x.e.id === employeeId);
	const here = mine.find((x) => x.t.id === trainingId);
	const across = peopleRows(d, NO_FILTERS).find((r) => r.e.id === employeeId) ?? null;
	const t = d.trainings.find((x) => x.id === trainingId);
	return {
		e,
		here: here ? { ...here, attempts: finals(here.p), best: best(here.p), overdue: isOverdue(here, d.today) } : null,
		across,
		others: mine.filter((x) => x.t.id !== trainingId),
		sessionMarks: t?.kind === 'ilt' ? t.sessions.map((s, i) => ({ session: i + 1, date: s.date, mark: marks[String(i)]?.[employeeId] ?? null })) : []
	};
}

/** ld-admin-people-profiles: one person across L&D for the admin profile page. null figures do not apply (shown as a dash). */
export function learnerProfile(d: Data, employeeId: string, sheets: Record<string, AttendanceSheet> = {}, certificates: Certificate[] = []) {
	const e = employeeById(employeeId, d.employees);
	if (!e) return null;
	const mine = enrollments(d).filter((x) => x.e.id === employeeId);
	const year = d.today.slice(0, 4);
	const attempts = mine.flatMap((x) => finals(x.p));
	const attendance: Record<Mark, number> = { present: 0, late: 0, absent: 0 };
	for (const x of mine) if (x.t.kind === 'ilt') for (const s of Object.values(sheets[x.t.id]?.marks ?? {})) if (s[employeeId]) attendance[s[employeeId]]++;
	const marked = attendance.present + attendance.late + attendance.absent;
	const pre = (p: Progress) => p.attempts.find((a) => a.kind === 'pre');
	return {
		e,
		figures: {
			yearPoints: pointsEarned(mine, year),
			allPoints: pointsEarned(mine),
			rank: pointsLeaderboard(d, { year }).find((r) => r.employeeId === employeeId)?.rank ?? null,
			enrolled: mine.length,
			completed: mine.filter((x) => x.p.status === 'completed').length,
			inProgress: mine.filter((x) => x.p.status === 'in-progress').length,
			overdue: mine.filter((x) => isOverdue(x, d.today)).length,
			avgPct: mine.length ? Math.round(avg(mine.map((x) => x.p.pct))) : null,
			passRate: passRate(attempts),
			attendanceRate: marked ? Math.round(((attendance.present + attendance.late) / marked) * 100) : null,
			manHours: Math.round(mine.reduce((n, x) => n + manHours(x), 0))
		},
		attendance,
		rows: mine.map((x) => ({
			...x,
			overdue: isOverdue(x, d.today),
			attempts: finals(x.p).length,
			best: best(x.p),
			pre: pre(x.p) ? pctOf(pre(x.p)!) : null,
			points: pointsEarned([x])
		})),
		certificates: certificates.filter((c) => c.employeeId === employeeId && c.status === 'issued')
	};
}
