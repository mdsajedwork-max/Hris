// The Training Offering & Designation Master Sheet import (ld-tna-master-import; doc §12): three tabs as CSV files, cleaned
// (trim, collapse spaces, duplicates dropped), compared with the catalogue and the designations, and applied as a new catalogue.
// Published and closed cycles keep their own offerings snapshot, so applying never touches them.
import type { Employee } from '../employees';
import { normTopic } from '../requests/needs';
import { cells } from '../training/catalogueDraft';
import { titleSlug } from '../training/seed';
import type { Category, Competency, Course, CourseType, SubCategory } from '../training/types';
import { matches, type DesignationLevel, type Group, type LevelDef } from './groups';

export type Tab = 'designations' | 'common' | 'functional';
export const TAB_LABEL: Record<Tab, string> = { designations: 'Designations', common: 'Common Training', functional: 'Functional Trainings' };
const HEADERS: Record<Tab, string[]> = {
	designations: ['designation', 'level'],
	common: ['category', 'training title', 'top', 'mid', 'junior'],
	functional: ['cluster department', 'training title', 'top', 'mid', 'junior']
};
/** Downloadable templates, one per tab, with a couple of example rows */
export const TEMPLATES: Record<Tab, string> = {
	designations: 'Designation,Level\r\nManager,Mid\r\nOfficer,Junior',
	common: 'Category,Training Title,Top,Mid,Junior\r\nSoft Skills,Presentation Skills,,Y,Y\r\nIT Skills,Excel Essentials - Basic Level,,,Y',
	functional: 'Cluster Department,Training Title,Top,Mid,Junior\r\nSales,B2B Lead Generation,Y,Y,Y'
};
const COMMON_SUBJECTS = ['Soft Skills', 'IT Skills', 'Physio'];
const TICK = /^(y|yes|✓|1)$/i;
const clean = (s: string | undefined) => (s ?? '').trim().replace(/\s+/g, ' ');

export interface SheetProblem {
	row: number;
	reason: string;
}
export interface SheetOffering {
	/** The Common subject name, or the cluster id */
	group: string;
	title: string;
	levels: string[];
}
export interface ParsedTab {
	tab: Tab;
	designations: DesignationLevel[];
	offerings: SheetOffering[];
	problems: SheetProblem[];
	duplicates: number;
}

/** One tab's CSV, recognised by its header; rows numbered as in the sheet (header = row 1) */
export function parseTab(text: string, levels: LevelDef[], clusters: Group[]): ParsedTab | { error: string } {
	const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
	const header = lines.length ? cells(lines[0]).map((h) => clean(h).toLowerCase()) : [];
	const tab = (Object.keys(HEADERS) as Tab[]).find((t) => HEADERS[t].join('|') === header.join('|'));
	if (!tab) return { error: "This file doesn't match a Master Sheet tab" };
	const out: ParsedTab = { tab, designations: [], offerings: [], problems: [], duplicates: 0 };
	const seen = new Set<string>();
	const levelOf = (name: string) => levels.find((l) => normTopic(l.name) === normTopic(name))?.id;
	lines.slice(1).forEach((line, i) => {
		const row = i + 2;
		const c = cells(line).map(clean);
		if (!c.some(Boolean)) return;
		if (tab === 'designations') {
			const [name, levelName] = c;
			const level = levelOf(levelName);
			if (!name) return out.problems.push({ row, reason: 'No designation' });
			if (!level) return out.problems.push({ row, reason: `Unknown level "${levelName}"` });
			const key = normTopic(name);
			if (seen.has(key)) return void out.duplicates++;
			seen.add(key);
			out.designations.push({ name, level });
			return;
		}
		const [groupName, title, ...ticks] = c;
		const group = tab === 'common' ? COMMON_SUBJECTS.find((s) => normTopic(s) === normTopic(groupName)) : clusters.find((g) => normTopic(g.name) === normTopic(groupName))?.id;
		const picked = ['top', 'mid', 'junior'].flatMap((name, k) => (TICK.test(ticks[k] ?? '') ? [levelOf(name)].filter((x): x is string => !!x) : []));
		if (!group) return out.problems.push({ row, reason: tab === 'common' ? `Unknown category "${groupName}"` : `Unknown cluster department "${groupName}"` });
		if (!title) return out.problems.push({ row, reason: 'No training title' });
		if (!picked.length) return out.problems.push({ row, reason: 'No level ticked' });
		const key = `${group}|${normTopic(title)}`;
		if (seen.has(key)) return void out.duplicates++;
		seen.add(key);
		out.offerings.push({ group, title, levels: picked });
	});
	return out;
}

export interface Sheet {
	designations?: ParsedTab;
	common?: ParsedTab;
	functional?: ParsedTab;
}

export interface OfferingChange {
	tab: 'common' | 'functional';
	subId: string;
	subName: string;
	title: string;
	/** The matched course, when one exists */
	courseId?: string;
	typeId?: string;
	levels: string[];
	was?: string[];
}

export interface SheetDiff {
	added: OfferingChange[];
	changed: OfferingChange[];
	removed: OfferingChange[];
	designations: (DesignationLevel & { was?: string | null })[];
	unmapped: { name: string; count: number }[];
	uncovered: { department: string; count: number }[];
	problems: (SheetProblem & { tab: Tab })[];
	duplicates: number;
	loaded: Tab[];
}

const COMMON_ID = 'cat-common';
const FUNCTIONAL_ID = 'cat-functional';
const levelsOf = (t: CourseType, all: string[]) => (t.seenBy?.levels.length ? t.seenBy.levels : all);
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** What applying the sheet would change, what it leaves unmapped, and its problems */
export function diffSheet(sheet: Sheet, categories: Category[], courses: Course[], designations: DesignationLevel[], levels: LevelDef[], clusters: Group[], employees: Employee[]): SheetDiff {
	const all = levels.map((l) => l.id);
	const d: SheetDiff = { added: [], changed: [], removed: [], designations: [], unmapped: [], uncovered: [], problems: [], duplicates: 0, loaded: [] };
	const courseByTitle = (title: string) => courses.find((c) => normTopic(c.title) === normTopic(title));
	for (const tab of ['common', 'functional'] as const) {
		const p = sheet[tab];
		if (!p) continue;
		const cat = categories.find((c) => c.id === (tab === 'common' ? COMMON_ID : FUNCTIONAL_ID));
		const subOf = (group: string) => (tab === 'common' ? cat?.subs.find((s) => normTopic(s.name) === normTopic(group)) : cat?.subs.find((s) => s.id === `sub-fn-${group}` || s.seenBy?.clusters.includes(group)));
		const subName = (group: string) => (tab === 'common' ? group : (clusters.find((g) => g.id === group)?.name ?? group));
		const keep = new Set<string>();
		for (const o of p.offerings) {
			const sub = subOf(o.group);
			const t = sub?.types.find((x) => normTopic(x.name) === normTopic(o.title));
			const base = { tab, subId: sub?.id ?? `sub-fn-${o.group}`, subName: subName(o.group), title: o.title, courseId: t?.courseId ?? courseByTitle(o.title)?.id, levels: o.levels };
			if (!t) d.added.push(base);
			else {
				keep.add(t.id);
				if (!t.active || !same(levelsOf(t, all), o.levels)) d.changed.push({ ...base, typeId: t.id, was: t.active ? levelsOf(t, all) : [] });
			}
		}
		// Only subjects of a loaded tab can lose offerings
		for (const sub of cat?.subs ?? []) for (const t of sub.types) if (t.active && !keep.has(t.id)) d.removed.push({ tab, subId: sub.id, subName: sub.name, title: t.name, courseId: t.courseId, typeId: t.id, levels: levelsOf(t, all) });
	}
	const next = new Map(designations.map((x) => [normTopic(x.name), x]));
	for (const x of sheet.designations?.designations ?? []) {
		const was = next.get(normTopic(x.name));
		if (!was || was.level !== x.level) d.designations.push({ ...x, was: was?.level });
		next.set(normTopic(x.name), { name: was?.name ?? x.name, level: x.level });
	}
	const count = (key: (e: Employee) => string, keep: (e: Employee) => boolean) => [...employees.filter(keep).reduce((m, e) => m.set(key(e), (m.get(key(e)) ?? 0) + 1), new Map<string, number>())];
	d.unmapped = count((e) => e.designation, (e) => !next.get(normTopic(e.designation))?.level).map(([name, n]) => ({ name, count: n }));
	d.uncovered = count((e) => e.department, (e) => !clusters.some((g) => matches(g.rule, e))).map(([department, n]) => ({ department, count: n }));
	for (const tab of ['designations', 'common', 'functional'] as const) {
		const p = sheet[tab];
		if (!p) continue;
		d.loaded.push(tab);
		d.problems.push(...p.problems.map((x) => ({ ...x, tab })));
		d.duplicates += p.duplicates;
	}
	return d;
}

/** The catalogue and designations after the diff: new courses and offerings, changed levels, removed offerings switched off */
export function applySheet(d: SheetDiff, categories: Category[], courses: Course[], designations: DesignationLevel[], levels: LevelDef[], clusters: Group[]): { categories: Category[]; courses: Course[]; designations: DesignationLevel[] } {
	const cats = structuredClone(categories);
	const crs = structuredClone(courses);
	const all = levels.map((l) => l.id);
	const seenBy = (lv: string[]) => (same(lv, all) ? undefined : { levels: lv, clusters: [] });
	const unique = (base: string, taken: (id: string) => boolean) => {
		let id = base;
		for (let n = 2; taken(id); n++) id = `${base}-${n}`;
		return id;
	};
	for (const a of d.added) {
		const cat = cats.find((c) => c.id === (a.tab === 'common' ? COMMON_ID : FUNCTIONAL_ID));
		if (!cat) continue;
		let sub = cat.subs.find((s) => s.id === a.subId);
		if (!sub) {
			const cluster = a.subId.replace(/^sub-fn-/, '');
			sub = { id: a.subId, name: clusters.find((g) => g.id === cluster)?.name ?? a.subName, active: true, seenBy: { levels: [], clusters: [cluster] }, types: [] } satisfies SubCategory;
			cat.subs.push(sub);
		}
		let course = crs.find((c) => c.id === a.courseId) ?? crs.find((c) => normTopic(c.title) === normTopic(a.title));
		if (!course) {
			course = { id: unique(`crs-${titleSlug(a.title)}`, (id) => crs.some((c) => c.id === id)), title: a.title, defaultType: 'In-house', competency: (a.tab === 'common' ? a.subName : 'Functional') as Competency };
			crs.push(course);
		}
		const typeId = unique(`type-${a.subId.replace(/^sub-/, '')}-${titleSlug(a.title)}`, (id) => cats.some((c) => c.subs.some((s) => s.types.some((t) => t.id === id))));
		sub.types.push({ id: typeId, name: course.title, active: true, courseId: course.id, seenBy: seenBy(a.levels) });
	}
	const typeAt = (subId: string, typeId?: string) => cats.flatMap((c) => c.subs).find((s) => s.id === subId)?.types.find((t) => t.id === typeId);
	for (const c of d.changed) {
		const t = typeAt(c.subId, c.typeId);
		if (t) Object.assign(t, { active: true, seenBy: seenBy(c.levels) });
	}
	for (const r of d.removed) {
		const t = typeAt(r.subId, r.typeId);
		if (t) t.active = false;
	}
	const ds = designations.map((x) => ({ ...x }));
	for (const x of d.designations) {
		const i = ds.findIndex((y) => normTopic(y.name) === normTopic(x.name));
		if (i >= 0) ds[i] = { ...ds[i], level: x.level };
		else ds.push({ name: x.name, level: x.level });
	}
	return { categories: cats, courses: crs, designations: ds };
}

/** The guide's sample sheet: the catalogue's Common Training with one offering dropped, one changed and one new, plus the designations */
export function sampleSheet(categories: Category[], designations: DesignationLevel[], levels: LevelDef[]): Record<Tab, string> {
	const all = levels.map((l) => l.id);
	const tick = (lv: string[]) => all.map((id) => (lv.includes(id) ? 'Y' : '')).join(',');
	const q = (t: string) => `"${t.replace(/"/g, '""')}"`;
	const rows = (categories.find((c) => c.id === COMMON_ID)?.subs ?? []).flatMap((s) => s.types.filter((t) => t.active).map((t) => ({ sub: s.name, title: t.name, lv: levelsOf(t, all) })));
	const [, moved, ...kept] = rows;
	const levelName = (id: string | null) => levels.find((l) => l.id === id)?.name ?? '';
	return {
		designations: ['Designation,Level', ...designations.filter((d) => d.level).map((d) => `${q(d.name)},${levelName(d.level)}`)].join('\r\n'),
		common: ['Category,Training Title,Top,Mid,Junior', ...kept.map((r) => `${r.sub},${q(r.title)},${tick(r.lv)}`), ...(moved ? [`${moved.sub},${q(moved.title)},${tick(moved.lv.length === all.length ? all.slice(1) : all)}`] : []), 'IT Skills,Data Storytelling,,Y,Y'].join('\r\n'),
		functional: TEMPLATES.functional
	};
}
