// Training Needs: demand shown in the catalogue's folders, and the people helpers its views share.
import { resolveAudience, type Employee } from '../employees';
import type { Category, Training } from '../training/types';

/** The people in a training: its participants once published or archived, otherwise the people its audience picks (ld-tna-batches) */
export const participantsOf = (t: Training): string[] =>
	t.status === 'published' || t.status === 'archived' ? t.participants : resolveAudience(t.audience.chips, t.audience.excluded);

export const normTopic = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

// --- Demand: lines of submitted MDPs in the catalogue's folders (ld-tna-cycle-mdp) ------------
// ponytail: everything runs in the browser over local storage; with a backend, the tree, filters and pages belong in server queries

/** One submitted line: the employee as recorded on the MDP, the date submitted, and an Additional line's justification */
export interface DemandLine {
	employeeId: string;
	typeId: string;
	at: string;
	e: Employee;
	note?: string;
}

/** One person who chose a Type, with the date submitted */
export interface Asker {
	e: Employee;
	at: string;
	/** Additional lines: why they need it */
	note?: string;
}

export interface TypeNode {
	id: string;
	name: string;
	active: boolean;
	catId: string;
	catName: string;
	subId: string;
	subName: string;
	/** Each person once, by name */
	people: Asker[];
}
export interface SubNode {
	id: string;
	name: string;
	types: TypeNode[];
}
export interface CatNode {
	id: string;
	name: string;
	subs: SubNode[];
}

/** Lines in the given folders, Category > Subject > Type, keeping only folders with lines; lines on Types not in the folders are left out. Each person once per Type, from their earliest line */
export function pickTree(lines: DemandLine[], categories: Category[]): CatNode[] {
	const byType = new Map<string, Map<string, Asker>>();
	for (const l of lines) {
		const people = byType.get(l.typeId) ?? byType.set(l.typeId, new Map()).get(l.typeId)!;
		const had = people.get(l.employeeId);
		if (!had || l.at < had.at) people.set(l.employeeId, { e: l.e, at: l.at, ...(l.note ? { note: l.note } : {}) });
	}
	return categories
		.map((c) => ({
			id: c.id,
			name: c.name,
			subs: c.subs
				.map((s) => ({
					id: s.id,
					name: s.name,
					types: s.types
						.filter((t) => byType.has(t.id))
						.map((t) => ({ id: t.id, name: t.name, active: t.active, catId: c.id, catName: c.name, subId: s.id, subName: s.name, people: [...byType.get(t.id)!.values()].sort((a, b) => a.e.name.localeCompare(b.e.name)) }))
				}))
				.filter((s) => s.types.length)
		}))
		.filter((c) => c.subs.length);
}

/** Every Type inside a Category or Subject */
export const typesIn = (f: CatNode | SubNode): TypeNode[] => ('subs' in f ? f.subs.flatMap((s) => s.types) : f.types);

export type TypeRow = TypeNode & { shown: Asker[] };

/** Types after the filters: a Type stays when its name or path matches (all its people) or some of its people match, and it has at least `min` people. Most people first */
export function typeRows(types: TypeNode[], f: { q: string; dept: string; min: number }): TypeRow[] {
	const q = f.q.trim().toLowerCase();
	return types
		.map((t) => {
			const inDept = f.dept ? t.people.filter((p) => p.e.department === f.dept) : t.people;
			const hit = !q || `${t.catName} ${t.subName} ${t.name}`.toLowerCase().includes(q);
			return { ...t, shown: hit ? inDept : inDept.filter((p) => `${p.e.name} ${p.e.id}`.toLowerCase().includes(q)) };
		})
		.filter((t) => t.shown.length && t.shown.length >= f.min)
		.sort((a, b) => b.shown.length - a.shown.length || a.name.localeCompare(b.name));
}

/** The people across some Type rows, each once with their earliest tick: what a Subject or Category counts */
export function uniquePeople(rows: TypeRow[]): Asker[] {
	const by = new Map<string, Asker>();
	for (const r of rows) for (const p of r.shown) if (!by.has(p.e.id) || p.at < by.get(p.e.id)!.at) by.set(p.e.id, p);
	return [...by.values()];
}

export interface PeopleFilter {
	q: string;
	dept: string;
	level: string;
	cluster: string;
	business: string;
	location: string;
	/** `yyyy-mm` */
	month: string;
}
export type Facet = 'dept' | 'level' | 'cluster' | 'business' | 'location' | 'month';
export const NO_FILTER: PeopleFilter = { q: '', dept: '', level: '', cluster: '', business: '', location: '', month: '' };
/** The key for people with no level or no cluster */
export const NONE = '-';

export const monthOf = (p: Asker) => p.at.slice(0, 7);
export const facetOf = (p: Asker, facet: Facet, who: (id: string) => { level: string | null; cluster: string | null }) =>
	facet === 'dept' ? p.e.department : facet === 'business' ? p.e.business : facet === 'location' ? p.e.location : facet === 'month' ? monthOf(p) : (who(p.e.id)[facet] ?? NONE);

/** People matching the search and every set facet; `except` leaves one facet out, so a breakdown counts against the others only */
export function filterPeople(people: Asker[], f: PeopleFilter, who: (id: string) => { level: string | null; cluster: string | null }, except?: Facet): Asker[] {
	const q = f.q.trim().toLowerCase();
	const set = (['dept', 'level', 'cluster', 'business', 'location', 'month'] as Facet[]).filter((k) => f[k] && k !== except);
	return people.filter((p) => (!q || `${p.e.name} ${p.e.id}`.toLowerCase().includes(q)) && set.every((k) => facetOf(p, k, who) === f[k]));
}

/** People counted by a key: largest first, or in key order (months) */
export function breakdown(people: Asker[], keyOf: (p: Asker) => string, order: 'count' | 'key' = 'count'): { key: string; count: number }[] {
	const counts = new Map<string, number>();
	for (const p of people) counts.set(keyOf(p), (counts.get(keyOf(p)) ?? 0) + 1);
	return [...counts].map(([key, count]) => ({ key, count })).sort((a, b) => (order === 'key' ? a.key.localeCompare(b.key) : b.count - a.count || a.key.localeCompare(b.key)));
}

export type PeopleSort = 'date' | 'name' | 'dept';
export function sortPeople(people: Asker[], by: PeopleSort): Asker[] {
	const name = (a: Asker, b: Asker) => a.e.name.localeCompare(b.e.name);
	const cmp = by === 'name' ? name : by === 'dept' ? (a: Asker, b: Asker) => a.e.department.localeCompare(b.e.department) || name(a, b) : (a: Asker, b: Asker) => a.at.localeCompare(b.at) || name(a, b);
	return [...people].sort(cmp);
}

/** One page of a list (1-based, clamped), with what "Showing a–b of N" needs */
export function pageOf<T>(list: T[], page: number, size = 25) {
	const pages = Math.max(1, Math.ceil(list.length / size));
	const p = Math.min(Math.max(1, page), pages);
	const items = list.slice((p - 1) * size, p * size);
	return { items, page: p, pages, total: list.length, from: list.length ? (p - 1) * size + 1 : 0, to: (p - 1) * size + items.length };
}

/** Page buttons: the first, the last, and the pages around the current one, with gaps as '…' */
export function pageNumbers(page: number, pages: number): (number | '…')[] {
	const keep = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
	return keep.flatMap((n, i) => (i && n - keep[i - 1] > 1 ? (['…', n] as const) : [n]));
}
