// The Reports catalogue (offboarding-admin-overview-reports, design D4): each report is a definition the Reports page
// renders the same way. Rows carry their display cells and the fields the shared filters read.
import { dateOnly, workingDaysBetween } from '../offboardingDates';
import { STAGES, currentStageKey } from '../self-exit/stages';
import type { ExitRequest } from '../self-exit/types';
import { interviewStats } from './analytics';
import { filterRows, type Column, type FilterKey, type Filters, type Row } from './analyticsCore';
import { overdueByOwner } from './overdue';
import { isActive } from './selectors';

export interface ReportDef {
	id: string;
	title: string;
	sub: string;
	filters: FilterKey[];
	columns: Column[];
	rows: (cases: ExitRequest[], today: string) => Row[];
	/** Totals report: filters narrow the cases first, then rows are built from them */
	aggregate?: boolean;
}

const day = (s?: string) => dateOnly(s) ?? '';
const ALL: FilterKey[] = ['period', 'dept', 'route', 'stage', 'type'];
/** The filter fields every case-based row carries */
const f = (r: ExitRequest): Row['f'] => ({ submitted: day(r.submittedAt), dept: r.profile.department, route: r.route, stage: currentStageKey(r), type: r.exitType });
const who = (r: ExitRequest) => ({ ref: r.reference, name: r.profile.fullName });
const REF: Column[] = [
	{ key: 'ref', label: 'Reference', kind: 'text' },
	{ key: 'name', label: 'Employee', kind: 'text' }
];
const status = (r: ExitRequest) => (r.withdrawn ? 'Withdrawn' : r.closed ? 'Closed' : r.returned ? 'Returned' : r.hold ? 'On hold' : 'Open');
function approvalState(r: ExitRequest) {
	if (r.payment) return 'Paid';
	if (r.approvals.some((a) => a.state === 'held')) return 'Held';
	const cur = r.approvals.find((a) => a.state === 'current');
	return cur ? `At ${cur.label}` : r.approvals.length ? 'Approved' : 'Not sent';
}

export const REPORTS: ReportDef[] = [
	{
		id: 'register',
		title: 'Exit register',
		sub: 'Every exit case, one row each.',
		filters: ALL,
		columns: [
			...REF,
			{ key: 'dept', label: 'Department', kind: 'text' },
			{ key: 'route', label: 'Route', kind: 'text' },
			{ key: 'type', label: 'Exit type', kind: 'text' },
			{ key: 'submitted', label: 'Submitted', kind: 'date' },
			{ key: 'lwd', label: 'Last working day', kind: 'date' },
			{ key: 'stage', label: 'Stage', kind: 'text' },
			{ key: 'status', label: 'Status', kind: 'text' }
		],
		rows: (cases) =>
			cases.map((r) => ({
				cells: { ...who(r), dept: r.profile.department, route: r.route, type: r.exitType, submitted: day(r.submittedAt), lwd: r.accepted?.lastDay ?? r.lastDay, stage: STAGES[r.stage].label, status: status(r) },
				f: f(r)
			}))
	},
	{
		id: 'clearances',
		title: 'Pending clearances',
		sub: 'Department clearances not released yet, on open cases.',
		filters: ['period', 'dept', 'route'],
		columns: [
			...REF,
			{ key: 'empDept', label: 'Employee dept', kind: 'text' },
			{ key: 'clearance', label: 'Clearance', kind: 'text' },
			{ key: 'status', label: 'Status', kind: 'text' },
			{ key: 'open', label: 'Days open', kind: 'number' }
		],
		rows: (cases, today) =>
			cases.filter(isActive).flatMap((r) =>
				r.clearances
					.filter((c) => !c.releasedAt)
					.map((c) => ({
						cells: { ...who(r), empDept: r.profile.department, clearance: c.label, status: c.status === 'rejected' ? 'Rejected' : c.status === 'progress' ? 'In progress' : 'Waiting', open: c.receivedAt ? workingDaysBetween(day(c.receivedAt), today) : undefined },
						// The department filter here is the clearance department (charts link by it)
						f: { ...f(r), dept: c.label }
					}))
			)
	},
	{
		id: 'overdue',
		title: 'Overdue / SLA breaches',
		sub: 'SLA items past due on open cases, most overdue first.',
		filters: ['dept', 'route', 'stage'],
		columns: [
			{ key: 'name', label: 'Employee', kind: 'text' },
			{ key: 'item', label: 'Item', kind: 'text' },
			{ key: 'owner', label: 'Owner', kind: 'text' },
			{ key: 'due', label: 'Due', kind: 'date' },
			{ key: 'late', label: 'Days overdue', kind: 'number' }
		],
		rows: (cases, today) => {
			const byId = new Map(cases.map((r) => [r.ownerId, r]));
			return overdueByOwner(cases, today).flatMap((g) =>
				g.items.map((i) => ({ cells: { name: i.name, item: i.task, owner: g.owner, due: i.due, late: i.daysLate }, f: byId.get(i.caseId) ? f(byId.get(i.caseId)!) : {} }))
			);
		}
	},
	{
		id: 'settlement',
		title: 'Settlement & payments',
		sub: 'Cases with a published Top Sheet: net amount, approval and payment.',
		filters: ALL,
		columns: [
			...REF,
			{ key: 'net', label: 'Net amount', kind: 'money', total: true },
			{ key: 'approval', label: 'Approval', kind: 'text' },
			{ key: 'paid', label: 'Paid on', kind: 'date' },
			{ key: 'method', label: 'Payment', kind: 'text' }
		],
		rows: (cases) =>
			cases
				.filter((r) => r.topSheets.length)
				.map((r) => ({ cells: { ...who(r), net: r.topSheets.at(-1)!.estimate.net, approval: approvalState(r), paid: r.payment?.paidOn, method: r.payment?.type ?? r.paymentType }, f: f(r) }))
	},
	{
		id: 'shortfall',
		title: 'Notice shortfall',
		sub: 'Accepted exits that served less notice than required.',
		filters: ALL,
		columns: [
			...REF,
			{ key: 'required', label: 'Required days', kind: 'number' },
			{ key: 'served', label: 'Served days', kind: 'number' },
			{ key: 'short', label: 'Shortfall days', kind: 'number', total: true },
			{ key: 'decision', label: 'Decision', kind: 'text' }
		],
		rows: (cases) =>
			cases
				.filter((r) => r.accepted && r.accepted.noticeServed < r.accepted.noticeRequired)
				.map((r) => {
					const a = r.accepted!;
					return { cells: { ...who(r), required: a.noticeRequired, served: a.noticeServed, short: a.noticeRequired - a.noticeServed, decision: a.decision === 'waived' ? 'Waived' : a.decision === 'shortfall' ? 'Deducted' : 'Served' }, f: f(r) };
				})
	},
	{
		id: 'dues',
		title: 'Asset damage & dues',
		sub: 'Dues and damage stated by departments on their clearances.',
		filters: ['period', 'dept', 'route'],
		columns: [
			...REF,
			{ key: 'clearance', label: 'Clearance', kind: 'text' },
			{ key: 'amount', label: 'Amount', kind: 'money', total: true },
			{ key: 'comment', label: 'Comment', kind: 'text' }
		],
		rows: (cases) =>
			cases
				.filter((r) => !r.withdrawn)
				.flatMap((r) =>
					r.clearances
						.map((c) => ({ c, amount: (c.status === 'dues' ? c.duesAmount ?? 0 : 0) + (c.items ?? []).reduce((s, i) => s + (i.damageValue ?? 0), 0) }))
						.filter((x) => x.amount > 0)
						.map(({ c, amount }) => ({ cells: { ...who(r), clearance: c.label, amount, comment: c.comment }, f: { ...f(r), dept: c.label } }))
				)
	},
	{
		id: 'withdrawals',
		title: 'Withdrawals',
		sub: 'Withdrawn cases and withdrawal requests.',
		filters: ['period', 'dept', 'route'],
		columns: [
			...REF,
			{ key: 'on', label: 'Requested on', kind: 'date' },
			{ key: 'decision', label: 'Decision', kind: 'text' },
			{ key: 'reason', label: 'Reason', kind: 'text' }
		],
		rows: (cases) =>
			cases
				.filter((r) => r.withdrawn || r.withdrawal)
				.map((r) => ({
					cells: { ...who(r), on: day(r.withdrawal?.at ?? r.closedAt), decision: r.withdrawn ? 'Withdrawn' : r.withdrawal?.state === 'pending' ? 'Pending' : 'Rejected by HR', reason: r.withdrawal?.reason ?? r.rejection?.reason },
					f: f(r)
				}))
	},
	{
		id: 'interview',
		title: 'Exit interview summary',
		sub: 'Totals per question. No names, and fewer than 3 answers are not shown.',
		filters: ['period', 'dept', 'route'],
		aggregate: true,
		columns: [
			{ key: 'question', label: 'Question', kind: 'text' },
			{ key: 'answers', label: 'Answers', kind: 'number' },
			{ key: 'result', label: 'Average or top answer', kind: 'text' }
		],
		// Filters narrow the cases before totals are taken, so a row is never one person's answer
		rows: (cases) =>
			interviewStats(cases).questions.map((q) => ({
				cells: {
					question: q.text,
					answers: q.answers,
					result: q.hidden ? 'Too few answers to show' : q.kind === 'rating' ? `${q.average} of 5` : q.kind === 'choice' ? `${q.options[0]?.label} (${q.options[0]?.count})` : `${q.texts.length} written answers`
				},
				f: {}
			}))
	}
];

/** A report's rows with the filters applied (aggregate reports filter the cases first) */
export function reportRows(def: ReportDef, cases: ExitRequest[], filters: Filters, today: string): Row[] {
	if (!def.aggregate) return filterRows(def.rows(cases, today), filters, today);
	const keep = new Set(filterRows(cases.map((r) => ({ cells: { id: r.ownerId }, f: f(r) })), filters, today).map((x) => x.cells.id));
	return def.rows(cases.filter((r) => keep.has(r.ownerId)), today);
}

export const reportById = (id: string | null) => REPORTS.find((r) => r.id === id) ?? REPORTS[0];
