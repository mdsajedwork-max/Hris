// Offboarding analytics for the Admin Overview (offboarding-admin-overview-reports, design D1): pure functions over every
// case and today. The dashboard and the Reports page both read from here, so their numbers always agree.
import { dateOnly, diffDays, workingDaysBetween } from '../offboardingDates';
import { SLA_WD } from '../self-exit/config';
import { interviewFor } from '../self-exit/interview';
import { STAGES } from '../self-exit/stages';
import type { ExitRequest } from '../self-exit/types';
import { aggregateInterview, stageSpans, tenureBand, TENURE_BANDS, type QuestionStat } from './analyticsCore';
import { overdueByOwner } from './overdue';
import { isActive } from './selectors';

export interface Insight {
	tone: 'good' | 'warn' | 'bad' | 'info';
	label: string;
	value: string;
	caption: string;
	link?: string;
}

const day = (s?: string) => dateOnly(s);
const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);
const latestNet = (r: ExitRequest) => r.topSheets.at(-1)?.estimate.net ?? 0;
const countBy = <T>(xs: T[], key: (x: T) => string) => {
	const m = new Map<string, number>();
	for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
	return m;
};

// --- Hero --------------------------------------------------------------------------------------

export function heroFigures(cases: ExitRequest[], today: string) {
	const paid = cases.filter((r) => r.payment);
	return {
		active: cases.filter(isActive).length,
		overdue: overdueByOwner(cases, today).reduce((n, g) => n + g.items.length, 0),
		/** Calendar days from submission to payment; undefined until a case has been paid */
		avgDaysToPay: paid.length ? Math.round(avg(paid.map((r) => diffDays(day(r.submittedAt)!, r.payment!.paidOn)))) : undefined,
		/** Published Top Sheets not yet paid */
		toPay: cases.filter((r) => isActive(r) && r.topSheets.length && !r.payment).reduce((s, r) => s + Math.max(latestNet(r), 0), 0)
	};
}

// --- Pipeline ----------------------------------------------------------------------------------

/** Cases that reached each stage (a funnel), withdrawn cases left out */
export const stageFunnel = (cases: ExitRequest[]) =>
	STAGES.map((s, i) => ({ label: s.label, value: cases.filter((r) => !r.withdrawn && r.stage >= i).length }));

/** Open cases sitting in each stage now */
export const openByStage = (cases: ExitRequest[]) =>
	STAGES.map((s, i) => ({ key: s.key, label: s.label, value: cases.filter((r) => isActive(r) && r.stage === i).length }));

/** When the case entered each stage, from timestamps it already carries (design D2); index = stage index */
function stageStamps(r: ExitRequest): (string | undefined)[] {
	const released = r.clearances.length && r.clearances.every((c) => c.releasedAt) ? r.clearances.map((c) => c.releasedAt!).sort().at(-1) : undefined;
	const approvalsDone = r.approvals.length && r.approvals.every((a) => a.doneAt || a.state === 'skipped') ? r.approvals.map((a) => a.doneAt ?? '').sort().at(-1) : undefined;
	return [
		undefined, // Application: instant, it ends when the request is submitted
		r.submittedAt, // Routing
		r.routing?.at, // HR acceptance
		r.accepted?.at, // Exit tasks
		r.gateException?.at ?? released, // Settlement
		r.topSheets[0]?.calculatedOn, // Approval
		approvalsDone || undefined // Payment
	];
}

/** SLA in working days for a stage, where the SOP sets one */
export function stageSla(key: string, sales = false): number | undefined {
	return ({ routing: sales ? SLA_WD.routingSales : SLA_WD.routing, acceptance: SLA_WD.acceptance, settlement: SLA_WD.settlement, approval: SLA_WD.iac, payment: SLA_WD.payment } as Record<string, number>)[key];
}

/** Average working days in each stage, with its SLA. Identical entry and exit times (no real timing) are skipped. */
export function stageDurations(cases: ExitRequest[], today: string) {
	const per = STAGES.map(() => [] as number[]);
	for (const r of cases.filter((c) => !c.withdrawn)) {
		const end = r.payment?.paidOn ?? (r.closed ? day(r.closedAt) ?? today : today);
		for (const s of stageSpans(stageStamps(r), end)) {
			if (s.index > r.stage || day(s.from) === day(s.to)) continue;
			per[s.index].push(workingDaysBetween(day(s.from)!, day(s.to)!));
		}
	}
	return STAGES.slice(1).map((s, i) => ({ key: s.key, label: s.label, value: avg(per[i + 1]), cases: per[i + 1].length, sla: stageSla(s.key) }));
}

/** Open cases waiting longest in their current stage */
export function stuckCases(cases: ExitRequest[], today: string, limit = 8) {
	return cases
		.filter((r) => isActive(r) && !r.returned)
		.map((r) => {
			const s = STAGES[r.stage];
			const days = workingDaysBetween(day(r.stageEnteredAt)!, today);
			const sla = stageSla(s.key, r.route === 'Sales');
			return { id: r.ownerId, name: r.profile.fullName, department: r.profile.department, stage: s.label, days, sla, late: sla !== undefined && days > sla };
		})
		.sort((a, b) => b.days - a.days)
		.slice(0, limit);
}

// --- Overview ----------------------------------------------------------------------------------

/** Resignations submitted per month, last 12 months, oldest first */
export function exitsByMonth(cases: ExitRequest[], today: string) {
	const t = new Date(today);
	return Array.from({ length: 12 }, (_, k) => {
		const d = new Date(t.getFullYear(), t.getMonth() - 11 + k, 1);
		const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
		return { key, label: d.toLocaleString('en-US', { month: 'short' }), value: cases.filter((r) => r.submittedAt.slice(0, 7) === key).length };
	});
}

const PALETTE = ['var(--viz-1)', 'var(--viz-2)', 'var(--viz-3)', 'var(--viz-4)', 'var(--viz-5)', 'var(--viz-6)'];

/** Reasons for leaving as donut parts; beyond five reasons the rest are grouped as Other */
export function reasons(cases: ExitRequest[]) {
	const sorted = [...countBy(cases.filter((r) => r.exitType === 'Resignation'), (r) => r.reason || 'Not given')].sort((a, b) => b[1] - a[1]);
	const top = sorted.slice(0, 5);
	const rest = sorted.slice(5).reduce((n, [, v]) => n + v, 0);
	if (rest) top.push(['Other', rest]);
	return top.map(([label, value], i) => ({ key: label, label, value, color: PALETTE[i % PALETTE.length] }));
}

// --- Clearances --------------------------------------------------------------------------------

/** Per clearance department: average working days to release, share rejected (now or before), open count */
export function clearanceStats(cases: ExitRequest[]) {
	const by = new Map<string, { days: number[]; total: number; rejected: number; open: number }>();
	for (const r of cases.filter((c) => !c.withdrawn))
		for (const c of r.clearances) {
			const s = by.get(c.label) ?? { days: [], total: 0, rejected: 0, open: 0 };
			s.total++;
			// A rejection leaves a "<label> rejected your clearance" event even after it is fixed
			if (c.status === 'rejected' || r.events.some((e) => e.text.startsWith(`${c.label} rejected`))) s.rejected++;
			if (c.releasedAt && c.receivedAt) s.days.push(workingDaysBetween(day(c.receivedAt)!, day(c.releasedAt)!));
			else if (!c.releasedAt) s.open++;
			by.set(c.label, s);
		}
	return [...by.entries()].map(([label, s]) => ({ key: label, label, avgDays: avg(s.days), released: s.days.length, rejectedPct: s.total ? Math.round((s.rejected / s.total) * 100) : 0, open: s.open }));
}

export function duesTotals(cases: ExitRequest[]) {
	let dues = 0, damage = 0;
	for (const r of cases.filter((c) => !c.withdrawn))
		for (const c of r.clearances) {
			if (c.status === 'dues') dues += c.duesAmount ?? 0;
			for (const it of c.items ?? []) damage += it.damageValue ?? 0;
		}
	return { dues, damage };
}

/** Checklist items not ticked yet on open cases, by clearance department */
export function openItemsByDept(cases: ExitRequest[]) {
	const m = new Map<string, number>();
	for (const r of cases.filter(isActive)) for (const c of r.clearances) m.set(c.label, (m.get(c.label) ?? 0) + (c.items ?? []).filter((i) => !i.done).length);
	return [...m.entries()].filter(([, n]) => n > 0).map(([label, value]) => ({ key: label, label, value }));
}

// --- Exit interview: totals only (design D3) ---------------------------------------------------

export function interviewStats(cases: ExitRequest[]): { answered: number; questions: QuestionStat[] } {
	const sets = cases
		.filter((r) => r.exitInterview.answeredAt && r.exitInterview.answers)
		.map((r) => ({ questions: r.exitInterview.questions ?? interviewFor(r.route), answers: r.exitInterview.answers! }));
	return { answered: sets.length, questions: aggregateInterview(sets) };
}

// --- Attrition ---------------------------------------------------------------------------------

export function attrition(cases: ExitRequest[]) {
	const leavers = cases.filter((r) => !r.withdrawn);
	const rows = (m: Map<string, number>, order?: string[]) =>
		(order ?? [...m.keys()]).map((k) => ({ key: k, label: k, value: m.get(k) ?? 0 })).filter((x) => order || x.value);
	const accepted = leavers.filter((r) => r.accepted);
	return {
		total: leavers.length,
		department: rows(countBy(leavers, (r) => r.profile.department)),
		route: rows(countBy(leavers, (r) => r.route)),
		tenure: rows(countBy(leavers, (r) => tenureBand(r.profile.joiningDate, r.accepted?.lastDay ?? r.lastDay)), TENURE_BANDS),
		jobType: rows(countBy(leavers, (r) => r.profile.jobType)),
		shortfallPct: accepted.length ? Math.round((accepted.filter((r) => r.accepted!.decision === 'shortfall').length / accepted.length) * 100) : 0,
		acceptedCount: accepted.length
	};
}

// --- Insight tiles -----------------------------------------------------------------------------

/** Up to four concrete facts, most urgent first */
export function insights(cases: ExitRequest[], today: string): Insight[] {
	const out: Insight[] = [];
	const groups = overdueByOwner(cases, today);
	const overdue = groups.reduce((n, g) => n + g.items.length, 0);
	out.push(
		overdue
			? { tone: 'bad', label: 'Overdue', value: String(overdue), caption: `Most at ${groups[0].owner} (${groups[0].items.length})`, link: 'reports?report=overdue' }
			: { tone: 'good', label: 'Overdue', value: '0', caption: 'Every open item is within its SLA' }
	);
	const slow = clearanceStats(cases).filter((c) => c.released).sort((a, b) => b.avgDays - a.avgDays)[0];
	if (slow) out.push({ tone: 'warn', label: 'Slowest clearance', value: `${slow.avgDays} days`, caption: `${slow.label}, on average to release`, link: `reports?report=clearances&dept=${encodeURIComponent(slow.label)}` });
	const stuck = stuckCases(cases, today, 1)[0];
	if (stuck) out.push({ tone: stuck.late ? 'warn' : 'info', label: 'Longest wait', value: `${stuck.days} days`, caption: `${stuck.name} in ${stuck.stage}` });
	const a = attrition(cases);
	if (a.acceptedCount) out.push({ tone: a.shortfallPct > 25 ? 'warn' : 'info', label: 'Notice shortfall', value: `${a.shortfallPct}%`, caption: `of ${a.acceptedCount} accepted exits`, link: 'reports?report=shortfall' });
	return out.slice(0, 4);
}
