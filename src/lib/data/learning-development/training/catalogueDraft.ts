// The course lister's draft compared with the live catalogue (course-lister-review-publish): the change list and the checks shown before publishing.
import { pathOf } from './seenBy';
import type { CatalogueDraft, Category, Course, Placement, SeenBy, Training } from './types';

interface Flat {
	level: 'category' | 'subject' | 'type';
	name: string;
	path: string;
	active: boolean;
	seenBy?: SeenBy;
}

/** Every folder by id, with its full path */
function flat(cats: Category[]): Map<string, Flat> {
	const m = new Map<string, Flat>();
	for (const c of cats) {
		m.set(c.id, { level: 'category', name: c.name, path: c.name, active: c.active, seenBy: c.seenBy });
		for (const s of c.subs) {
			m.set(s.id, { level: 'subject', name: s.name, path: `${c.name} / ${s.name}`, active: s.active, seenBy: s.seenBy });
			for (const t of s.types) m.set(t.id, { level: 'type', name: t.name, path: `${c.name} / ${s.name} / ${t.name}`, active: t.active, seenBy: t.seenBy });
		}
	}
	return m;
}

const audience = (s?: SeenBy) => (s ? `${[...s.levels].sort()}|${[...s.clusters].sort()}` : '|');
const pathText = (cats: Category[], at: Placement) => pathOf(cats, at).map((f) => f.name).join(' / ') || 'no folder';
const samePlace = (a: Placement, b: Placement) => a.categoryId === b.categoryId && a.subCategoryId === b.subCategoryId && (a.typeId ?? '') === (b.typeId ?? '');

/** What publishing would change, in plain words; empty when the draft matches live */
export function changes(live: Category[], draft: CatalogueDraft | undefined, trainings: Training[], liveCourses: Course[] = []): string[] {
	if (!draft) return [];
	const a = flat(live);
	const b = flat(draft.categories);
	const out: string[] = [];
	for (const [id, f] of b) {
		const o = a.get(id);
		if (!o) {
			out.push(`New ${f.level}: ${f.path}`);
			continue;
		}
		if (o.name !== f.name) out.push(`Renamed: ${o.path} to ${f.name}`);
		if (o.active !== f.active) out.push(`${f.active ? 'Shown' : 'Hidden'}: ${f.path}`);
		if (audience(o.seenBy) !== audience(f.seenBy)) out.push(`Who can see changed: ${f.path}`);
	}
	for (const [id, o] of a) if (!b.has(id)) out.push(`Deleted ${o.level}: ${o.path}`);
	for (const t of trainings) {
		const p = draft.placements[t.id];
		if (p && !samePlace(p, t)) out.push(`Moved: ${t.title} from ${pathText(live, t)} to ${pathText(draft.categories, p)}`);
	}
	// A course added or removed with its Type is already listed by the Type
	const details = (c: Course) => `${c.defaultType}|${c.durationHours ?? ''}|${c.costPerHead ?? ''}`;
	for (const c of draft.courses ?? []) {
		const o = liveCourses.find((x) => x.id === c.id);
		if (o && details(o) !== details(c)) out.push(`Course details changed: ${c.title}`);
	}
	return out;
}

export interface Checks {
	/** Courses whose folder does not exist: these block publishing */
	noFolder: string[];
	/** Courses sitting directly in a subject: they belong in a type, and block publishing (course-lister-type-required) */
	noType: string[];
	/** Subjects and types with no courses */
	empty: string[];
	/** Courses still in Draft or Pending */
	unpublished: string[];
	/** Courses under a folder that is off the catalogue */
	hiddenBy: string[];
}

/** The checks on the catalogue the lister shows: ids of courses, or of folders for `empty` */
export function checks(folders: Category[], trainings: Training[], place: (t: Training) => Placement): Checks {
	const r: Checks = { noFolder: [], noType: [], empty: [], unpublished: [], hiddenBy: [] };
	const used = new Set<string>();
	for (const t of trainings) {
		const p = place(t);
		const path = pathOf(folders, p);
		if (path.length < (p.typeId ? 3 : 2)) {
			r.noFolder.push(t.id);
			continue;
		}
		used.add(p.subCategoryId);
		if (!p.typeId) {
			r.noType.push(t.id);
			continue;
		}
		used.add(p.typeId);
		if (t.status === 'draft' || t.status === 'pending') r.unpublished.push(t.id);
		if (path.some((f) => !f.active)) r.hiddenBy.push(t.id);
	}
	for (const c of folders) for (const s of c.subs) for (const id of [s.id, ...s.types.map((x) => x.id)]) if (!used.has(id)) r.empty.push(id);
	return r;
}

/** "6 courses · 4 trainings": e-learning counted as courses, instructor-led as trainings; "0 courses" when there are none */
export function kindCount(ts: Training[]): string {
	const c = ts.filter((t) => t.kind === 'elearning').length;
	const l = ts.length - c;
	return [c && `${c} course${c === 1 ? '' : 's'}`, l && `${l} training${l === 1 ? '' : 's'}`].filter(Boolean).join(' · ') || '0 courses';
}

// --- CSV: the catalogue out and back in --------------------------------------------------------

export const CSV_HEADER = ['Category', 'Subject', 'Type', 'Code', 'Title', 'Kind', 'Status'];

/** Every course and training with its folder path, plus a row for each folder holding none, so the structure comes back in */
export function catalogueCsv(folders: Category[], trainings: Training[], place: (t: Training) => Placement): string {
	const rows: string[][] = [];
	const row = (c: string, s = '', ty = '', t?: Training) => rows.push([c, s, ty, t?.code ?? '', t?.title ?? '', t ? (t.kind === 'ilt' ? 'Training' : 'Course') : '', t?.status ?? '']);
	const at = (subId: string, typeId?: string) => trainings.filter((t) => {
		const p = place(t);
		return p.subCategoryId === subId && (p.typeId ?? '') === (typeId ?? '');
	});
	for (const c of folders) {
		if (!c.subs.length) row(c.name);
		for (const s of c.subs) {
			const direct = at(s.id);
			if (!direct.length && !s.types.length) row(c.name, s.name);
			for (const t of direct) row(c.name, s.name, '', t);
			for (const ty of s.types) {
				const inType = at(s.id, ty.id);
				if (!inType.length) row(c.name, s.name, ty.name);
				for (const t of inType) row(c.name, s.name, ty.name, t);
			}
		}
	}
	const cell = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
	return [CSV_HEADER, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}

/** One CSV line into cells; a quoted cell may hold commas, and "" is a quote inside it */
export function cells(line: string): string[] {
	// ponytail: one record per line, so a line break inside a quoted cell is not supported; titles do not have them
	const out: string[] = [];
	let cur = '';
	let quoted = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (quoted) {
			if (ch === '"' && line[i + 1] === '"') (cur += '"'), i++;
			else if (ch === '"') quoted = false;
			else cur += ch;
		} else if (ch === '"') quoted = true;
		else if (ch === ',') out.push(cur), (cur = '');
		else cur += ch;
	}
	out.push(cur);
	return out.map((c) => c.trim());
}

export interface CatalogueRow {
	category: string;
	subject: string;
	type: string;
	/** Empty when the row only names folders */
	code: string;
}

export interface CsvProblem {
	line: number;
	reason: string;
}

/** Rows of Category, Subject, Type, Code (Title, Kind and Status are only for reading); a header row is skipped. Bad rows are reported, not applied */
export function parseCatalogueCsv(text: string, trainings: Training[]): { rows: CatalogueRow[]; problems: CsvProblem[] } {
	const rows: CatalogueRow[] = [];
	const problems: CsvProblem[] = [];
	const codes = new Set(trainings.map((t) => t.code.toLowerCase()));
	// Excel saves UTF-8 with a byte order mark, which would hide the header
	text.replace(/^﻿/, '').split(/\r?\n/).forEach((raw, i) => {
		if (!raw.trim()) return;
		const [category = '', subject = '', type = '', code = ''] = cells(raw);
		if (i === 0 && category.toLowerCase() === 'category') return;
		const problem = (reason: string) => problems.push({ line: i + 1, reason });
		if (!category) return problem('No category');
		if (type && !subject) return problem('A type needs a subject');
		if (code && !subject) return problem('A course or training needs a subject');
		if (code && !codes.has(code.toLowerCase())) return problem(`No course or training with code ${code}`);
		if (code && !type) return problem('A course or training needs a type');
		rows.push({ category, subject, type, code });
	});
	return { rows, problems };
}
