// Training Needs levels and clusters (ld-tna-levels-clusters).
// Levels belong to designations (Manager -> Mid); an employee's level is their designation's.
// Clusters are ordered, rule-based employee groups evaluated against the employee master every time; the first match wins.
import type { Employee } from '../employees';
import { normTopic } from '../requests/needs';

/** OR within a condition, AND across conditions; include/exclude are employee IDs */
export interface GroupRule {
	departments: string[];
	employmentTypes: string[];
	designations: string[];
	categories: string[];
	/** Work locations (ld-tna-master-import; doc open question 2: Factory by location); missing on older rules */
	locations?: string[];
	include: string[];
	exclude: string[];
}

export interface Group {
	id: string;
	name: string;
	rule: GroupRule;
}

export const emptyRule = (): GroupRule => ({ departments: [], employmentTypes: [], designations: [], categories: [], include: [], exclude: [] });

const hasConditions = (r: GroupRule) => r.departments.length + r.employmentTypes.length + r.designations.length + r.categories.length + (r.locations?.length ?? 0) > 0;

export function matches(r: GroupRule, e: Employee): boolean {
	if (r.exclude.includes(e.id)) return false;
	if (r.include.includes(e.id)) return true;
	if (!hasConditions(r)) return false;
	return (
		(!r.departments.length || r.departments.includes(e.department)) &&
		(!r.employmentTypes.length || r.employmentTypes.includes(e.employmentType)) &&
		(!r.designations.length || r.designations.some((d) => normTopic(d) === normTopic(e.designation))) &&
		(!r.categories.length || r.categories.includes(e.category)) &&
		(!r.locations?.length || r.locations.includes(e.location))
	);
}

/** Who a rule matches on its own, before list order */
export const members = (r: GroupRule, employees: Employee[]) => employees.filter((e) => matches(r, e));

export interface Assignment {
	/** Employee ID -> the first matching group, and the later groups they also match */
	byEmployee: Map<string, { group: string; also: string[] }>;
	/** Group ID -> the employees it won */
	byGroup: Map<string, Employee[]>;
	unassigned: Employee[];
}

export function assign(groups: Group[], employees: Employee[]): Assignment {
	const byEmployee = new Map<string, { group: string; also: string[] }>();
	const byGroup = new Map<string, Employee[]>(groups.map((g) => [g.id, []]));
	const unassigned: Employee[] = [];
	for (const e of employees) {
		const hits = groups.filter((g) => matches(g.rule, e));
		if (!hits.length) {
			unassigned.push(e);
			continue;
		}
		byEmployee.set(e.id, { group: hits[0].id, also: hits.slice(1).map((g) => g.id) });
		byGroup.get(hits[0].id)!.push(e);
	}
	return { byEmployee, byGroup, unassigned };
}

/** `what` names the list in the message: "level", "cluster" */
export function nameError(name: string, list: { id: string; name: string }[], what: string, exceptId?: string): string | null {
	if (!normTopic(name)) return 'Enter a name.';
	return list.some((g) => g.id !== exceptId && normTopic(g.name) === normTopic(name)) ? `A ${what} with this name exists` : null;
}

/** A readable one-line summary, e.g. "Department: Factory · Category: Worker" */
export function ruleSummary(r: GroupRule): string {
	const parts = [
		r.departments.length && `Department: ${r.departments.join(', ')}`,
		r.employmentTypes.length && `Type: ${r.employmentTypes.join(', ')}`,
		r.designations.length && `Designation: ${r.designations.length > 4 ? `${r.designations.slice(0, 4).join(', ')} +${r.designations.length - 4}` : r.designations.join(', ')}`,
		r.categories.length && `Category: ${r.categories.join(', ')}`,
		r.locations?.length && `Location: ${r.locations.join(', ')}`,
		r.include.length && `+${r.include.length} included`,
		r.exclude.length && `-${r.exclude.length} excluded`
	].filter(Boolean);
	return parts.length ? parts.join(' · ') : 'No rule yet';
}

const slug = (s: string) => normTopic(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'group';

export function newGroupId(name: string, list: { id: string }[]): string {
	const base = slug(name);
	let id = base;
	for (let n = 2; list.some((g) => g.id === id); n++) id = `${base}-${n}`;
	return id;
}

// --- Seeds: the master sheet (Designation Level, Cluster Department) ---------------------------

const rule = (r: Partial<GroupRule>): GroupRule => ({ ...emptyRule(), ...r });

/** Levels in order; which designations sit at each is in the designation list */
export interface LevelDef {
	id: string;
	name: string;
}

/** One designation and its level (null: not assigned yet) */
export interface DesignationLevel {
	name: string;
	level: string | null;
}

export const seedLevels = (): LevelDef[] => [
	{ id: 'top', name: 'Top' },
	{ id: 'mid', name: 'Mid' },
	{ id: 'junior', name: 'Junior' }
];

/** The master sheet's 32 designations (TNA plan, Appendix A.1); any other designation is unassigned until HR maps it */
const SEED_DESIGNATIONS: Record<string, string[]> = {
	top: ['Adviser', 'Assistant General Manager', 'Business Head', 'CFO', 'Chief Executive Officer', 'Chief Operating Officer', 'Deputy General Manager', 'Director', 'General Manager', 'Head of Business', 'National Sales Manager', 'Sr. General Manager'],
	mid: ['Assistant Manager', 'Deputy Manager', 'Manager', 'Physiotherapist', 'Sales Manager', 'Senior Manager'],
	junior: ['Assistant Engineer', 'Assistant Officer', 'Engineer', 'Executive', 'Junior Executive', 'Management Trainee Officer', 'Medical Officer', 'Microbiologist', 'Officer', 'Senior Engineer', 'Senior Executive', 'Senior Microbiologist', 'Senior Officer', 'Sub Assistant Engineer']
};

export const seedDesignations = (): DesignationLevel[] => Object.entries(SEED_DESIGNATIONS).flatMap(([level, names]) => names.map((name) => ({ name, level })));

export const levelOfDesignation = (list: DesignationLevel[], designation: string) => list.find((d) => normTopic(d.name) === normTopic(designation))?.level ?? null;

export interface DesignationRow {
	key: string;
	name: string;
	level: string | null;
	count: number;
}

/** Every listed designation plus any the employee master has that is not listed yet; unassigned first, then by level order */
export function designationRows(levels: LevelDef[], list: DesignationLevel[], employees: Employee[]): DesignationRow[] {
	const rows = new Map<string, DesignationRow>();
	for (const d of list) rows.set(normTopic(d.name), { key: normTopic(d.name), name: d.name, level: levels.some((l) => l.id === d.level) ? d.level : null, count: 0 });
	for (const e of employees) {
		const k = normTopic(e.designation);
		if (!rows.has(k)) rows.set(k, { key: k, name: e.designation, level: null, count: 0 });
		rows.get(k)!.count++;
	}
	const rank = (l: string | null) => (l ? levels.findIndex((x) => x.id === l) + 1 : 0);
	return [...rows.values()].sort((a, b) => rank(a.level) - rank(b.level) || a.name.localeCompare(b.name));
}

/** Each employee's level through their designation; same shape as cluster assignment (`also` is always empty) */
export function assignLevels(levels: LevelDef[], list: DesignationLevel[], employees: Employee[]): Assignment {
	const byEmployee = new Map<string, { group: string; also: string[] }>();
	const byGroup = new Map<string, Employee[]>(levels.map((l) => [l.id, []]));
	const unassigned: Employee[] = [];
	for (const e of employees) {
		const level = levelOfDesignation(list, e.designation);
		if (level && byGroup.has(level)) {
			byEmployee.set(e.id, { group: level, also: [] });
			byGroup.get(level)!.push(e);
		} else unassigned.push(e);
	}
	return { byEmployee, byGroup, unassigned };
}

/** The master sheet's 17 cluster departments (TNA plan, section 2.3); the rule maps the employee master's departments to them */
export const seedClusters = (): Group[] =>
	(
		[
			['finance', 'Accounts & Finance', ['Finance']],
			['admin', 'Admin / RMD', []],
			['architecture', 'Architectural Planning & Design / New Project', []],
			['brand', 'Brand / Marketing / Digital / Creative / Media / Publication', []],
			['bd', 'Business Development & Research / MIS', []],
			['civil', 'Civil / Furniture / Clemon Sports', []],
			['event', 'Event / Trust', []],
			['export', 'Export / Commercial', []],
			['factory', 'Factory', ['Factory']],
			['fps', 'Fair Price Shop / Fair Value', []],
			['hr', 'HR', ['HR', 'L&D']],
			['audit', 'Internal Audit, Compliance, Legal, Regulatory, Corporate Affairs', []],
			['it', 'IT', ['IT']],
			['ops', 'Production / Dairy / Juice & Drinks / QC / PD', []],
			['sales', 'Sales (HORECA, MT, RTM, Distribution, Sales Admin)', ['Sales']],
			['security', 'Security', []],
			['supply', 'Supply Chain / Purchase / Store / Transport / Cooler / Outdoor', []]
		] as [string, string, string[]][]
	).map(([id, name, departments]) => ({ id, name, rule: rule({ departments }) }));
