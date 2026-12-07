// TNA cycle rules: defaults, the open window, setup checks and the pre-check (ld-tna-cycle-mdp; LMS_TNA_Workflow_Plan §3 S0).
import { addCalendarDays } from '../../offboardingDates';
import type { Employee } from '../employees';
import { slaError } from './approvals';
import { normTopic } from '../requests/needs';
import { designationRows, type Assignment, type DesignationLevel, type DesignationRow, type Group, type LevelDef } from './groups';
import { eligible } from './offerings';
import { TNA_CATEGORIES, type CategoryRule, type Cycle, type Offering, type TnaCategory } from './types';

export type Errors = Record<string, string>;

/**
 * The July–June year of the date one month from today (June belongs to the coming year, doc §3 S0),
 * moved on a year while a cycle already has that period
 */
export function defaultPeriod(today: string, cycles: Pick<Cycle, 'period'>[]): string {
	const y = Number(today.slice(0, 4));
	const m = Number(today.slice(5, 7)) + 1;
	let start = m > 12 ? y : m >= 7 ? y : y - 1;
	const taken = (s: number) => cycles.some((c) => normTopic(c.period) === `${s}-${s + 1}`);
	while (taken(start)) start++;
	return `${start}-${start + 1}`;
}

/** 1–31 July of the period's first year (doc annual calendar); once that has passed, today to 30 days on */
export function defaultDates(period: string, today: string): { opens: string; closes: string } {
	const y = Number(period.slice(0, 4));
	const closes = `${y}-07-31`;
	if (!y || closes < today) return { opens: today, closes: addCalendarDays(today, 30) };
	return { opens: `${y}-07-01`, closes };
}

/** 1 Sep – 30 Jun of the period; when that would not start after the close date, from the day after it for 12 months */
export function defaultTraining(period: string, closes: string): { from: string; to: string } {
	const y = Number(period.slice(0, 4));
	if (y && `${y}-09-01` > closes) return { from: `${y}-09-01`, to: `${y + 1}-06-30` };
	const from = addCalendarDays(closes, 1);
	return { from, to: addCalendarDays(addMonths(from, 12), -1) };
}

/** When the cycle's trainings run (ld-tna-period-budget); cycles stored before it existed get 1 Sep – 30 Jun of their period */
export function trainingOf(c: Pick<Cycle, 'period' | 'training'>): { from: string; to: string } {
	if (c.training?.from && c.training.to) return c.training;
	const y = Number(c.period.slice(0, 4));
	return { from: `${y}-09-01`, to: `${y + 1}-06-30` };
}

/** The same day n months on (clamped to the month's end) */
export function addMonths(iso: string, n: number): string {
	const [y, m, d] = iso.split('-').map(Number);
	const t = new Date(Date.UTC(y, m - 1 + n, 1));
	const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
	t.setUTCDate(Math.min(d, last));
	return t.toISOString().slice(0, 10);
}

/** Doc §2.5 with the roadmap caps: Functional 3, Additional 2 */
export const defaultRules = (): Record<TnaCategory, CategoryRule> => ({
	'Soft Skills': { min: 1, max: 2 },
	'IT Skills': { min: 1, max: 2 },
	Physio: { min: 1, max: 1 },
	Functional: { min: 0, max: 3 },
	Additional: { min: 0, max: 2 }
});

/** Open for MDPs: published, and today between the dates (inclusive) */
export const isOpen = (c: Cycle | undefined, today: string) => !!c && c.status === 'published' && c.opens <= today && today <= c.closes;

/** A supervisor from the master that can approve: set, not the person, and in the master */
export const validSupervisor = (e: Employee, employees: Employee[]) => !!e.supervisorId && e.supervisorId !== e.id && employees.some((x) => x.id === e.supervisorId);

/** Setup checks; keys: period, opens, closes, training, budget, sla, rule.<category> */
export function validateCycle(c: Cycle, cycles: Cycle[]): Errors {
	const e: Errors = {};
	if (!c.period.trim()) e.period = 'Enter the appraisal period';
	else if (cycles.some((x) => x.id !== c.id && normTopic(x.period) === normTopic(c.period))) e.period = 'A cycle for this period exists';
	if (!c.opens) e.opens = 'Choose the open date';
	if (!c.closes) e.closes = 'Choose the close date';
	else if (c.opens && c.closes < c.opens) e.closes = "The close date can't be before the open date";
	// The training period: after the MDP window, at most 12 months (ld-tna-period-budget)
	const t = c.training;
	if (!t?.from || !t.to) e.training = 'Choose the training period';
	else if (c.closes && t.from <= c.closes) e.training = 'Training must start after the MDP window closes';
	else if (t.to < t.from) e.training = "The training period can't end before it starts";
	else if (t.to >= addMonths(t.from, 12)) e.training = 'The training period can be at most 12 months';
	if (c.budget && !(Number.isInteger(c.budget.total) && c.budget.total >= 0)) e.budget = 'Use a whole number of at least 0';
	if (c.sla) {
		const s = slaError(c.sla);
		if (s) e.sla = s;
	}
	for (const k of TNA_CATEGORIES) {
		const r = c.rules[k];
		const whole = (n: number) => Number.isInteger(n) && n >= 0 && n <= 10;
		if (!r || !whole(r.min) || !whole(r.max)) e[`rule.${k}`] = 'Use whole numbers from 0 to 10';
		else if (r.min > r.max) e[`rule.${k}`] = "The minimum can't be above the maximum";
	}
	return e;
}

/** Not part of the cycle by business; people with no level are left to the unmapped block, others need an eligible level */
export const inBusiness = (c: Cycle, e: Employee) => !c.businesses.length || c.businesses.includes(e.business);
export const inLevel = (c: Cycle, level: string | null) => level === null || !c.levels.length || c.levels.includes(level);
/** The cycle covers the person: they have a level, and its businesses and levels include them (ld-tna-mdp-record) */
export const eligibleFor = (c: Cycle, e: Employee, level: string | null) => level !== null && inBusiness(c, e) && inLevel(c, level);

export interface Precheck {
	unmapped: DesignationRow[];
	noSupervisor: Employee[];
	noCluster: Employee[];
	/** "Top can't meet the Physio minimum (1)" */
	shortfalls: string[];
}

/**
 * Problems among the cycle's eligible employees (by business; people with no level always counted) and in its offerings:
 * the live preview for a Draft cycle, the snapshot once published. Catalogue notes (draft, cluster limits) come from the store.
 */
export function precheck(c: Cycle, offerings: Offering[], employees: Employee[], levelAsg: Assignment, clusterAsg: Assignment, levels: LevelDef[], designations: DesignationLevel[], clusters: Group[]): Precheck {
	const levelOf = (e: Employee) => levelAsg.byEmployee.get(e.id)?.group ?? null;
	const people = employees.filter((e) => inBusiness(c, e) && inLevel(c, levelOf(e)));
	const unmapped = designationRows(levels, designations, people).filter((r) => r.level === null && r.count > 0);
	const noSupervisor = people.filter((e) => !validSupervisor(e, employees));
	const noCluster = people.filter((e) => levelOf(e) !== null && !clusterAsg.byEmployee.has(e.id));
	const shortfalls: string[] = [];
	const courses = (who: { level: string; cluster: string | null }, k: TnaCategory) => new Set(offerings.filter((o) => o.category === k && eligible(o, who)).map((o) => o.courseId)).size;
	for (const l of levels.filter((x) => !c.levels.length || c.levels.includes(x.id))) {
		for (const k of ['Soft Skills', 'IT Skills', 'Physio'] as const) {
			const min = c.rules[k].min;
			if (min && courses({ level: l.id, cluster: null }, k) < min) shortfalls.push(`${l.name} can't meet the ${k} minimum (${min})`);
		}
		const fmin = c.rules.Functional.min;
		if (fmin) for (const g of clusters) if (courses({ level: l.id, cluster: g.id }, 'Functional') < fmin) shortfalls.push(`${l.name} in ${g.name} can't meet the Functional minimum (${fmin})`);
	}
	return { unmapped, noSupervisor, noCluster, shortfalls };
}
