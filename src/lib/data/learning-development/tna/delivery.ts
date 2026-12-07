// Delivery and closure of TNA lines (ld-tna-delivery, doc §3 S5, §6 T9–T14): a line's outcome from its batch training's progress,
// effectiveness reviews due, in-app reminders, and the delivery report (TNA demand against what was delivered, man-hours, cost).
import { addCalendarDays, formatDate } from '../../offboardingDates';
import { employeeById } from '../employees';
import { toCsv } from '../progress/metrics';
import type { Progress } from '../progress/types';
import type { Training } from '../training/types';
import { lineKey } from './admin';
import { courseKeyOf } from './batches';
import { actualOf, plannedOf } from './budget';
import { EXPENSE_HEADS, type Batch, type Cycle, type ExpenseHead, type Mdp, type MdpLine } from './types';

export const REVIEW_DAYS = 30;
type TrainingOf = (id: string) => Training | undefined;
type ProgressOf = (trainingId: string, employeeId: string) => Progress | undefined;

/** The status an Enrolled or No-show line should have now; null when it stays as it is */
export function outcomeOf(l: MdpLine, t: Training | undefined, p: Progress | undefined, today: string): { status: 'Completed'; completedAt: string } | { status: 'Enrolled' | 'No-show' } | null {
	if (!t || (l.status !== 'Enrolled' && l.status !== 'No-show')) return null;
	if (p?.status === 'completed') return { status: 'Completed', completedAt: (p.completedAt ?? today).slice(0, 10) };
	const end = p?.endDate || t.audience.endDate;
	const want = end && end < today ? 'No-show' : 'Enrolled';
	return want === l.status ? null : { status: want };
}

/** The day a Completed line's effectiveness review falls due */
export const reviewDueOn = (l: MdpLine) => (l.completedAt ? addCalendarDays(l.completedAt.slice(0, 10), REVIEW_DAYS) : '');

/** Completed lines of the supervisor's people with no review, from 30 days after completion */
export const reviewsDue = (mdps: Mdp[], supervisorId: string, today: string) =>
	mdps.flatMap((m) => (m.snapshot?.supervisorId === supervisorId ? m.lines.filter((l) => l.status === 'Completed' && !l.review && reviewDueOn(l) && reviewDueOn(l) <= today).map((l) => ({ m, l })) : []));

export interface DeliveryReminder {
	kind: 'session' | 'review' | 'no-show' | 'enrolled';
	id: string;
	title: string;
	text: string;
	href: string;
}

/** In-app reminders for one person: their own and their team's sessions tomorrow, reviews due, team no-shows not yet re-batched,
 * and for 7 days the team's new enrolments (ld-tna-admin-notices) */
export function deliveryReminders(personId: string, mdps: Mdp[], batches: Batch[], trainingOf: TrainingOf, titleOf: (m: Mdp, l: MdpLine) => string, today: string): DeliveryReminder[] {
	const out: DeliveryReminder[] = [];
	const tomorrow = addCalendarDays(today, 1);
	const nameOf = (m: Mdp) => employeeById(m.employeeId)?.name ?? m.employeeId;
	const TEAM = '/learning-development/learn/mdp?tab=team';
	for (const m of mdps) {
		const own = m.employeeId === personId;
		const team = m.snapshot?.supervisorId === personId;
		if (!own && !team) continue;
		for (const l of m.lines) {
			if (l.status === 'Enrolled') {
				const b = batches.find((x) => x.trainingId && x.placed.includes(`${m.id}/${l.id}`));
				const tr = b?.trainingId ? trainingOf(b.trainingId) : undefined;
				const since = addCalendarDays(today, -7);
				const enrolled = b && m.log.find((e) => e.action === `Enrolled in ${b.title}` && e.at.slice(0, 10) >= since);
				if (team && tr && enrolled) {
					const first = tr.kind === 'ilt' ? tr.sessions.map((s) => s.date).filter(Boolean).sort()[0] : undefined;
					out.push({ kind: 'enrolled', id: `enrolled-${m.id}-${l.id}`, title: `${nameOf(m)} is enrolled in ${tr.title}`, text: first ? `First session ${formatDate(first)}` : 'Enrolled by HR', href: TEAM });
				}
				if (tr?.kind === 'ilt' && tr.sessions.some((s) => s.date === tomorrow))
					out.push({ kind: 'session', id: `session-${m.id}-${l.id}`, title: `Session tomorrow · ${tr.title}`, text: own ? 'Your training has a session tomorrow' : `${nameOf(m)} has a session tomorrow`, href: own ? `/learning-development/learn/courses/${tr.id}` : TEAM });
			}
			if (team && l.status === 'No-show' && !l.rebatched) out.push({ kind: 'no-show', id: `noshow-${m.id}-${l.id}`, title: `No-show · ${titleOf(m, l)}`, text: `${nameOf(m)} did not complete it`, href: TEAM });
		}
	}
	for (const { m, l } of reviewsDue(mdps, personId, today)) out.push({ kind: 'review', id: `review-${m.id}-${l.id}`, title: `Review due · ${titleOf(m, l)}`, text: `How has ${nameOf(m)} applied it?`, href: TEAM });
	return out;
}

// --- Delivery report ----------------------------------------------------------------------------

export interface DeliveryRow {
	key: string;
	title: string;
	approved: number;
	enrolled: number;
	completed: number;
	noShow: number;
	deferred: number;
	deliveredPct: number;
	manHours: number;
	/** From the batches' expense lines (ld-tna-period-budget) */
	plannedCost: number;
	actualCost: number;
	/** Some actual is recorded on its batches; otherwise the actual shows "Not recorded" */
	actualRecorded: boolean;
	heads: Partial<Record<ExpenseHead, { planned: number; actual: number }>>;
	perCompleted: number | null;
	avgFeedback: number | null;
	avgEffectiveness: number | null;
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((n, x) => n + x, 0) / xs.length) * 10) / 10 : null);
const ENROLLED: MdpLine['status'][] = ['Enrolled', 'Completed', 'No-show'];

function finish(r: Omit<DeliveryRow, 'deliveredPct' | 'perCompleted' | 'avgFeedback' | 'avgEffectiveness'>, fb: number[], eff: number[]): DeliveryRow {
	return { ...r, manHours: Math.round(r.manHours * 10) / 10, deliveredPct: r.approved ? Math.round((r.completed / r.approved) * 100) : 0, perCompleted: r.completed && r.actualRecorded ? Math.round(r.actualCost / r.completed) : null, avgFeedback: avg(fb), avgEffectiveness: avg(eff) };
}

/** Per course with approved demand: approved, enrolled, completed, no-show, deferred, delivered %, man-hours, cost and ratings; plus totals */
export function deliveryReport(c: Cycle, mdps: Mdp[], batches: Batch[], trainingOf: TrainingOf, progressOf: ProgressOf): { rows: DeliveryRow[]; total: DeliveryRow } {
	const rows = new Map<string, { r: Omit<DeliveryRow, 'deliveredPct' | 'perCompleted' | 'avgFeedback' | 'avgEffectiveness'>; fb: number[]; eff: number[] }>();
	const statusOf = new Map<string, MdpLine['status']>();
	for (const m of mdps) {
		if (m.cycleId !== c.id || !m.snapshot) continue;
		for (const l of m.lines) {
			statusOf.set(`${m.id}/${l.id}`, l.status);
			if (!['HR Approved', 'Scheduled', ...ENROLLED, 'Deferred'].includes(l.status)) continue;
			const key = courseKeyOf(c, l);
			const x = rows.get(key) ?? rows.set(key, { r: { key, title: lineKey(c, l).title, approved: 0, enrolled: 0, completed: 0, noShow: 0, deferred: 0, manHours: 0, plannedCost: 0, actualCost: 0, actualRecorded: false, heads: {} }, fb: [], eff: [] }).get(key)!;
			if (l.status === 'Deferred') x.r.deferred++;
			else x.r.approved++;
			if (ENROLLED.includes(l.status)) x.r.enrolled++;
			if (l.status === 'Completed') x.r.completed++;
			if (l.status === 'No-show') x.r.noShow++;
			if (l.review) x.eff.push(l.review.rating);
		}
	}
	for (const b of batches) {
		const x = b.cycleId === c.id ? rows.get(b.courseKey) : undefined;
		if (!x) continue;
		const p = plannedOf(b);
		const a = actualOf(b);
		x.r.plannedCost += p.total;
		x.r.actualCost += a.total ?? 0;
		x.r.actualRecorded ||= a.total !== null;
		for (const [h, n] of Object.entries(p.heads) as [ExpenseHead, number][]) (x.r.heads[h] ??= { planned: 0, actual: 0 }).planned += n;
		for (const [h, n] of Object.entries(a.heads) as [ExpenseHead, number][]) (x.r.heads[h] ??= { planned: 0, actual: 0 }).actual += n;
		const t = b.trainingId ? trainingOf(b.trainingId) : undefined;
		if (!t) continue;
		for (const id of t.participants) {
			const p = progressOf(t.id, id);
			if (!p) continue;
			x.r.manHours += t.kind === 'ilt' ? p.attended * t.sessionHours : (t.durationHours * p.pct) / 100;
			if (p.feedback) x.fb.push(p.feedback.rating);
		}
	}
	const list = [...rows.values()];
	const sum = (k: 'approved' | 'enrolled' | 'completed' | 'noShow' | 'deferred' | 'manHours' | 'plannedCost' | 'actualCost') => list.reduce((n, x) => n + x.r[k], 0);
	const heads: DeliveryRow['heads'] = {};
	for (const x of list) for (const [h, v] of Object.entries(x.r.heads) as [ExpenseHead, { planned: number; actual: number }][]) {
		const t = (heads[h] ??= { planned: 0, actual: 0 });
		(t.planned += v.planned), (t.actual += v.actual);
	}
	const total = finish({ key: 'total', title: 'Total', approved: sum('approved'), enrolled: sum('enrolled'), completed: sum('completed'), noShow: sum('noShow'), deferred: sum('deferred'), manHours: sum('manHours'), plannedCost: sum('plannedCost'), actualCost: sum('actualCost'), actualRecorded: list.some((x) => x.r.actualRecorded), heads }, list.flatMap((x) => x.fb), list.flatMap((x) => x.eff));
	return { rows: list.map((x) => finish(x.r, x.fb, x.eff)).sort((a, b) => b.approved - a.approved || a.title.localeCompare(b.title)), total };
}

/** One row per course and a totals row */
export function deliveryCsv(c: Cycle, rep: { rows: DeliveryRow[]; total: DeliveryRow }): string {
	// Planned and actual per expense head (ld-tna-period-budget)
	const line = (r: DeliveryRow) => [c.period, r.title, r.approved, r.enrolled, r.completed, r.noShow, r.deferred, r.deliveredPct, r.manHours, r.plannedCost, r.actualRecorded ? r.actualCost : 'Not recorded', r.perCompleted ?? '', r.avgFeedback ?? '', r.avgEffectiveness ?? '', ...EXPENSE_HEADS.flatMap((h) => [r.heads[h]?.planned ?? 0, r.heads[h]?.actual ?? 0])];
	return toCsv(['Period', 'Training', 'Approved', 'Enrolled', 'Completed', 'No-show', 'Deferred', 'Delivered %', 'Man-hours', 'Planned cost', 'Actual cost', 'Cost per completed', 'Avg feedback', 'Avg effectiveness', ...EXPENSE_HEADS.flatMap((h) => [`Planned ${h}`, `Actual ${h}`])], [...rep.rows.map(line), line(rep.total)]);
}
