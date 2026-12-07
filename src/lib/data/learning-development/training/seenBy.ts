// Who may browse a course lister folder's courses (course-lister-folder-audience): levels and clusters from Training Needs.
import type { Assignment } from '../tna/groups';
import type { Category, SeenBy } from './types';

export interface Who {
	level: string | null;
	cluster: string | null;
}

export interface Folder {
	name: string;
	active: boolean;
	seenBy?: SeenBy;
}

type Named = { id: string; name: string };

export const isEveryone = (s?: SeenBy) => !s || (!s.levels.length && !s.clusters.length);

/** Any ticked level and any ticked cluster; an empty list puts no limit on that part. An id nobody holds (deleted) matches nobody */
export const allows = (s: SeenBy | undefined, who: Who) =>
	!s ||
	((!s.levels.length || (who.level !== null && s.levels.includes(who.level))) && (!s.clusters.length || (who.cluster !== null && s.clusters.includes(who.cluster))));

/** The folders a course (or a selected folder) sits in, top first: category, subject, then type */
export function pathOf(categories: Category[], at: { categoryId?: string; subCategoryId?: string; typeId?: string }): Folder[] {
	const c = categories.find((x) => x.id === at.categoryId);
	const s = at.subCategoryId ? c?.subs.find((x) => x.id === at.subCategoryId) : undefined;
	const t = at.typeId ? s?.types.find((x) => x.id === at.typeId) : undefined;
	return [c, s, t].filter((f): f is NonNullable<typeof f> => !!f);
}

/** Every folder on the path is shown in the catalogue and allows the person: sub-folders only narrow */
export const canSee = (categories: Category[], at: { categoryId: string; subCategoryId: string; typeId?: string }, who: Who) =>
	pathOf(categories, at).every((f) => f.active && allows(f.seenBy, who));

/** A person's level and own cluster (the first match, as the Clusters tab counts) */
export const whoOf = (id: string, levels: Assignment, clusters: Assignment): Who => ({
	level: levels.byEmployee.get(id)?.group ?? null,
	cluster: clusters.byEmployee.get(id)?.group ?? null
});

/** People allowed by every limit on a path */
export const reach = (path: (SeenBy | undefined)[], people: Who[]) => people.filter((w) => path.every((s) => allows(s, w))).length;

/** "Everyone", or "Top, Mid · all clusters" */
export function summary(s: SeenBy | undefined, levels: Named[], clusters: Named[]): string {
	if (!s || isEveryone(s)) return 'Everyone';
	const names = (ids: string[], list: Named[], what: string) => (ids.length ? ids.map((id) => list.find((x) => x.id === id)?.name ?? `Removed ${what}`).join(', ') : `all ${what}s`);
	return `${names(s.levels, levels, 'level')} · ${names(s.clusters, clusters, 'cluster')}`;
}

/** Ids still listed though their level or cluster was deleted */
export const removedIds = (s: SeenBy | undefined, levels: Named[], clusters: Named[]) =>
	s ? [...s.levels.filter((id) => !levels.some((l) => l.id === id)), ...s.clusters.filter((id) => !clusters.some((c) => c.id === id))] : [];
