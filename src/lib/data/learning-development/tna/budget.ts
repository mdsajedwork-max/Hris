// Annual calendar and training budget of a TNA cycle (ld-tna-calendar-budget, ld-tna-period-budget; doc §3 S4 E1, §2.1 budget):
// the training period, each batch's planned and actual cost from its expense lines, spend by category, month, course and batch
// broken down by expense head, budget lines, the warnings a batch raises, and the month grid of the training period.
import { formatDate } from '../../offboardingDates';
import { trainingOf } from './cycle';
import { courseKeyOf, type CourseRow } from './batches';
import { PRINTED } from './mdp';
import { TNA_CATEGORIES, type Allocation, type Batch, type Budget, type Cycle, type ExpenseHead, type ExpenseLine, type Mdp, type MdpCourse, type TnaCategory } from './types';

// --- A batch's money ---

/** Per-person lines count the people placed, or the seats while nobody is placed */
export const headcount = (b: Pick<Batch, 'placed' | 'capacity'>) => b.placed.length || b.capacity;
export const lineCost = (l: Pick<ExpenseLine, 'basis' | 'planned'>, people: number) => (l.basis === 'person' ? l.planned * people : l.planned);

type ByHead = Partial<Record<ExpenseHead, number>>;
const addTo = (m: ByHead, h: ExpenseHead, n: number) => void (m[h] = (m[h] ?? 0) + n);

export function plannedOf(b: Pick<Batch, 'placed' | 'capacity' | 'expenses'>): { total: number; heads: ByHead } {
	const heads: ByHead = {};
	const n = headcount(b);
	for (const l of b.expenses) addTo(heads, l.head, lineCost(l, n));
	return { total: Object.values(heads).reduce((s, x) => s + (x ?? 0), 0), heads };
}
/** What was really spent; null while no actual is recorded */
export function actualOf(b: Pick<Batch, 'expenses'>): { total: number | null; heads: ByHead } {
	const heads: ByHead = {};
	let any = false;
	for (const l of b.expenses) if (l.actual !== undefined) (addTo(heads, l.head, l.actual), (any = true));
	return { total: any ? Object.values(heads).reduce((s, x) => s + (x ?? 0), 0) : null, heads };
}
export const costPerHead = (b: Pick<Batch, 'placed' | 'capacity' | 'expenses'>) => (headcount(b) ? Math.round(plannedOf(b).total / headcount(b)) : 0);

/** A new batch's one line: the course's cost per person */
export const courseFeeLine = (id: string, perHead: number): ExpenseLine => ({ id, head: 'Course fee', basis: 'person', planned: perHead, note: '' });

// --- Spend ---

export interface Money {
	planned: number;
	actual: number;
	heads: Partial<Record<ExpenseHead, { planned: number; actual: number }>>;
}
const none = (): Money => ({ planned: 0, actual: 0, heads: {} });
function addBatch(m: Money, b: Pick<Batch, 'placed' | 'capacity' | 'expenses'>) {
	const p = plannedOf(b);
	const a = actualOf(b);
	m.planned += p.total;
	m.actual += a.total ?? 0;
	for (const [h, n] of Object.entries(p.heads) as [ExpenseHead, number][]) ((m.heads[h] ??= { planned: 0, actual: 0 }).planned += n);
	for (const [h, n] of Object.entries(a.heads) as [ExpenseHead, number][]) ((m.heads[h] ??= { planned: 0, actual: 0 }).actual += n);
}

/** A batch counts against its course's category; a course kept as a new course is Additional */
export const categoryOfBatch = (c: Cycle, b: Pick<Batch, 'courseKey'>): TnaCategory => (b.courseKey.startsWith('new:') ? 'Additional' : (c.offerings.find((o) => o.courseId === b.courseKey)?.category ?? 'Additional'));
export const monthOf = (b: Pick<Batch, 'startDate'>) => b.startDate.slice(0, 7);

// --- E-learning courses (the MDP's Course column): costed once per course for everyone enrolled, not in batches ---

/** `el:<e-learning id>`, or `el-new:<title>` for a course asked for by title */
export const courseKeyOfRequest = (r: MdpCourse) => (r.trainingId ? `el:${r.trainingId}` : `el-new:${(r.title ?? '').trim().toLowerCase()}`);
export interface CourseDemand {
	key: string;
	trainingId?: string;
	/** For a course asked for by title */
	title?: string;
	category: TnaCategory;
	/** Employees whose approved MDP asks for it */
	people: string[];
}
/** E-learning courses in the cycle's approved MDPs, most people first */
export function courseDemand(c: Cycle, mdps: Mdp[]): CourseDemand[] {
	const m = new Map<string, CourseDemand>();
	for (const x of mdps) {
		if (x.cycleId !== c.id || x.status !== 'approved') continue;
		for (const r of x.courses ?? []) {
			const key = courseKeyOfRequest(r);
			const d = m.get(key) ?? m.set(key, { key, trainingId: r.trainingId, title: r.trainingId ? undefined : r.title, category: r.category, people: [] }).get(key)!;
			if (!d.people.includes(x.employeeId)) d.people.push(x.employeeId);
		}
	}
	return [...m.values()].sort((a, b) => b.people.length - a.people.length);
}
export const coursePlanOf = (c: Pick<Cycle, 'coursePlans'>, key: string) => c.coursePlans?.[key]?.expenses ?? [];
/** A course's costs work like a batch's: per-person lines count everyone enrolled */
export const asCost = (c: Pick<Cycle, 'coursePlans'>, d: CourseDemand) => ({ placed: d.people, capacity: d.people.length || 1, expenses: coursePlanOf(c, d.key) });

export interface Spend {
	total: Money;
	byCategory: Record<TnaCategory, Money>;
	byMonth: Map<string, Money>;
	byCourse: Map<string, Money>;
	byBatch: Map<string, Money>;
}
/** Planned and actual of the cycle's trainings (batches) and, given the MDPs, its e-learning courses: by category, month (a batch's
 *  start; courses have none), training or course, and batch, each broken down by head */
export function spend(c: Cycle, batches: Batch[], mdps: Mdp[] = []): Spend {
	const s: Spend = { total: none(), byCategory: Object.fromEntries(TNA_CATEGORIES.map((k) => [k, none()])) as Record<TnaCategory, Money>, byMonth: new Map(), byCourse: new Map(), byBatch: new Map() };
	const at = (m: Map<string, Money>, k: string) => m.get(k) ?? (m.set(k, none()), m.get(k)!);
	for (const b of batches) {
		if (b.cycleId !== c.id) continue;
		for (const m of [s.total, s.byCategory[categoryOfBatch(c, b)], at(s.byMonth, monthOf(b)), at(s.byCourse, b.courseKey), at(s.byBatch, b.id)]) addBatch(m, b);
	}
	for (const d of courseDemand(c, mdps)) for (const m of [s.total, s.byCategory[d.category], at(s.byCourse, d.key)]) addBatch(m, asCost(c, d));
	return s;
}

// --- Budget ---

const whole = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
const allocations = (b: Budget): Allocation[] => [...Object.values(b.byCategory), ...Object.values(b.byMonth ?? {}), ...Object.values(b.byCourse ?? {}), ...Object.values(b.byBatch ?? {})].filter((a): a is Allocation => !!a);

export function budgetError(b: Budget): string | null {
	const all: Allocation[] = [{ amount: b.total, heads: b.heads }, ...allocations(b)];
	if (!all.every((a) => whole(a.amount) && Object.values(a.heads ?? {}).every(whole))) return 'Use whole numbers of at least 0';
	if (all.some((a) => Object.values(a.heads ?? {}).reduce((n: number, x) => n + (x ?? 0), 0) > a.amount)) return 'The heads add up to more than the amount';
	if (Object.values(b.byCategory).reduce((n, a) => n + (a?.amount ?? 0), 0) > b.total) return 'Category amounts add up to more than the total';
	return null;
}

export type Group = 'Total' | 'Category' | 'Month' | 'Course' | 'Batch';
export interface BudgetLine extends Money {
	group: Group;
	key: string;
	label: string;
	budget: number;
	/** The budget's own split by head, when set */
	split?: Partial<Record<ExpenseHead, number>>;
	remaining: number;
	/** How far planned is above the budget; 0 when within */
	over: number;
}
export const monthLabel = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** The total, then each allocated category, month, course and batch */
export function budgetLines(budget: Budget, s: Spend, names: { course: (key: string) => string; batch: (id: string) => string }): BudgetLine[] {
	const line = (group: Group, key: string, label: string, a: Allocation, m: Money = none()): BudgetLine => ({ group, key, label, budget: a.amount, split: a.heads, ...m, remaining: a.amount - m.planned, over: Math.max(0, m.planned - a.amount) });
	return [
		line('Total', 'total', 'Total', { amount: budget.total, heads: budget.heads }, s.total),
		...TNA_CATEGORIES.flatMap((k) => (budget.byCategory[k] ? [line('Category', k, k, budget.byCategory[k]!, s.byCategory[k])] : [])),
		...Object.entries(budget.byMonth ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([k, a]) => line('Month', k, monthLabel(k), a, s.byMonth.get(k))),
		...Object.entries(budget.byCourse ?? {}).map(([k, a]) => line('Course', k, names.course(k), a, s.byCourse.get(k))),
		...Object.entries(budget.byBatch ?? {}).map(([k, a]) => line('Batch', k, names.batch(k), a, s.byBatch.get(k)))
	];
}

/** Courses with approved demand in the cycle (Additional only once kept as a new course) */
export function demandCourses(c: Cycle, mdps: Mdp[]): Set<string> {
	const keys = new Set<string>();
	for (const m of mdps) if (m.cycleId === c.id) for (const l of m.lines) if (PRINTED.includes(l.status) && (l.category !== 'Additional' || l.newCourse)) keys.add(courseKeyOf(c, l));
	return keys;
}
/** The total shared out evenly: per training or e-learning course with approved demand, and per batch planned */
export function averages(c: Cycle, mdps: Mdp[], batchCount: number) {
	const n = demandCourses(c, mdps).size + courseDemand(c, mdps).length;
	return {
	course: c.budget && n ? Math.round(c.budget.total / n) : 0,
	batch: c.budget && batchCount ? Math.round(c.budget.total / batchCount) : 0
	};
}

/** Courses without an allocation planned above the average per course */
export function overAverage(c: Cycle, mdps: Mdp[], batches: Batch[]): { key: string; planned: number; average: number; by: number }[] {
	if (!c.budget) return [];
	const s = spend(c, batches, mdps);
	const avg = averages(c, mdps, 0).course;
	if (!avg) return [];
	return [...s.byCourse].filter(([k, m]) => !c.budget!.byCourse?.[k] && m.planned > avg).map(([key, m]) => ({ key, planned: m.planned, average: avg, by: m.planned - avg }));
}

export interface Warning {
	kind: 'allocation' | 'average' | 'total';
	label: string;
	by: number;
	average?: number;
}
export const warningText = (w: Warning) =>
	w.kind === 'average' ? `This ${w.label} is ${w.by.toLocaleString()} over the average per ${w.label} of ${w.average!.toLocaleString()}` : w.kind === 'total' ? `This batch takes the total budget over by ${w.by.toLocaleString()}` : `This batch takes the ${w.label} budget over by ${w.by.toLocaleString()}`;

/** What saving a batch would raise (never blocks): its allocations, the averages and the total; empty with no budget */
export function warnings(c: Cycle, mdps: Mdp[], batches: Batch[], draft: Pick<Batch, 'courseKey' | 'startDate' | 'placed' | 'capacity' | 'expenses'> & { id?: string }): Warning[] {
	const b = c.budget;
	if (!b) return [];
	const others = batches.filter((x) => x.cycleId === c.id && x.id !== draft.id);
	const me = { ...draft, id: draft.id ?? '__draft', cycleId: c.id } as Batch;
	const s = spend(c, [...others, me], mdps);
	const out: Warning[] = [];
	const check = (label: string, a: Allocation | undefined, m: Money | undefined) => a && m && m.planned > a.amount && out.push({ kind: 'allocation', label, by: m.planned - a.amount });
	if (draft.id) check('batch', b.byBatch?.[draft.id], s.byBatch.get(draft.id));
	check('course', b.byCourse?.[draft.courseKey], s.byCourse.get(draft.courseKey));
	check(monthLabel(monthOf(draft)), b.byMonth?.[monthOf(draft)], s.byMonth.get(monthOf(draft)));
	const k = categoryOfBatch(c, draft);
	check(k, b.byCategory[k], s.byCategory[k]);
	const avg = averages(c, mdps, others.length + 1);
	const course = s.byCourse.get(draft.courseKey)!.planned;
	if (!b.byCourse?.[draft.courseKey] && avg.course && course > avg.course) out.push({ kind: 'average', label: 'course', by: course - avg.course, average: avg.course });
	const mine = plannedOf(draft).total;
	if (!(draft.id && b.byBatch?.[draft.id]) && avg.batch && mine > avg.batch) out.push({ kind: 'average', label: 'batch', by: mine - avg.batch, average: avg.batch });
	if (s.total.planned > b.total) out.push({ kind: 'total', label: 'total', by: s.total.planned - b.total });
	return out;
}

/** How far planned spend (trainings and e-learning courses) is above the total; 0 when within or with no budget */
export const overTotal = (c: Cycle, batches: Batch[], mdps: Mdp[] = []) => (c.budget ? Math.max(0, spend(c, batches, mdps).total.planned - c.budget.total) : 0);

/** Each month of the training period, each course's batches by start month, and month totals */
export function calendar(c: Cycle, rows: CourseRow[]) {
	const t = trainingOf(c);
	const months: string[] = [];
	for (let m = t.from.slice(0, 7); m <= t.to.slice(0, 7); ) {
		months.push(m);
		const [y, mo] = m.split('-').map(Number);
		m = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`;
	}
	const cells = rows.map((r) => new Map(months.map((m) => [m, r.batches.filter((b) => monthOf(b) === m)])));
	const totals = months.map((m) => {
		const bs = rows.flatMap((r) => r.batches.filter((b) => monthOf(b) === m));
		return { batches: bs.length, people: bs.reduce((n, b) => n + b.placed.length, 0), cost: bs.reduce((n, b) => n + plannedOf(b).total, 0) };
	});
	return { months, cells, totals };
}

/** "01-Sep-2026 – 30-Jun-2027" */
export const periodText = (c: Cycle) => `${formatDate(trainingOf(c).from)} – ${formatDate(trainingOf(c).to)}`;
