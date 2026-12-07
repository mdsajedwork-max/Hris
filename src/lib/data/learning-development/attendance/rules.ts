// Pure attendance rules: which sessions can be marked, progress from attendance, CSV upload, and the hours report (FR-6.3, FR-6.4).
import type { Employee } from '../employees';
import type { Progress } from '../progress/types';
import type { IltTraining, Training } from '../training/types';
import { counts, type AttendanceSheet, type Mark } from './types';

const isLiveIlt = (t: Training): t is IltTraining => t.kind === 'ilt' && (t.status === 'published' || t.status === 'archived');
export const liveTrainings = (ts: Training[]) => ts.filter(isLiveIlt);

/** Indexes of sessions dated today or earlier: the only ones that can be marked */
export const held = (t: IltTraining, today: string) => t.sessions.map((s, i) => (s.date && s.date <= today ? i : -1)).filter((i) => i >= 0);

/** Click order of a cell: not marked -> Present -> Late -> Absent -> not marked */
export function cycle(m?: Mark): Mark | null {
	return !m ? 'present' : m === 'present' ? 'late' : m === 'late' ? 'absent' : null;
}

export const markOf = (sheet: AttendanceSheet | undefined, session: number, empId: string): Mark | undefined => sheet?.marks[String(session)]?.[empId];

/** Sessions this person attended (Present or Late), in session order */
export const attendedSessions = (t: IltTraining, sheet: AttendanceSheet | undefined, empId: string) => t.sessions.map((_, i) => i).filter((i) => counts(markOf(sheet, i, empId)));

/** A session counts as marked once anyone has a mark in it */
export const isMarked = (sheet: AttendanceSheet | undefined, session: number) => Object.keys(sheet?.marks[String(session)] ?? {}).length > 0;

/** One live training's attendance figures: rate over marked cells of held sessions (null when none), people who attended every session, rate per held session */
export function trainingFigures(t: IltTraining, sheet: AttendanceSheet | undefined, today: string) {
	const h = held(t, today);
	const cells = h.flatMap((i) => t.participants.map((id) => markOf(sheet, i, id))).filter((m): m is Mark => !!m);
	const rateOf = (ms: (Mark | undefined)[]) => {
		const m = ms.filter(Boolean);
		return m.length ? Math.round((m.filter(counts).length / m.length) * 100) : null;
	};
	return {
		held: h.length,
		marked: h.filter((i) => isMarked(sheet, i)).length,
		rate: rateOf(cells),
		completed: t.participants.filter((id) => attendedSessions(t, sheet, id).length >= t.sessionCount).length,
		perSession: t.sessions.map((_, i) => ({ session: i + 1, held: h.includes(i), rate: rateOf(t.participants.map((id) => markOf(sheet, i, id))), marked: t.participants.filter((id) => markOf(sheet, i, id)).length }))
	};
}

/**
 * Progress from attendance: attended = sessions Present or Late; progress = attended out of all sessions;
 * Completed when every session is attended, dated at the last one, and for an assessed training only with a Pass (ld-tna-delivery).
 * Assessment attempts are kept.
 */
export function progressFromAttendance(t: IltTraining, sheet: AttendanceSheet, empId: string, base: Progress): Progress {
	const went = attendedSessions(t, sheet, empId);
	const total = Math.max(t.sessionCount, 1);
	const done = went.length >= total && (!t.assessed || sheet.results?.[empId] === 'pass');
	const dateOf = (i: number) => t.sessions[i]?.date || undefined;
	return {
		...base,
		attended: went.length,
		pct: Math.min(100, Math.round((went.length / total) * 100)),
		status: !went.length ? 'not-started' : done ? 'completed' : 'in-progress',
		startedAt: went.length ? dateOf(went[0]) : undefined,
		completedAt: done ? dateOf(went[went.length - 1]) : undefined,
		lessonsDone: 0
	};
}

// --- CSV upload ---------------------------------------------------------------------------------

export interface AttendanceRow {
	empId: string;
	session: number;
	mark: Mark;
}

export interface UploadProblem {
	line: number;
	text: string;
	reason: string;
}

const MARKS: Record<string, Mark> = { present: 'present', p: 'present', late: 'late', l: 'late', absent: 'absent', a: 'absent' };

/** Rows of "employee ID, session number (1-based), status"; a header row is skipped. Problems are reported, not applied. */
export function parseAttendanceCsv(text: string, t: IltTraining, today: string): { rows: AttendanceRow[]; problems: UploadProblem[] } {
	const rows: AttendanceRow[] = [];
	const problems: UploadProblem[] = [];
	const open = new Set(held(t, today));
	text.split(/\r?\n/).forEach((raw, i) => {
		const line = raw.trim();
		if (!line) return;
		const [id = '', num = '', status = ''] = line.split(/[,;\t]/).map((c) => c.trim().replace(/^"|"$/g, ''));
		if (i === 0 && !/^\d+$/.test(num)) return; // header
		const session = Number(num) - 1;
		const mark = MARKS[status.toLowerCase()];
		const empId = id.toUpperCase();
		const problem = (reason: string) => problems.push({ line: i + 1, text: line, reason });
		if (!t.participants.includes(empId)) return problem('Not a participant');
		if (!Number.isInteger(session) || session < 0 || session >= t.sessions.length) return problem('No such session');
		if (!open.has(session)) return problem('Session not held yet');
		if (!mark) return problem('Unknown status (use present, late or absent)');
		rows.push({ empId, session, mark });
	});
	return { rows, problems };
}

/** A filled-in template: one row per participant per held session, status left empty */
export function templateCsv(t: IltTraining, today: string): string {
	const lines = ['Employee ID,Session,Status'];
	for (const i of held(t, today)) for (const id of t.participants) lines.push(`${id},${i + 1},`);
	return lines.join('\r\n');
}

// --- Hours report (FR-6.4) ----------------------------------------------------------------------

const internal = (t: IltTraining) => t.trainer?.source !== 'external';

export interface MonthRow {
	month: string;
	sessions: number;
	attendees: number;
	internalHours: number;
	externalHours: number;
}

/** Per month: sessions held, unique attendees, and attended man-hours split by internal and outside trainers */
export function monthRows(trainings: Training[], sheets: Record<string, AttendanceSheet>, today: string): MonthRow[] {
	const by = new Map<string, { sessions: number; people: Set<string>; internalHours: number; externalHours: number }>();
	for (const t of liveTrainings(trainings))
		for (const i of held(t, today)) {
			const month = t.sessions[i].date.slice(0, 7);
			const row = by.get(month) ?? { sessions: 0, people: new Set<string>(), internalHours: 0, externalHours: 0 };
			row.sessions++;
			const went = t.participants.filter((id) => counts(markOf(sheets[t.id], i, id)));
			went.forEach((id) => row.people.add(id));
			if (internal(t)) row.internalHours += went.length * t.sessionHours;
			else row.externalHours += went.length * t.sessionHours;
			by.set(month, row);
		}
	return [...by.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([month, r]) => ({ month, sessions: r.sessions, attendees: r.people.size, internalHours: r.internalHours, externalHours: r.externalHours }));
}

export interface PersonRow {
	e: Employee;
	sessions: number;
	hours: number;
}

/** Per person: sessions attended and hours, for everyone with at least one attended session */
export function personRows(trainings: Training[], sheets: Record<string, AttendanceSheet>, employees: Employee[]): PersonRow[] {
	const by = new Map<string, { sessions: number; hours: number }>();
	for (const t of liveTrainings(trainings))
		for (const id of t.participants) {
			const n = attendedSessions(t, sheets[t.id], id).length;
			if (!n) continue;
			const r = by.get(id) ?? { sessions: 0, hours: 0 };
			r.sessions += n;
			r.hours += n * t.sessionHours;
			by.set(id, r);
		}
	return employees.filter((e) => by.has(e.id)).map((e) => ({ e, ...by.get(e.id)! })).sort((a, b) => b.hours - a.hours);
}
