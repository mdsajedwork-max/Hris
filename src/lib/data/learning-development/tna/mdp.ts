// MDP rules: what can still be chosen, the submit checks (doc §4.6 V1–V7 plus contact details), the submit snapshot,
// and the demand lines Training Needs shows (ld-tna-cycle-mdp).
import { formatDate } from '../../offboardingDates';
import type { Employee } from '../employees';
import { employeeById } from '../employees';
import type { DemandLine } from '../requests/needs';
import type { Who } from '../training/seenBy';
import type { CourseSource, ElearningCourse, Training } from '../training/types';
import { isOpen, validSupervisor, type Errors } from './cycle';
import { additionalTypeId, eligible } from './offerings';
import { COURSE_MAX, TNA_CATEGORIES, type Cycle, type Mdp, type MdpCourse, type MdpContact, type MdpLine, type MdpSnapshot, type Offering, type TnaCategory } from './types';

export interface MdpContext {
	cycle: Cycle;
	/** The employee's current level and cluster */
	who: Who;
	employee: Employee;
	employees: Employee[];
	/** Courses completed in the last five years, with the date */
	done: Map<string, string>;
	today: string;
}

const offeringOf = (cycle: Cycle, id?: string) => cycle.offerings.find((o) => o.id === id);

/** The courses of a category the person can still choose: open to them, not done, not on the MDP under another category */
export function choosable(cycle: Cycle, who: Who, done: Map<string, string>, mdp: Pick<Mdp, 'lines'>, category: TnaCategory): Offering[] {
	const elsewhere = new Set(mdp.lines.filter((l) => l.category !== category && l.offeringId && l.status !== 'Rejected').map((l) => offeringOf(cycle, l.offeringId)?.courseId));
	const seen = new Set<string>();
	return cycle.offerings.filter((o) => {
		if (o.category !== category || !eligible(o, who) || done.has(o.courseId) || elsewhere.has(o.courseId) || seen.has(o.courseId)) return false;
		seen.add(o.courseId);
		return true;
	});
}

/** A category's minimum, capped by what the person can still choose in it */
export const minimumFor = (cycle: Cycle, who: Who, done: Map<string, string>, mdp: Pick<Mdp, 'lines'>, k: TnaCategory) =>
	k === 'Additional' ? cycle.rules.Additional.min : Math.min(cycle.rules[k].min, choosable(cycle, who, done, mdp, k).length);

/** How many more trainings a category needs to reach its minimum, rejected ones not counted */
export const missingIn = (cycle: Cycle, who: Who, done: Map<string, string>, mdp: Pick<Mdp, 'lines'>, k: TnaCategory) =>
	Math.max(0, minimumFor(cycle, who, done, mdp, k) - mdp.lines.filter((l) => l.category === k && l.status !== 'Rejected').length);

/** The supervisor who will approve: the master's when valid, else the one entered by hand */
export function supervisorOf(mdp: Pick<Mdp, 'manualSupervisorId'>, e: Employee, employees: Employee[]): { id: string; manual: boolean } | null {
	if (validSupervisor(e, employees)) return { id: e.supervisorId!, manual: false };
	const id = mdp.manualSupervisorId?.trim().toUpperCase();
	return id && id !== e.id && employees.some((x) => x.id === id) ? { id, manual: true } : null;
}

const s = (n: number) => (n === 1 ? '' : 's');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE = /^\+?\d{10,15}$/;
const WEAK = ['NO', 'N/A', 'NA', 'NONE'];

/**
 * Keys: cycle, cat.<category>, line.<id>, supervisor, email, mobile. A draft is checked only for V1, V4 and V5;
 * submitting adds V3, V6, V7 and contact details.
 */
export function validateMdp(mdp: Mdp, ctx: MdpContext, submit = true): Errors {
	const e: Errors = {};
	const { cycle, who, done } = ctx;
	if (!isOpen(cycle, ctx.today)) e.cycle = `MDP submission is closed for ${cycle.period}`;
	// V4, V5
	const firstFor = new Map<string, TnaCategory>();
	// Rejected lines (a supervisor's decision) no longer count
	const live = mdp.lines.filter((l) => l.status !== 'Rejected');
	for (const l of live) {
		if (l.category === 'Additional') continue;
		const o = offeringOf(cycle, l.offeringId);
		if (!o || o.category !== l.category || !eligible(o, who)) e[`line.${l.id}`] = 'This training is not offered to you in this cycle';
		else if (done.has(o.courseId)) e[`line.${l.id}`] = `Completed on ${formatDate(done.get(o.courseId))}`;
		else if (firstFor.has(o.courseId)) e[`line.${l.id}`] = `Already selected under ${firstFor.get(o.courseId)}`;
		else firstFor.set(o.courseId, l.category);
	}
	Object.assign(e, courseErrors(mdp.courses ?? [], submit));
	if (!submit) return e;
	// V3
	for (const k of TNA_CATEGORIES) {
		const n = live.filter((l) => l.category === k).length;
		const min = minimumFor(cycle, who, done, mdp, k);
		const max = cycle.rules[k].max;
		const what = k === 'Additional' ? 'Additional' : k;
		if (n < min) e[`cat.${k}`] = `Select at least ${min} ${what} training${s(min)}`;
		else if (n > max) e[`cat.${k}`] = `Select up to ${max} ${what} training${s(max)}`;
	}
	// V6
	for (const l of live.filter((x) => x.category === 'Additional')) {
		const title = (l.title ?? '').trim();
		if (title.length < 5 || WEAK.includes(title.toUpperCase())) e[`line.${l.id}`] = 'Give a title of at least 5 characters';
		else if (!(l.justification ?? '').trim()) e[`line.${l.id}`] = 'Say why you need it';
	}
	// V7
	if (!supervisorOf(mdp, ctx.employee, ctx.employees)) e.supervisor = mdp.manualSupervisorId?.trim().toUpperCase() === ctx.employee.id ? "You can't be your own supervisor" : 'Enter a valid supervisor';
	// Contact (doc §4.2: validated format)
	if (!EMAIL.test(mdp.contact.email.trim())) e.email = 'Enter a valid email';
	if (!MOBILE.test(mdp.contact.mobile.replace(/[\s-]/g, ''))) e.mobile = 'Enter a valid mobile number';
	return e;
}

// --- Courses (the Course column) ---

const SKILL_OF: Record<string, TnaCategory> = { 'sub-soft': 'Soft Skills', 'sub-it': 'IT Skills', 'sub-physio': 'Physio' };
/** The skill an e-learning course sits under for this person: Functional only in their own cluster's folder */
export const courseSkill = (t: Training, cluster: string | null): TnaCategory | null =>
	SKILL_OF[t.subCategoryId] ?? (cluster && t.subCategoryId === `sub-fn-${cluster}` ? 'Functional' : null);

/** Published optional e-learning courses under a skill, by title */
export const courseOptions = (trainings: Training[], who: Who, k: TnaCategory) =>
	trainings
		.filter((t): t is ElearningCourse => t.kind === 'elearning' && t.status === 'published' && !t.mandatory && courseSkill(t, who.cluster) === k)
		.sort((a, b) => a.title.localeCompare(b.title));

/** Courses are optional: at most COURSE_MAX per skill, no course twice; an Additional course needs a title and a reason on submit */
export function courseErrors(courses: MdpCourse[], submit: boolean): Errors {
	const e: Errors = {};
	const seen = new Set<string>();
	for (const c of courses) {
		if (c.trainingId && seen.has(c.trainingId)) e[`course.${c.id}`] = 'Already selected';
		if (c.trainingId) seen.add(c.trainingId);
	}
	for (const k of TNA_CATEGORIES)
		if (courses.filter((c) => c.category === k).length > COURSE_MAX) e[`ccat.${k}`] = `Select up to ${COURSE_MAX} ${k} courses`;
	if (submit)
		for (const c of courses.filter((x) => x.category === 'Additional')) {
			const title = (c.title ?? '').trim();
			if (title.length < 5 || WEAK.includes(title.toUpperCase())) e[`course.${c.id}`] = 'Give a title of at least 5 characters';
			else if (!(c.justification ?? '').trim()) e[`course.${c.id}`] = 'Say why you need it';
		}
	return e;
}

/** What the MDP records on submit */
export function snapshotFor(e: Employee, who: Who, names: { level: string; cluster: string }, contact: MdpContact, supervisor: { id: string; manual: boolean }): MdpSnapshot {
	const s = employeeById(supervisor.id);
	return {
		name: e.name,
		dob: e.dob,
		joiningDate: e.joiningDate,
		currentPosition: e.currentPosition,
		jobStartedOn: e.jobStartedOn,
		supervisorEmail: s?.email,
		supervisorMobile: s?.mobile,
		designation: e.designation,
		levelId: who.level ?? '',
		levelName: names.level,
		department: e.department,
		clusterId: who.cluster,
		clusterName: names.cluster,
		business: e.business,
		location: e.location,
		email: contact.email.trim(),
		mobile: contact.mobile.trim(),
		qualification: contact.qualification.trim(),
		supervisorId: supervisor.id,
		manualSupervisor: supervisor.manual
	};
}

/** What the printed MDP lists: every training from HR approval on (ld-tna-mdp-record) */
export const PRINTED: MdpLine['status'][] = ['HR Approved', 'Scheduled', 'Enrolled', 'Completed', 'No-show'];
export const printedLines = (m: Pick<Mdp, 'lines'>) => m.lines.filter((l) => PRINTED.includes(l.status));

/** The three digital acknowledgments on the print: the employee's on submit, the supervisor's send to HR, HR's approval */
export function acknowledgments(m: Mdp) {
	const last = (test: (action: string) => boolean) => {
		const e = m.log.filter((x) => test(x.action)).at(-1);
		return e ? { by: e.by, at: e.at } : undefined;
	};
	return { employee: m.acknowledged, supervisor: last((a) => a === 'Sent to HR' || a === 'Nominated and sent to HR'), hr: last((a) => a === 'Approved and locked') };
}

/** MDPs whose trainings count as demand: past the employee (not Draft or Returned) */
export const inDemand = (m: Mdp) => m.status === 'pending-supervisor' || m.status === 'pending-hr' || m.status === 'approved';

/** Lines still wanted on those MDPs (Rejected and Deferred left out), and the Additional titles for the folders */
export function demandLines(cycle: Cycle, mdps: Mdp[], employees: Employee[]): { lines: DemandLine[]; additional: { type: CourseSource; title: string }[] } {
	const byId = new Map(employees.map((x) => [x.id, x]));
	const lines: DemandLine[] = [];
	const additional: { type: CourseSource; title: string }[] = [];
	for (const m of mdps) {
		if (m.cycleId !== cycle.id || !inDemand(m) || !m.snapshot) continue;
		const sn = m.snapshot;
		const base = byId.get(m.employeeId);
		const e: Employee = { ...(base ?? { id: m.employeeId, name: m.employeeId, employmentType: 'Permanent', category: 'Non-management' }), department: sn.department, designation: sn.designation, business: sn.business, location: sn.location };
		const at = (m.submittedAt ?? '').slice(0, 10);
		for (const l of m.lines) {
			if (l.status === 'Rejected' || l.status === 'Deferred') continue;
			if (l.category === 'Additional') {
				const type = l.type ?? 'In-house';
				additional.push({ type, title: l.title ?? '' });
				lines.push({ employeeId: m.employeeId, typeId: additionalTypeId(type, l.title ?? ''), at, e, note: l.justification });
			} else {
				const o = offeringOf(cycle, l.offeringId);
				if (o) lines.push({ employeeId: m.employeeId, typeId: o.typeId, at, e });
			}
		}
	}
	return { lines, additional };
}

/** Level and cluster as recorded on each submitted MDP, for Demand's breakdowns and filters */
export function snapshotWho(cycle: Cycle, mdps: Mdp[]) {
	const who = new Map<string, Who>();
	const levelNames = new Map<string, string>();
	const clusterNames = new Map<string, string>();
	for (const m of mdps) {
		if (m.cycleId !== cycle.id || !inDemand(m) || !m.snapshot) continue;
		const sn = m.snapshot;
		who.set(m.employeeId, { level: sn.levelId || null, cluster: sn.clusterId });
		if (sn.levelId) levelNames.set(sn.levelId, sn.levelName);
		if (sn.clusterId) clusterNames.set(sn.clusterId, sn.clusterName);
	}
	return { who, levelNames, clusterNames };
}
