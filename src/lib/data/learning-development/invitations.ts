// Invitations outbox (FDD-02 FR-1.4, Workflow 5.1 step 3). Pure: batches, trainings and progress in, rendered emails and figures out.
import { diffDays, formatDate } from '../offboardingDates';
import { employeeById, type Employee } from './employees';
import { progressKey, type Progress, type ProgressStatus } from './progress/types';
import { placeOf, type InvitationBatch, type Training } from './training/types';

const live = (t: Training) => t.status === 'published' || t.status === 'archived';

/** The batch a launched training would have had, rebuilt for data that predates invitation records */
export function backfillBatches(trainings: Training[]): InvitationBatch[] {
	return trainings
		.filter((t) => live(t) && t.participants.length)
		.map((t) => ({
			id: `inv-${t.id}`,
			trainingId: t.id,
			sentAt: t.history.find((h) => h.text.startsWith('Invited'))?.at ?? t.updatedAt,
			mandatory: t.mandatory,
			recipients: [...t.participants],
			email: { ...t.email },
			reminders: []
		}));
}

/** Fills {{name}}, {{course}}, {{start}}, {{due}} and {{sessions}}; unknown placeholders stay as written */
export function renderEmail(text: string, t: Training, e?: Pick<Employee, 'name'>): string {
	const values: Record<string, string> = {
		name: e?.name ?? 'Colleague',
		course: t.title,
		start: t.audience.startDate ? formatDate(t.audience.startDate) : 'the start date',
		due: t.audience.endDate ? formatDate(t.audience.endDate) : 'the finish date',
		sessions: t.kind === 'ilt' ? t.sessions.map((s) => `• ${s.date ? formatDate(s.date) : 'Date to be confirmed'} · ${s.start} · ${s.delivery.mode === 'online' ? `Online: ${s.delivery.link}` : placeOf(s)}`).join('\n') : ''
	};
	return text.replace(/\{\{(\w+)\}\}/g, (all, key: string) => (key in values ? values[key] : all));
}

const statusOf = (records: Record<string, Progress>, trainingId: string, id: string): ProgressStatus => records[progressKey(trainingId, id)]?.status ?? 'not-started';

export interface BatchRow {
	b: InvitationBatch;
	t: Training;
	started: number;
	notStarted: string[];
	reminders: number;
	ageDays: number;
	/** 1-based position among the training's batches by sent date, and how many it has */
	sendIndex: number;
	sendCount: number;
}

export function batchRows(batches: InvitationBatch[], trainings: Training[], records: Record<string, Progress>, today: string): BatchRow[] {
	const byId = new Map(trainings.map((t) => [t.id, t]));
	return batches
		.filter((b) => byId.has(b.trainingId))
		.map((b) => {
			const notStarted = b.recipients.filter((id) => statusOf(records, b.trainingId, id) === 'not-started');
			const sends = batches.filter((x) => x.trainingId === b.trainingId).map((x) => x.sentAt).sort();
			return {
				b,
				t: byId.get(b.trainingId)!,
				started: b.recipients.length - notStarted.length,
				notStarted,
				reminders: b.reminders.length,
				ageDays: Math.max(diffDays(b.sentAt.slice(0, 10), today), 0),
				sendIndex: sends.indexOf(b.sentAt) + 1,
				sendCount: sends.length
			};
		})
		.sort((x, y) => y.b.sentAt.localeCompare(x.b.sentAt));
}

export type BatchTab = 'behind' | 'all' | 'done';
export type BatchSort = 'sent' | 'invited' | 'notStarted';
export interface BatchQuery {
	tab: BatchTab;
	kind: 'any' | 'mandatory' | 'optional';
	/** Days back from today, 0 for all time */
	since: number;
	q: string;
	sort: BatchSort;
	desc: boolean;
}
export const BATCH_QUERY: BatchQuery = { tab: 'all', kind: 'any', since: 0, q: '', sort: 'sent', desc: true };

const inTab = (r: BatchRow, tab: BatchTab) => tab === 'all' || (tab === 'behind') === r.notStarted.length > 0;

/** Filters, searches (title, or recipient name or ID) and sorts; counts per tab ignore the active tab */
export function listBatches(rows: BatchRow[], o: BatchQuery, employees: Employee[]) {
	const q = o.q.trim().toLowerCase();
	const names = new Map(employees.map((e) => [e.id, e.name.toLowerCase()]));
	const hit = (r: BatchRow) => r.t.title.toLowerCase().includes(q) || r.b.recipients.some((id) => id.toLowerCase().includes(q) || names.get(id)?.includes(q));
	const base = rows.filter((r) => (o.kind === 'any' || r.b.mandatory === (o.kind === 'mandatory')) && (!o.since || r.ageDays <= o.since) && (!q || hit(r)));
	const key = { sent: (r: BatchRow) => r.b.sentAt, invited: (r: BatchRow) => r.b.recipients.length, notStarted: (r: BatchRow) => r.notStarted.length }[o.sort];
	const cmp = (x: BatchRow, y: BatchRow) => {
		const a = key(x), b = key(y);
		const c = typeof a === 'number' ? a - (b as number) : a.localeCompare(b as string);
		return o.desc ? -c : c;
	};
	return {
		rows: base.filter((r) => inTab(r, o.tab)).sort(cmp),
		counts: { behind: base.filter((r) => inTab(r, 'behind')).length, all: base.length, done: base.filter((r) => inTab(r, 'done')).length }
	};
}

export function outboxFigures(rows: BatchRow[]) {
	const sum = (f: (r: BatchRow) => number) => rows.reduce((n, r) => n + f(r), 0);
	return {
		sent: sum((r) => r.b.recipients.length),
		mandatory: sum((r) => (r.b.mandatory ? r.b.recipients.length : 0)),
		optional: sum((r) => (r.b.mandatory ? 0 : r.b.recipients.length)),
		reminders: sum((r) => r.b.reminders.reduce((n, m) => n + m.recipients.length, 0)),
		notStarted: sum((r) => r.notStarted.length)
	};
}

export interface OutboxAlert {
	id: string;
	batchId: string;
	title: string;
	text: string;
}

/** Slow starters (14+ days after the invite) and live sessions within 7 days with people not started */
export function outboxAttention(rows: BatchRow[], today: string): OutboxAlert[] {
	const out: OutboxAlert[] = [];
	for (const r of rows) {
		if (r.notStarted.length && r.ageDays >= 14)
			out.push({ id: `slow-${r.b.id}`, batchId: r.b.id, title: `${r.notStarted.length} not started after ${r.ageDays} days`, text: r.t.title });
		if (r.t.kind === 'ilt' && r.notStarted.length) {
			const next = r.t.sessions.map((s) => s.date).filter((d) => d && d >= today).sort()[0];
			if (next && diffDays(today, next) <= 7)
				out.push({ id: `soon-${r.b.id}`, batchId: r.b.id, title: `Session in ${diffDays(today, next)} days`, text: `${r.t.title}: ${r.notStarted.length} invited have not started` });
		}
	}
	return out;
}

/** Recipients of one batch with their learning status and how many reminders each received */
export function recipientRows(b: InvitationBatch, records: Record<string, Progress>, employees: Employee[]) {
	return b.recipients.map((id) => ({
		id,
		e: employeeById(id, employees),
		status: statusOf(records, b.trainingId, id),
		reminders: b.reminders.filter((m) => m.recipients.includes(id)).length
	}));
}
