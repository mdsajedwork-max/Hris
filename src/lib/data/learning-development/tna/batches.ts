// Planning batches from a closed cycle's approved demand (ld-tna-batches; LMS_TNA_Workflow_Plan §6): the pool of approved lines per
// course, priority, filling with a waitlist, the minimum batch size, the date window and per-course counts.
import { formatDate } from '../../offboardingDates';
import { lineKey } from './admin';
import { trainingOf } from './cycle';
import { MIN_BATCH, type Batch, type Cycle, type Mdp, type MdpLine, type MdpSnapshot } from './types';

/** One approved line with what planning needs from its MDP */
export interface PoolLine {
	ref: string;
	mdpId: string;
	employeeId: string;
	line: MdpLine;
	snapshot: MdpSnapshot;
	submittedAt: string;
}

export const refOf = (m: Mdp, l: MdpLine) => `${m.id}/${l.id}`;
export const courseKeyOf = (c: Cycle, l: MdpLine) => (l.category === 'Additional' ? `new:${lineKey(c, l).key.replace(/^add:/, '')}` : lineKey(c, l).key);

/** Every line of a course in the cycle (any status), with its MDP's record */
export function linesOfCourse(c: Cycle, mdps: Mdp[], courseKey: string): PoolLine[] {
	const out: PoolLine[] = [];
	for (const m of mdps) {
		if (m.cycleId !== c.id || !m.snapshot) continue;
		for (const l of m.lines) if (courseKeyOf(c, l) === courseKey) out.push({ ref: refOf(m, l), mdpId: m.id, employeeId: m.employeeId, line: l, snapshot: m.snapshot, submittedAt: m.submittedAt ?? '' });
	}
	return out;
}

/** The approved lines of a course not yet placed in a batch */
export const pool = (c: Cycle, mdps: Mdp[], courseKey: string) => linesOfCourse(c, mdps, courseKey).filter((p) => p.line.status === 'HR Approved');

const RANK = { Supervisor: 0, HR: 1, Self: 2 } as const;
/** Supervisor-added first, then HR, then the employee's own; then earliest submit; then staff ID (doc §6) */
export const priority = (a: PoolLine, b: PoolLine) => RANK[a.line.source] - RANK[b.line.source] || a.submittedAt.localeCompare(b.submittedAt) || a.employeeId.localeCompare(b.employeeId);

/** Each ticked list must hold the person's value as recorded on the MDP; empty lists don't limit */
export const matches = (a: Batch['audience'], s: MdpSnapshot) =>
	(!a.levels.length || a.levels.includes(s.levelId)) && (!a.clusters.length || (!!s.clusterId && a.clusters.includes(s.clusterId))) && (!a.locations.length || a.locations.includes(s.location)) && (!a.businesses.length || a.businesses.includes(s.business));

/**
 * Who a batch takes: people on earlier waitlists first (in their order), then the pool by priority; each person once,
 * up to capacity, the rest of the matching lines on its waitlist
 */
export function fill(audience: Batch['audience'], capacity: number, available: PoolLine[], earlierWaitlists: string[]): { placed: string[]; waitlist: string[] } {
	const byRef = new Map(available.map((p) => [p.ref, p]));
	const fromWait = earlierWaitlists.map((r) => byRef.get(r)).filter((p): p is PoolLine => !!p && matches(audience, p.snapshot));
	const rest = available.filter((p) => matches(audience, p.snapshot) && !fromWait.includes(p)).sort(priority);
	const seen = new Set<string>();
	const order = [...fromWait, ...rest].filter((p) => !seen.has(p.employeeId) && seen.add(p.employeeId));
	return { placed: order.slice(0, capacity).map((p) => p.ref), waitlist: order.slice(capacity).map((p) => p.ref) };
}

export const minOf = (c: Cycle) => c.minBatch ?? MIN_BATCH;
export const belowMinimum = (b: Batch, min: number) => b.delivery === 'in-person' && b.placed.length < min;

/** What Create training starts from (ld-tna-batches; trainer and venue: ld-tna-admin-notices): the course's folder and title, the placed people as one pick, the dates, delivery, trainer and venue */
export function batchPrefill(b: Batch, c: Cycle | undefined, mdps: Mdp[]) {
	const o = c?.offerings.find((x) => x.courseId === b.courseKey);
	return {
		title: b.title,
		objective: '',
		people: { label: `Batch: ${b.title}`, ids: b.placed.map((r) => mdps.find((m) => m.id === r.split('/')[0])?.employeeId ?? '').filter(Boolean) },
		place: o && { categoryId: o.path.categoryId, subCategoryId: o.path.subId, typeId: o.typeId },
		window: { startDate: b.startDate, endDate: b.endDate },
		online: b.delivery === 'online',
		trainer: b.trainer,
		venue: b.delivery === 'in-person' ? b.venue : undefined
	};
}

/** Batches run within the cycle's training period (ld-tna-period-budget) */
export function dateError(c: Cycle, start: string, end: string): string | null {
	const { from, to } = trainingOf(c);
	if (!start || !end) return 'Choose the start and end dates';
	if (start < from || end > to) return `Dates must fall between ${formatDate(from)} and ${formatDate(to)}`;
	if (end < start) return "The end can't be before the start";
	return null;
}

export interface CourseRow {
	key: string;
	title: string;
	approved: number;
	placed: number;
	enrolled: number;
	waitlisted: number;
	deferred: number;
	toPlace: number;
	batches: Batch[];
}

/** Every course with approved demand, largest first: approved (incl. placed and enrolled), placed, enrolled, waitlisted, deferred, still to place */
export function courseSummary(c: Cycle, mdps: Mdp[], batches: Batch[]): CourseRow[] {
	const rows = new Map<string, CourseRow>();
	for (const m of mdps) {
		if (m.cycleId !== c.id || !m.snapshot) continue;
		for (const l of m.lines) {
			if (!['HR Approved', 'Scheduled', 'Enrolled', 'Completed', 'No-show', 'Deferred'].includes(l.status)) continue;
			const key = courseKeyOf(c, l);
			const r = rows.get(key) ?? rows.set(key, { key, title: lineKey(c, l).title, approved: 0, placed: 0, enrolled: 0, waitlisted: 0, deferred: 0, toPlace: 0, batches: [] }).get(key)!;
			if (l.status === 'Deferred') r.deferred++;
			else {
				r.approved++;
				if (l.status === 'Scheduled') r.placed++;
				// Completed counts as enrolled; a No-show counts only as approved until HR re-batches it (ld-tna-delivery)
				if (l.status === 'Enrolled' || l.status === 'Completed') (r.placed++, r.enrolled++);
				if (l.status === 'HR Approved') r.toPlace++;
			}
		}
	}
	for (const b of batches.filter((x) => x.cycleId === c.id)) {
		const r = rows.get(b.courseKey);
		if (!r) continue;
		r.batches.push(b);
	}
	for (const r of rows.values()) {
		const waiting = new Set(r.batches.flatMap((b) => b.waitlist));
		r.waitlisted = pool(c, mdps, r.key).filter((p) => waiting.has(p.ref)).length;
	}
	return [...rows.values()].filter((r) => r.approved || r.deferred).sort((a, b) => b.approved - a.approved || a.title.localeCompare(b.title));
}
