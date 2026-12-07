// Dependency-free pieces of the offboarding analytics and reports (offboarding-admin-overview-reports), kept apart so
// scripts/analytics.check.ts can run them under plain Node. Only type imports here.
import type { InterviewQuestion } from '../self-exit/types';

/** Below this many answers an exit interview figure is hidden (design D3) */
export const MIN_ANSWERS = 3;

export type TenureBand = 'Under 1 year' | '1–3 years' | '3–5 years' | '5+ years';
export const TENURE_BANDS: TenureBand[] = ['Under 1 year', '1–3 years', '3–5 years', '5+ years'];

/** Years between two ISO dates, by calendar (joining date to last working day) */
export function tenureBand(joined: string, lastDay: string): TenureBand {
	const a = new Date(joined), b = new Date(lastDay);
	let years = b.getFullYear() - a.getFullYear();
	if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) years--;
	return years < 1 ? 'Under 1 year' : years < 3 ? '1–3 years' : years < 5 ? '3–5 years' : '5+ years';
}

/** Time spent in each stage, from the stage's entry time to the next stage's (design D2). The last reached stage runs to
 *  `end`. A stage whose entry, or whose next stage's entry, is missing while later ones exist is left out, never 0. */
export function stageSpans(stamps: (string | undefined)[], end: string): { index: number; from: string; to: string }[] {
	const out: { index: number; from: string; to: string }[] = [];
	stamps.forEach((from, i) => {
		if (!from) return;
		const next = stamps[i + 1];
		if (next) out.push({ index: i, from, to: next });
		else if (stamps.slice(i + 1).every((s) => !s)) out.push({ index: i, from, to: end });
	});
	return out;
}

// --- Exit interview, private (design D3) ------------------------------------------------------

export type QuestionStat =
	| { id: string; text: string; kind: InterviewQuestion['kind']; answers: number; hidden: true }
	| { id: string; text: string; kind: 'rating'; answers: number; hidden: false; average: number; counts: number[] }
	| { id: string; text: string; kind: 'choice'; answers: number; hidden: false; options: { label: string; count: number }[] }
	| { id: string; text: string; kind: 'text'; answers: number; hidden: false; texts: string[] };

/** Totals per question across every answered case. Never returns who answered: no names, references or ids of cases. */
export function aggregateInterview(sets: { questions: InterviewQuestion[]; answers: Record<string, string> }[]): QuestionStat[] {
	const byId = new Map<string, { q: InterviewQuestion; values: string[] }>();
	for (const s of sets)
		for (const q of s.questions) {
			const v = s.answers[q.id]?.trim();
			const slot = byId.get(q.id) ?? { q, values: [] };
			if (v) slot.values.push(v);
			byId.set(q.id, slot);
		}
	return [...byId.values()].map(({ q, values }): QuestionStat => {
		const base = { id: q.id, text: q.text, answers: values.length };
		if (values.length < MIN_ANSWERS) return { ...base, kind: q.kind, hidden: true };
		if (q.kind === 'rating') {
			const nums = values.map(Number).filter((n) => n >= 1 && n <= 5);
			const counts = [1, 2, 3, 4, 5].map((n) => nums.filter((x) => x === n).length);
			return { ...base, kind: 'rating', hidden: false, average: Math.round((nums.reduce((a, b) => a + b, 0) / Math.max(nums.length, 1)) * 10) / 10, counts };
		}
		if (q.kind === 'choice') {
			const labels = [...new Set([...(q.options ?? []), ...values])];
			return { ...base, kind: 'choice', hidden: false, options: labels.map((label) => ({ label, count: values.filter((v) => v === label).length })).sort((a, b) => b.count - a.count) };
		}
		// Sorted by text: the order says nothing about which case wrote what
		return { ...base, kind: 'text', hidden: false, texts: [...values].sort((a, b) => a.localeCompare(b)) };
	});
}

// --- Reports: filters, sort, totals, CSV ------------------------------------------------------

export type ColumnKind = 'text' | 'date' | 'number' | 'money';
export interface Column {
	key: string;
	label: string;
	kind: ColumnKind;
	/** Summed in the totals row */
	total?: boolean;
}
export type Cell = string | number | undefined;
/** A report row: display values by column key, plus the fields the filters read */
export interface Row {
	cells: Record<string, Cell>;
	f: { submitted?: string; dept?: string; route?: string; stage?: string; type?: string };
}
export type FilterKey = 'period' | 'dept' | 'route' | 'stage' | 'type';
export type Filters = Partial<Record<FilterKey, string>>;
export const PERIODS: { value: string; label: string; days?: number }[] = [
	{ value: 'all', label: 'All time' },
	{ value: '30', label: 'Last 30 days', days: 30 },
	{ value: '90', label: 'Last 90 days', days: 90 },
	{ value: 'year', label: 'This year' }
];

export function filterRows(rows: Row[], f: Filters, today: string): Row[] {
	return rows.filter((r) => {
		if (f.dept && r.f.dept !== f.dept) return false;
		if (f.route && r.f.route !== f.route) return false;
		if (f.stage && r.f.stage !== f.stage) return false;
		if (f.type && r.f.type !== f.type) return false;
		if (f.period && f.period !== 'all' && r.f.submitted) {
			if (f.period === 'year') return r.f.submitted.slice(0, 4) === today.slice(0, 4);
			const days = Number(f.period);
			const from = new Date(today);
			from.setDate(from.getDate() - days);
			return r.f.submitted.slice(0, 10) >= from.toISOString().slice(0, 10);
		}
		return true;
	});
}

export function sortRows(rows: Row[], key: string | undefined, dir: 'asc' | 'desc'): Row[] {
	if (!key) return rows;
	const s = dir === 'asc' ? 1 : -1;
	return [...rows].sort((a, b) => {
		const x = a.cells[key], y = b.cells[key];
		if (x === undefined || x === '') return 1;
		if (y === undefined || y === '') return -1;
		return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * s;
	});
}

export const totals = (cols: Column[], rows: Row[]): Record<string, number> =>
	Object.fromEntries(cols.filter((c) => c.total).map((c) => [c.key, rows.reduce((sum, r) => sum + (Number(r.cells[c.key]) || 0), 0)]));

/** RFC 4180-style: values with a comma, quote or line break are quoted, inner quotes doubled */
export function toCsv(cols: Column[], rows: Row[]): string {
	const esc = (v: Cell) => {
		const s = v === undefined ? '' : String(v);
		return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
	};
	return [cols.map((c) => esc(c.label)).join(','), ...rows.map((r) => cols.map((c) => esc(r.cells[c.key])).join(','))].join('\r\n');
}
