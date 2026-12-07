// HR's admin view of a TNA cycle (ld-tna-mdp-admin; LMS_TNA_Workflow_Plan §4.10, §3 S3): the roster of eligible employees with
// filters, Export-1 and Export-2, dashboard counts, and the demand report of a closed cycle.
import { dateOnly, formatDate, todayIso } from '../../offboardingDates';
import { employeeById, type Employee } from '../employees';
import { toCsv } from '../progress/metrics';
import { normTopic } from '../requests/needs';
import type { Assignment, Group, LevelDef } from './groups';
import { slaOf } from './approvals';
import { inBusiness, inLevel } from './cycle';
import { inDemand } from './mdp';
import { TNA_CATEGORIES, MDP_STATUS_LABEL, type Cycle, type Mdp, type MdpLine, type MdpStatus, type TnaCategory } from './types';

export type RowStatus = MdpStatus | 'not-started';
export const ROW_STATUS_LABEL: Record<RowStatus, string> = { ...MDP_STATUS_LABEL, 'not-started': 'Not started' };

export interface RosterRow {
	e: Employee;
	mdp?: Mdp;
	status: RowStatus;
	designation: string;
	department: string;
	levelId: string;
	level: string;
	clusterId: string;
	cluster: string;
	business: string;
	location: string;
	supervisorId: string;
	trainings: number;
}

/** One row per employee eligible for the cycle (people with no level included, as the pre-check counts them); from the MDP's record once submitted */
export function roster(c: Cycle, mdps: Mdp[], employees: Employee[], levelAsg: Assignment, clusterAsg: Assignment, levels: LevelDef[], clusters: Group[]): RosterRow[] {
	const mine = new Map(mdps.filter((m) => m.cycleId === c.id).map((m) => [m.employeeId, m]));
	const levelName = (id: string) => levels.find((l) => l.id === id)?.name ?? '';
	const clusterName = (id: string) => clusters.find((g) => g.id === id)?.name ?? '';
	return employees
		.filter((e) => inBusiness(c, e) && inLevel(c, levelAsg.byEmployee.get(e.id)?.group ?? null))
		.map((e) => {
			const m = mine.get(e.id);
			const sn = m?.snapshot;
			const levelId = sn?.levelId ?? levelAsg.byEmployee.get(e.id)?.group ?? '';
			const clusterId = sn?.clusterId ?? clusterAsg.byEmployee.get(e.id)?.group ?? '';
			return {
				e,
				mdp: m,
				status: m?.status ?? 'not-started',
				designation: sn?.designation ?? e.designation,
				department: sn?.department ?? e.department,
				levelId,
				level: sn?.levelName || levelName(levelId),
				clusterId,
				cluster: sn?.clusterName || clusterName(clusterId),
				business: sn?.business ?? e.business,
				location: sn?.location ?? e.location,
				supervisorId: sn?.supervisorId ?? e.supervisorId ?? '',
				trainings: m ? m.lines.filter((l) => l.status !== 'Rejected').length : 0
			};
		});
}

export interface AdminFilter {
	q: string;
	business: string;
	department: string;
	cluster: string;
	level: string;
	status: string;
	category: string;
	/** A course id, or `add:<title>` for an Additional title */
	course: string;
	supervisor: string;
}
export const NO_ADMIN_FILTER: AdminFilter = { q: '', business: '', department: '', cluster: '', level: '', status: '', category: '', course: '', supervisor: '' };

/** What a line is about: its course, or its Additional title */
export function lineKey(c: Cycle, l: MdpLine): { key: string; title: string } {
	if (l.category === 'Additional') return { key: `add:${normTopic(l.title ?? '')}`, title: (l.title ?? '').trim() };
	const o = c.offerings.find((x) => x.id === l.offeringId);
	return { key: o?.courseId ?? l.offeringId ?? '', title: o?.title ?? '' };
}

export function filterRoster(rows: RosterRow[], f: AdminFilter, c: Cycle, today = todayIso()): RosterRow[] {
	const q = f.q.trim().toLowerCase();
	return rows.filter((r) => {
		const live = r.mdp?.lines.filter((l) => l.status !== 'Rejected') ?? [];
		return (
			(!q || `${r.e.name} ${r.e.id}`.toLowerCase().includes(q)) &&
			(!f.business || r.business === f.business) &&
			(!f.department || r.department === f.department) &&
			(!f.cluster || r.clusterId === f.cluster) &&
			(!f.level || r.levelId === f.level) &&
			(!f.status || r.status === f.status || (f.status === 'escalated' && !!r.mdp && slaOf(r.mdp, today)?.state === 'escalated')) &&
			(!f.supervisor || r.supervisorId === f.supervisor) &&
			(!f.category || live.some((l) => l.category === f.category)) &&
			(!f.course || live.some((l) => lineKey(c, l).key === f.course))
		);
	});
}

/** The trainings on the roster's MDPs, for the training filter */
export function courseOptions(rows: RosterRow[], c: Cycle) {
	const by = new Map<string, string>();
	for (const r of rows) for (const l of r.mdp?.lines ?? []) if (l.status !== 'Rejected') {
		const k = lineKey(c, l);
		if (k.key && !by.has(k.key)) by.set(k.key, k.title);
	}
	return [...by].map(([key, title]) => ({ key, title })).sort((a, b) => a.title.localeCompare(b.title));
}

// --- Exports (doc §4.10) -----------------------------------------------------------------------

const nameOf = (id?: string) => (id ? (employeeById(id)?.name ?? id) : '');

/** Export-1: one row per employee, trainings by category (Rejected left out); Functional as wide as the most any row has */
export function export1(rows: RosterRow[], c: Cycle): string {
	const titles = (r: RosterRow, k: TnaCategory) => (r.mdp?.lines.filter((l) => l.category === k && l.status !== 'Rejected') ?? []).map((l) => lineKey(c, l).title);
	const fn = Math.max(1, ...rows.map((r) => titles(r, 'Functional').length));
	const cols: [TnaCategory, string, number][] = [['Soft Skills', 'Soft', 2], ['IT Skills', 'IT', 2], ['Physio', 'Physio', 1], ['Functional', 'Functional', fn], ['Additional', 'Additional', 2]];
	const header = ['Staff ID', 'Name', 'Designation', 'Level', 'Department', 'Cluster', 'Business', 'Email', 'Mobile', 'Supervisor', 'Period', 'Status', ...cols.flatMap(([, label, n]) => (n === 1 ? [label] : Array.from({ length: n }, (_, i) => `${label} ${i + 1}`)))];
	return toCsv(
		header,
		rows.map((r) => [
			r.e.id,
			r.e.name,
			r.designation,
			r.level,
			r.department,
			r.cluster,
			r.business,
			r.mdp?.snapshot?.email ?? r.mdp?.contact.email ?? '',
			r.mdp?.snapshot?.mobile ?? r.mdp?.contact.mobile ?? '',
			r.supervisorId ? `${nameOf(r.supervisorId)} (${r.supervisorId})` : '',
			c.period,
			ROW_STATUS_LABEL[r.status],
			...cols.flatMap(([k, , n]) => {
				const t = titles(r, k);
				return Array.from({ length: n }, (_, i) => t[i] ?? '');
			})
		])
	);
}

/** Who gave a line its current status, and when: its last log entry, or the MDP's HR approval for HR Approved lines */
function decidedBy(m: Mdp, l: MdpLine): { by: string; at: string } | null {
	if (l.status === 'Proposed') return null;
	const own = [...m.log].reverse().find((x) => x.lineId === l.id);
	const whole = [...m.log].reverse().find((x) => x.role === 'HR' && x.action.startsWith('Approved'));
	const pick = own ?? (l.status === 'HR Approved' ? whole : undefined);
	return pick ? { by: pick.role === 'HR' ? pick.by : nameOf(pick.by), at: pick.at } : null;
}

/** Export-2: one row per employee × training (the sample-database shape); employees without an MDP left out */
export function export2(rows: RosterRow[], c: Cycle): string {
	const header = ['SL', 'Enroll Number', 'Name', 'Designation', 'Cluster Department', 'Training Name', 'Training Category', 'Level', 'Business', 'Line Status', 'Approved By', 'Approved On'];
	const out: (string | number)[][] = [];
	for (const r of rows)
		for (const l of r.mdp?.lines ?? []) {
			const d = decidedBy(r.mdp!, l);
			out.push([out.length + 1, r.e.id, r.e.name, r.designation, r.cluster, lineKey(c, l).title, l.category, r.level, r.business, l.status, d?.by ?? '', d ? formatDate(dateOnly(d.at)) : '']);
		}
	return toCsv(header, out);
}

// --- Dashboard ---------------------------------------------------------------------------------

export interface TrackerRow {
	key: string;
	eligible: number;
	submitted: number;
	approved: number;
}
const isSubmitted = (s: RowStatus) => s !== 'draft' && s !== 'not-started';

/** Eligible, submitted (past Draft) and approved, overall and by business, cluster and level */
export function tracker(rows: RosterRow[]) {
	const by = (keyOf: (r: RosterRow) => string) => {
		const m = new Map<string, TrackerRow>();
		for (const r of rows) {
			const k = keyOf(r) || '—';
			const t = m.get(k) ?? m.set(k, { key: k, eligible: 0, submitted: 0, approved: 0 }).get(k)!;
			t.eligible++;
			if (isSubmitted(r.status)) t.submitted++;
			if (r.status === 'approved') t.approved++;
		}
		return [...m.values()].sort((a, b) => b.eligible - a.eligible || a.key.localeCompare(b.key));
	};
	return { total: by(() => 'All')[0] ?? { key: 'All', eligible: 0, submitted: 0, approved: 0 }, business: by((r) => r.business), cluster: by((r) => r.cluster), level: by((r) => r.level) };
}

/** Pending Supervisor MDPs past the reminder day, longest wait first */
export const pastSla = (mdps: Mdp[], today: string) =>
	mdps.map((m) => ({ m, sla: slaOf(m, today) })).filter((x) => x.sla && x.sla.state !== 'ok').sort((a, b) => b.sla!.days - a.sla!.days);

export interface HeatRow {
	key: string;
	title: string;
	total: number;
	byLevel: Map<string, number>;
	byCluster: Map<string, number>;
}

/** Headcount per training still wanted (not Rejected or Deferred, MDPs past the employee), by level and cluster as recorded */
export function heatmap(c: Cycle, mdps: Mdp[]): HeatRow[] {
	const rows = new Map<string, HeatRow & { people: Set<string> }>();
	for (const m of mdps) {
		if (m.cycleId !== c.id || !inDemand(m) || !m.snapshot) continue;
		for (const l of m.lines) {
			if (l.status === 'Rejected' || l.status === 'Deferred') continue;
			const k = lineKey(c, l);
			const r = rows.get(k.key) ?? rows.set(k.key, { key: k.key, title: k.title, total: 0, byLevel: new Map(), byCluster: new Map(), people: new Set() }).get(k.key)!;
			if (r.people.has(m.employeeId)) continue;
			r.people.add(m.employeeId);
			r.total++;
			const lv = m.snapshot.levelName || '—';
			const cl = m.snapshot.clusterName || '—';
			r.byLevel.set(lv, (r.byLevel.get(lv) ?? 0) + 1);
			r.byCluster.set(cl, (r.byCluster.get(cl) ?? 0) + 1);
		}
	}
	return [...rows.values()].map(({ people: _, ...r }) => r).sort((a, b) => b.total - a.total || a.title.localeCompare(b.title));
}

/** Additional titles asked for (case and spaces ignored), with how many and their statuses */
export function additionalRequests(c: Cycle, mdps: Mdp[]) {
	const by = new Map<string, { title: string; type: string; count: number; statuses: Map<string, number> }>();
	for (const m of mdps) {
		if (m.cycleId !== c.id || m.status === 'draft') continue;
		for (const l of m.lines.filter((x) => x.category === 'Additional')) {
			const k = normTopic(l.title ?? '');
			const r = by.get(k) ?? by.set(k, { title: (l.title ?? '').trim(), type: l.type ?? 'In-house', count: 0, statuses: new Map() }).get(k)!;
			r.count++;
			const st = l.newCourse ? 'New course' : l.status;
			r.statuses.set(st, (r.statuses.get(st) ?? 0) + 1);
		}
	}
	return [...by.values()].sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
}

/** MDPs whose supervisor was entered by hand, for HR to verify */
export const manualSupervisors = (c: Cycle, mdps: Mdp[]) => mdps.filter((m) => m.cycleId === c.id && m.snapshot?.manualSupervisor);

// --- Demand report (closed cycle) --------------------------------------------------------------

export interface ReportRow {
	key: string;
	title: string;
	newCourse: boolean;
	total: number;
	byLevel: Map<string, number>;
	byCluster: Map<string, number>;
	byLocation: Map<string, number>;
	/** level|cluster|location -> headcount */
	cells: Map<string, number>;
}

/** HR Approved lines by course × level × cluster × location, and how many lines are still undecided */
export function demandReport(c: Cycle, mdps: Mdp[]): { rows: ReportRow[]; undecided: number } {
	const rows = new Map<string, ReportRow>();
	let undecided = 0;
	const add = (map: Map<string, number>, k: string) => map.set(k, (map.get(k) ?? 0) + 1);
	for (const m of mdps) {
		if (m.cycleId !== c.id || !m.snapshot) continue;
		for (const l of m.lines) {
			if (inDemand(m) && (l.status === 'Proposed' || l.status === 'Supervisor Approved')) undecided++;
			if (!['HR Approved', 'Scheduled', 'Enrolled', 'Completed', 'No-show'].includes(l.status)) continue;
			const k = lineKey(c, l);
			const key = l.category === 'Additional' ? `new:${normTopic(k.title)}` : k.key;
			const r = rows.get(key) ?? rows.set(key, { key, title: k.title, newCourse: l.category === 'Additional', total: 0, byLevel: new Map(), byCluster: new Map(), byLocation: new Map(), cells: new Map() }).get(key)!;
			const lv = m.snapshot.levelName || '—';
			const cl = m.snapshot.clusterName || '—';
			const loc = m.snapshot.location || '—';
			r.total++;
			add(r.byLevel, lv);
			add(r.byCluster, cl);
			add(r.byLocation, loc);
			add(r.cells, `${lv}|${cl}|${loc}`);
		}
	}
	return { rows: [...rows.values()].sort((a, b) => b.total - a.total || a.title.localeCompare(b.title)), undecided };
}

/** One row per course × level × cluster × location with its headcount */
export function reportCsv(c: Cycle, rows: ReportRow[]): string {
	const out: (string | number)[][] = [];
	for (const r of rows) for (const [cell, n] of r.cells) out.push([c.period, r.title, r.newCourse ? 'New course' : 'Catalogue', ...cell.split('|'), n]);
	return toCsv(['Period', 'Training', 'Kind', 'Level', 'Cluster', 'Location', 'Headcount'], out);
}
