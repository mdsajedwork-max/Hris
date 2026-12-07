// A cycle's offerings: the catalogue snapshot taken at publish, who may choose each one, the folders Demand shows,
// and the training history the MDP lists (ld-tna-cycle-mdp; LMS_TNA_Workflow_Plan §2.4, §4.4, §4.5).
import { dateOnly } from '../../offboardingDates';
import type { Certificate } from '../certificates/types';
import type { Enrollment } from '../progress/metrics';
import { normTopic } from '../requests/needs';
import { titleSlug } from '../training/seed';
import type { Who } from '../training/seenBy';
import { categoryOfSubject, type Category, type Competency, type Course, type CourseSource, type SeenBy } from '../training/types';
import type { Cycle, Offering } from './types';

/** The ids every non-empty list on the path allows; null when nothing on the path limits it */
function intersect(lists: (string[] | undefined)[]): string[] | null {
	const set = lists.filter((l): l is string[] => !!l && l.length > 0);
	if (!set.length) return null;
	return set.reduce((acc, l) => acc.filter((x) => l.includes(x)));
}

/**
 * One offering per Type whose folders are all shown, from the live catalogue (never the course-lister draft).
 * Levels: the path's limits, or every level that exists, so someone with no level matches nothing.
 * Clusters: Functional only (Common Training is offered by level, doc §4.5); a Type whose limits leave nobody is left out.
 */
export function offeringsOf(cycleId: string, categories: Category[], courses: Course[], levelIds: string[]): Offering[] {
	const out: Offering[] = [];
	const courseById = new Map(courses.map((c) => [c.id, c]));
	for (const c of categories) {
		if (!c.active) continue;
		for (const s of c.subs) {
			if (!s.active) continue;
			const category = categoryOfSubject(s.name);
			for (const t of s.types) {
				if (!t.active) continue;
				const path: (SeenBy | undefined)[] = [c.seenBy, s.seenBy, t.seenBy];
				const lv = intersect(path.map((x) => x?.levels));
				const levels = lv === null ? [...levelIds] : lv.filter((id) => levelIds.includes(id));
				if (!levels.length) continue;
				let clusters: string[] = [];
				if (category === 'Functional') {
					const cl = intersect(path.map((x) => x?.clusters));
					if (cl !== null && !cl.length) continue;
					clusters = cl ?? [];
				}
				const course = courseById.get(t.courseId);
				out.push({
					id: `${cycleId}:${t.id}`,
					typeId: t.id,
					courseId: t.courseId,
					title: course?.title ?? t.name,
					category,
					path: { categoryId: c.id, categoryName: c.name, subId: s.id, subName: s.name },
					levels,
					clusters,
					defaultType: course?.defaultType ?? 'In-house'
				});
			}
		}
	}
	return out;
}

/** The doc's dropdown rule: open to the level; Functional also needs a cluster, within the offering's clusters if it has any */
export const eligible = (o: Offering, who: Who) =>
	who.level !== null && o.levels.includes(who.level) && (o.category !== 'Functional' || (who.cluster !== null && (!o.clusters.length || o.clusters.includes(who.cluster))));

export const eligibleFor = (offerings: Offering[], who: Who) => offerings.filter((o) => eligible(o, who));

/** Common Types whose folders carry a cluster limit (ignored in a cycle), and Functional subjects with none (offered to every cluster) */
export function clusterNotes(categories: Category[]) {
	const commonLimited: string[] = [];
	const functionalOpen: string[] = [];
	for (const c of categories)
		for (const s of c.subs) {
			const fn = categoryOfSubject(s.name) === 'Functional';
			const limited = !!(c.seenBy?.clusters.length || s.seenBy?.clusters.length);
			if (fn && !limited && s.types.some((t) => !t.seenBy?.clusters.length)) functionalOpen.push(`${c.name} / ${s.name}`);
			if (!fn && (limited || s.types.some((t) => t.seenBy?.clusters.length))) commonLimited.push(`${c.name} / ${s.name}`);
		}
	return { commonLimited, functionalOpen };
}

// --- Demand folders ----------------------------------------------------------------------------

export const ADDITIONAL_CAT = 'additional';
const subOf = (type: CourseSource) => (type === 'External' ? 'additional-external' : 'additional-inhouse');

/** Additional lines group by title, ignoring case and extra spaces; the id has no "/" because Demand's ?folder= splits on it */
export const additionalTypeId = (type: CourseSource, title: string) => `add-${type === 'External' ? 'external' : 'inhouse'}-${titleSlug(normTopic(title)) || 'untitled'}`;

/**
 * The folders Demand shows for a cycle, as catalogue folders: the offerings' places at publish, then
 * "Additional (not in catalogue)" > In-house / External > the titles asked for (named by the first one seen).
 */
export function offeringFolders(cycle: Cycle, additional: { type: CourseSource; title: string }[]): Category[] {
	const cats = new Map<string, Category>();
	for (const o of cycle.offerings) {
		const c = cats.get(o.path.categoryId) ?? cats.set(o.path.categoryId, { id: o.path.categoryId, name: o.path.categoryName, active: true, certificateDesign: 'classic', subs: [] }).get(o.path.categoryId)!;
		let s = c.subs.find((x) => x.id === o.path.subId);
		if (!s) c.subs.push((s = { id: o.path.subId, name: o.path.subName, active: true, types: [] }));
		s.types.push({ id: o.typeId, name: o.title, active: true, courseId: o.courseId });
	}
	const out = [...cats.values()];
	if (additional.length) {
		const add: Category = {
			id: ADDITIONAL_CAT,
			name: 'Additional (not in catalogue)',
			active: true,
			certificateDesign: 'classic',
			subs: (['In-house', 'External'] as CourseSource[]).map((type) => ({ id: subOf(type), name: type, active: true, types: [] }))
		};
		for (const a of additional) {
			const sub = add.subs.find((s) => s.id === subOf(a.type))!;
			const id = additionalTypeId(a.type, a.title);
			if (!sub.types.some((t) => t.id === id)) sub.types.push({ id, name: a.title.trim(), active: true, courseId: '' });
		}
		add.subs = add.subs.filter((s) => s.types.length);
		out.push(add);
	}
	return out;
}

// --- Training history (doc §4.2 right panel) ---------------------------------------------------

export interface HistoryRow {
	trainingId: string;
	courseId: string | null;
	title: string;
	type: CourseSource;
	competency: Competency;
	/** ISO date completed */
	done: string;
	certificateId?: string;
}

/** The date five years before today: a completion on or after it counts */
export const fiveYearsBack = (today: string) => `${Number(today.slice(0, 4)) - 5}${today.slice(4, 10)}`;

/**
 * Trainings completed in the last five years, newest first, and the done date of each course they ran
 * (a training reaches its course through its Type in the live catalogue).
 */
export function history(mine: Enrollment[], categories: Category[], courses: Course[], certs: Certificate[], today: string): { rows: HistoryRow[]; done: Map<string, string> } {
	const placeOf = new Map<string, { courseId: string; subName: string }>();
	for (const c of categories) for (const s of c.subs) for (const t of s.types) placeOf.set(t.id, { courseId: t.courseId, subName: s.name });
	const courseById = new Map(courses.map((c) => [c.id, c]));
	const cutoff = fiveYearsBack(today);
	const rows: HistoryRow[] = [];
	const done = new Map<string, string>();
	for (const { t, p } of mine) {
		const day = p.status === 'completed' ? dateOnly(p.completedAt) : undefined;
		if (!day || day < cutoff || day > today) continue;
		const place = t.typeId ? placeOf.get(t.typeId) : undefined;
		const course = place ? courseById.get(place.courseId) : undefined;
		const type: CourseSource = t.kind === 'ilt' ? (t.trainingType === 'Public' ? 'External' : 'In-house') : (course?.defaultType ?? 'In-house');
		const cert = certs.find((c) => c.trainingId === t.id && c.status === 'issued');
		rows.push({ trainingId: t.id, courseId: place?.courseId ?? null, title: course?.title ?? t.title, type, competency: place ? categoryOfSubject(place.subName) : (course?.competency ?? 'Functional'), done: day, ...(cert ? { certificateId: cert.id } : {}) });
		if (place && (!done.has(place.courseId) || done.get(place.courseId)! < day)) done.set(place.courseId, day);
	}
	rows.sort((a, b) => b.done.localeCompare(a.done));
	return { rows, done };
}
