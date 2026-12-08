// TNA cycles and MDPs (ld-tna-cycle-mdp), kept in local storage. HR sets up and publishes cycles; employees fill their MDP.
import { addCalendarDays, formatDate, nowIso, todayIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { EMPLOYEES, employeeById } from '../employees';
import { myEnrollments } from '../progress/learner';
import { progressStore } from '../progress/store.svelte';
import { whoOf, type Who } from '../training/seenBy';
import { trainingStore } from '../training/store.svelte';
import { defaultDates, defaultPeriod, defaultRules, defaultTraining, isOpen, precheck, trainingOf, validateCycle, type Errors } from './cycle';
import { groupStore } from './groups.svelte';
import { demandLines, snapshotWho, supervisorOf, snapshotFor, validateMdp, type MdpContext } from './mdp';
import { pickTree } from '../requests/needs';
import { clusterNotes, history, offeringFolders, offeringsOf } from './offerings';
import { courseKeyOf, dateError, fill, pool } from './batches';
import { budgetError, courseFeeLine } from './budget';
import { accessStore } from './access.svelte';
import { scopedMdps } from './scope';
import { deliveryReminders, outcomeOf, reviewDueOn, reviewsDue } from './delivery';
import { progressKey } from '../progress/types';
import { eligibleFor, validSupervisor } from './cycle';
import { seedCycle, seedMdps } from './seed';
import { MDP_STATUS_LABEL, type ActorRole, type Batch, type Cycle, type Mdp, type MdpContact, type MdpCourse, type MdpLine, type ExpenseLine, type LineReview, type Budget } from './types';
import { slaDays, slaError, useSlaDays } from './approvals';
import { actorRole, addBySupervisor, canHrApprove, canSend, decide, hrActsAsSupervisor, isSupervisor, replace, resubmitReset, undo } from './approvals';
import { eligible } from './offerings';
import { ACTOR } from '../training/types';

// v1: cycles with their offerings, and MDPs
// v2: supervisor and HR approvals, line statuses and the log (ld-tna-mdp-approvals)
// v3: batches (ld-tna-batches)
const KEY = 'ld-tna-cycles-v4';
const OLD_KEYS = ['ld-tna-cycles-v2', 'ld-tna-cycles-v1'];

interface Stored {
	cycles: Cycle[];
	mdps: Mdp[];
	batches: Batch[];
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export class CycleStore {
	cycles = $state<Cycle[]>([]);
	mdps = $state<Mdp[]>([]);
	batches = $state<Batch[]>([]);
	ready = $state(false);

	/** At most one cycle is published at a time */
	get published() {
		return this.cycles.find((c) => c.status === 'published');
	}
	byId = (id: string) => this.cycles.find((c) => c.id === id);
	/** Ids of closed cycles: HR decides their waiting MDPs on behalf of the supervisor */
	get closedIds() {
		return new Set(this.cycles.filter((c) => c.status === 'closed').map((c) => c.id));
	}

	/** Demand in the published cycle (Training Needs): its submitted lines in the folders as they were at publish, and the level and cluster each MDP recorded */
	demand = $derived.by(() => (this.defaultDemandCycle ? this.demandFor(this.defaultDemandCycle.id) : null));

	/** Cycles Demand can show: Published and Closed, newest period first; the default is the Published one, else the latest Closed */
	get demandCycles() {
		return this.cycles.filter((c) => c.status !== 'draft').sort((a, b) => b.period.localeCompare(a.period));
	}
	get defaultDemandCycle() {
		return this.published ?? this.demandCycles[0];
	}

	/** Demand in one cycle: its submitted lines in the folders as they were at publish, and the level and cluster each MDP recorded */
	/** The MDPs the acting HR admin may see: their business scope (ld-tna-roles-scope); everyone's otherwise */
	get visibleMdps() {
		return scopedMdps(this.mdps, accessStore.scope, EMPLOYEES);
	}

	demandFor(cycleId: string) {
		const c = this.byId(cycleId);
		if (!c || c.status === 'draft') return null;
		const mdps = this.visibleMdps;
		const { lines, additional } = demandLines(c, mdps, EMPLOYEES);
		return { cycle: c, tree: pickTree(lines, offeringFolders(c, additional)), ...snapshotWho(c, mdps) };
	}
	mdpOf = (cycleId: string, employeeId: string) => this.mdps.find((m) => m.cycleId === cycleId && m.employeeId === employeeId);

	private save() {
		writeJson(KEY, $state.snapshot({ cycles: this.cycles, mdps: this.mdps, batches: this.batches }));
	}

	/** Seeding needs the catalogue, levels and progress, which a page can ask for before the layout loads them */
	private deps() {
		if (!trainingStore.ready) trainingStore.load();
		groupStore.ensure();
		progressStore.ensure();
	}

	constructor() {
		this.claimSla();
	}

	/** Waiting times use each cycle's own reminder and escalation days: the store that loads or edits cycles answers for them */
	private claimSla() {
		useSlaDays((id) => slaDays(this.byId(id)));
	}

	/** The employee opened their MDP: its decision notices are read */
	markSeen(mdpId: string) {
		const m = this.mdps.find((x) => x.id === mdpId);
		if (!m) return;
		m.seenAt = nowIso();
		this.save();
	}

	/** Re-reads the stored data (the admin's Reload) */
	reload() {
		this.ready = false;
		this.ensure();
	}

	ensure() {
		this.claimSla();
		if (this.ready) return;
		for (const k of OLD_KEYS) writeJson(k, null);
		const d = readJson<Stored>(KEY);
		if (d && Array.isArray(d.cycles) && Array.isArray(d.mdps) && Array.isArray(d.batches)) {
			this.cycles = d.cycles.map(normaliseCycle);
			this.mdps = d.mdps;
			this.batches = d.batches.map(normaliseBatch);
		} else this.seed();
		this.ready = true;
		// Lines in batch trainings follow attendance (ld-tna-delivery)
		this.refreshDelivery();
	}

	// A fresh start has no cycle: HR creates the first one in Setup
	private seed() {
		this.cycles = [];
		this.batches = [];
		this.mdps = [];
		this.save();
	}

	/** The old sample: one published cycle with MDPs moved along (kept for the self-check and demos) */
	seedSample() {
		this.deps();
		const today = todayIso();
		const categories = $state.snapshot(trainingStore.categories);
		const courses = $state.snapshot(trainingStore.courses);
		const cycle = seedCycle(today, categories, courses, groupStore.levels.map((l) => l.id));
		const lv = groupStore.levelAssignment;
		const cl = groupStore.clusterAssignment;
		const data = { trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today };
		this.cycles = [cycle];
		this.batches = [];
		this.mdps = seedMdps(cycle, EMPLOYEES, (id) => whoOf(id, lv, cl), (id) => history(myEnrollments(data, id), categories, courses, [], today).done, (w) => this.names(w), today);
		this.save();
	}

	/** Dev simulator: back to a fresh start with no cycle */
	reset() {
		this.seed();
		this.ready = true;
	}

	/** Level and cluster names as they are now */
	names(w: Who) {
		return { level: groupStore.levels.find((l) => l.id === w.level)?.name ?? '', cluster: groupStore.clusters.find((c) => c.id === w.cluster)?.name ?? '' };
	}

	/** The employee's current level and cluster, and the courses they completed in five years */
	/** Reads only (safe inside $derived): the page or the layout has loaded the stores */
	contextFor(cycle: Cycle, employeeId: string, today = todayIso()): MdpContext | null {
		const employee = employeeById(employeeId);
		if (!employee) return null;
		const who = whoOf(employeeId, groupStore.levelAssignment, groupStore.clusterAssignment);
		const data = { trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today };
		const done = history(myEnrollments(data, employeeId), trainingStore.categories, trainingStore.courses, [], today).done;
		return { cycle, who, employee, employees: EMPLOYEES, done, today };
	}

	/** The pre-check of a cycle: its offerings (the live preview while Draft, the snapshot once published) and what HR should look at */
	checkOf(c: Pick<Cycle, 'id' | 'status' | 'offerings' | 'rules' | 'businesses' | 'levels'>) {
		const offerings = c.status === 'published' ? c.offerings : offeringsOf(c.id, trainingStore.categories, trainingStore.courses, groupStore.levels.map((l) => l.id));
		const pc = precheck(c as Cycle, offerings, EMPLOYEES, groupStore.levelAssignment, groupStore.clusterAssignment, groupStore.levels, groupStore.designations, groupStore.clusters);
		return { offerings, ...pc, draftPending: c.status === 'draft' && !!trainingStore.draft, ...clusterNotes(trainingStore.categories) };
	}

	// --- Cycles (HR) ---------------------------------------------------------------------------

	/** A Draft cycle with the default period, dates and rules; returns its id */
	createCycle(today = todayIso()): string {
		const period = defaultPeriod(today, this.cycles);
		const dates = defaultDates(period, today);
		const c: Cycle = { id: uid('cyc'), period, ...dates, training: defaultTraining(period, dates.closes), status: 'draft', rules: defaultRules(), businesses: [], levels: [], offerings: [] };
		this.cycles.push(c);
		this.save();
		return c.id;
	}

	/** A Draft cycle takes every field; a Published one only a close date not before today or its open date. Returns errors, or null when saved.
	 *  The budget total is set here while Draft and on the Calendar tab afterwards (setBudget) */
	updateCycle(id: string, patch: Partial<Pick<Cycle, 'period' | 'opens' | 'closes' | 'training' | 'rules' | 'businesses' | 'levels' | 'sla'>> & { budgetTotal?: number }, today = todayIso()): Errors | null {
		const c = this.byId(id);
		if (!c) return { period: 'This cycle no longer exists' };
		this.claimSla();
		if (c.status === 'published') {
			// A published cycle moves only its close date, its supervisor deadline and its budget total
			const extra = Object.keys(patch).filter((k) => k !== 'closes' && k !== 'sla' && k !== 'budgetTotal');
			if (extra.length) return { [extra[0]]: 'A published cycle can only change its close date, supervisor deadline and budget' };
			if (!patch.closes && !patch.sla && patch.budgetTotal === undefined) return { closes: "The close date can't be before today or the open date" };
			if (patch.budgetTotal !== undefined && !(Number.isInteger(patch.budgetTotal) && patch.budgetTotal >= 0)) return { budget: 'Use a whole number of at least 0' };
			if (patch.closes !== undefined && (patch.closes < today || patch.closes < c.opens)) return { closes: "The close date can't be before today or the open date" };
			const s = patch.sla && slaError(patch.sla);
			if (s) return { sla: s };
			if (patch.closes) c.closes = patch.closes;
			if (patch.sla) c.sla = { ...patch.sla };
			if (patch.budgetTotal !== undefined) c.budget = { byCategory: {}, ...c.budget, total: patch.budgetTotal };
			this.save();
			return null;
		}
		const { budgetTotal, ...fields } = patch;
		const next: Cycle = { ...$state.snapshot(c), ...$state.snapshot(fields) } as Cycle;
		next.period = next.period.trim();
		if (budgetTotal !== undefined) next.budget = { byCategory: {}, ...next.budget, total: budgetTotal };
		const e = validateCycle(next, this.cycles);
		if (Object.keys(e).length) return e;
		Object.assign(c, next);
		this.save();
		return null;
	}

	/** Takes the offerings snapshot from the live catalogue (never the course-lister draft). Returns why it was refused.
	 *  `dev`: the dev simulator skips the setup checks (the sample's training period starts before its window closes) */
	publish(id: string, dev = false): string | void {
		const c = this.byId(id);
		if (!c || c.status !== 'draft') return;
		const other = this.published;
		if (other) return `${other.period} is still published`;
		if (!dev && Object.keys(validateCycle(c, this.cycles)).length) return 'Fix the cycle first';
		if (!c.budget) return 'Set the training budget';
		this.deps();
		const offerings = offeringsOf(c.id, $state.snapshot(trainingStore.categories), $state.snapshot(trainingStore.courses), groupStore.levels.map((l) => l.id));
		if (!offerings.length) return 'No Type in the catalogue can be offered';
		Object.assign(c, { status: 'published', offerings, publishedAt: nowIso(), log: [...(c.log ?? []), { at: nowIso(), by: ACTOR, action: `Published ${c.period}` }] });
		this.save();
	}

	deleteCycle(id: string): string | void {
		const c = this.byId(id);
		if (!c) return;
		if (c.status !== 'draft') return 'A published cycle can’t be deleted';
		this.cycles = this.cycles.filter((x) => x.id !== id);
		this.mdps = this.mdps.filter((m) => m.cycleId !== id);
		this.save();
	}

	// --- MDPs (employee) -----------------------------------------------------------------------

	/** The person's MDP in the cycle, made the first time: one per employee per cycle (V2). Null outside the open window */
	startMdp(cycleId: string, employeeId: string, today = todayIso()): Mdp | null {
		const have = this.mdpOf(cycleId, employeeId);
		if (have) return have;
		const c = this.byId(cycleId);
		if (!isOpen(c, today)) return null;
		// The store refuses someone the cycle doesn't cover, not only the page
		const emp = employeeById(employeeId);
		if (!c || !emp || !eligibleFor(c, emp, whoOf(employeeId, groupStore.levelAssignment, groupStore.clusterAssignment).level)) return null;
		// Official email and mobile come from the master (doc §4.2); qualification is the employee's to fill
		const e = employeeById(employeeId);
		this.mdps.push({ id: uid('mdp'), cycleId, employeeId, status: 'draft', lines: [], contact: { email: e?.email ?? '', mobile: e?.mobile ?? '', qualification: '' }, updatedAt: nowIso(), log: [] });
		this.save();
		return this.mdps.at(-1)!;
	}

	private editable(mdpId: string, today: string) {
		this.deps();
		const m = this.mdps.find((x) => x.id === mdpId);
		const c = m && this.byId(m.cycleId);
		const ctx = m && c ? this.contextFor(c, m.employeeId, today) : null;
		return m && ctx && (m.status === 'draft' || m.status === 'returned') && isOpen(c, today) ? { m, ctx } : null;
	}

	/** Saves a Draft; checks only V1, V4 and V5. Returns errors, or null when saved */
	saveDraft(mdpId: string, patch: { lines?: MdpLine[]; courses?: MdpCourse[]; contact?: MdpContact; manualSupervisorId?: string }, today = todayIso()): Errors | null {
		const x = this.editable(mdpId, today);
		if (!x) return { cycle: 'This MDP can’t be changed now' };
		const next: Mdp = { ...$state.snapshot(x.m), ...$state.snapshot(patch) };
		const e = validateMdp(next, x.ctx, false);
		if (Object.keys(e).length) return e;
		Object.assign(x.m, next, { updatedAt: nowIso() });
		this.save();
		return null;
	}

	/** Runs every check; on success it is Pending Supervisor with the record of the employee at submit. A Returned MDP resubmits */
	submit(mdpId: string, submittedBy: string, today = todayIso(), confirmed = false): Errors | null {
		const x = this.editable(mdpId, today);
		if (!x || x.m.nominatedBy) return { cycle: 'This MDP can’t be submitted now' };
		const again = x.m.status === 'returned';
		const lines = again ? resubmitReset($state.snapshot(x.m.lines) as MdpLine[]) : x.m.lines;
		const e = validateMdp({ ...x.m, lines }, x.ctx, true);
		if (!eligibleFor(x.ctx.cycle, x.ctx.employee, x.ctx.who.level)) e.eligibility = 'This cycle is not open to you';
		// V8: the signed-in person confirms; that is the MDP's digital acknowledgment
		if (!confirmed) e.acknowledge = 'Confirm the MDP before you submit';
		if (Object.keys(e).length) return e;
		const sup = supervisorOf(x.m, x.ctx.employee, EMPLOYEES)!;
		const at = nowIso();
		Object.assign(x.m, { status: 'pending-supervisor', lines, snapshot: snapshotFor(x.ctx.employee, x.ctx.who, this.names(x.ctx.who), x.m.contact, sup), submittedAt: at, submittedBy, acknowledged: { by: submittedBy, at }, updatedAt: at, returnComment: undefined });
		this.log(x.m, 'Employee', submittedBy, again ? 'Resubmitted' : 'Submitted');
		this.save();
		return null;
	}

	// --- Approvals (ld-tna-mdp-approvals) ----------------------------------------------------------

	private log(m: Mdp, role: ActorRole, by: string, action: string, extra: { lineId?: string; comment?: string } = {}) {
		m.log.push({ at: nowIso(), by, role, action, ...(extra.lineId ? { lineId: extra.lineId } : {}), ...(extra.comment?.trim() ? { comment: extra.comment.trim() } : {}) });
		m.updatedAt = nowIso();
	}

	/** Whether a person supervises anyone, or has MDPs escalated to them (drives the Team MDPs menu) */
	isSupervisor = (personId: string, today = todayIso()) => isSupervisor(personId, EMPLOYEES, this.mdps, today);

	private titleOf(m: Mdp, l: MdpLine) {
		return l.category === 'Additional' ? (l.title ?? '') : (this.byId(m.cycleId)?.offerings.find((o) => o.id === l.offeringId)?.title ?? '');
	}

	/** The MDP and the role an actor holds on it: its supervisor, the head once escalated, or HR ('HR') when the head is the supervisor */
	private asApprover(mdpId: string, actorId: string, today: string): { m: Mdp; role: ActorRole; by: string } | null {
		const m = this.mdps.find((x) => x.id === mdpId);
		if (!m) return null;
		if (actorId === 'HR') return hrActsAsSupervisor(m, EMPLOYEES, today, this.closedIds) ? { m, role: 'HR', by: ACTOR } : null;
		// Supervisors and heads act only while the cycle is published
		if (this.byId(m.cycleId)?.status !== 'published') return null;
		const role = actorRole(m, actorId, EMPLOYEES, today);
		return role ? { m, role, by: actorId } : null;
	}

	private setLines(x: { m: Mdp; role: ActorRole; by: string }, next: MdpLine[] | string, action: string, extra: { lineId?: string; comment?: string } = {}): string | void {
		if (typeof next === 'string') return next;
		x.m.lines = next;
		this.log(x.m, x.role, x.by, action, extra);
		this.save();
	}

	decideLine(mdpId: string, actorId: string, lineId: string, d: 'approve' | 'reject', reason = '', today = todayIso()): string | void {
		const x = this.asApprover(mdpId, actorId, today);
		if (!x) return 'You can’t act on this MDP';
		const l = x.m.lines.find((y) => y.id === lineId);
		return this.setLines(x, decide($state.snapshot(x.m.lines) as MdpLine[], lineId, d, reason), `${d === 'approve' ? 'Approved' : 'Rejected'} ${l ? this.titleOf(x.m, l) : ''}`, { lineId, comment: reason });
	}

	replaceLine(mdpId: string, actorId: string, lineId: string, offeringId: string, today = todayIso()): string | void {
		const x = this.asApprover(mdpId, actorId, today);
		const o = x && this.byId(x.m.cycleId)?.offerings.find((y) => y.id === offeringId);
		if (!x || !o) return 'You can’t act on this MDP';
		if (x.m.snapshot && !eligible(o, { level: x.m.snapshot.levelId, cluster: x.m.snapshot.clusterId })) return 'This training is not offered to them';
		const l = x.m.lines.find((y) => y.id === lineId);
		return this.setLines(x, replace($state.snapshot(x.m.lines) as MdpLine[], lineId, o, uid('l')), `Replaced ${l ? this.titleOf(x.m, l) : ''} with ${o.title}`, { lineId });
	}

	addLine(mdpId: string, actorId: string, offeringId: string, today = todayIso()): string | void {
		const x = this.asApprover(mdpId, actorId, today);
		const c = x && this.byId(x.m.cycleId);
		const o = c?.offerings.find((y) => y.id === offeringId);
		if (!x || !c || !o) return 'You can’t act on this MDP';
		if (x.m.snapshot && !eligible(o, { level: x.m.snapshot.levelId, cluster: x.m.snapshot.clusterId })) return 'This training is not offered to them';
		return this.setLines(x, addBySupervisor($state.snapshot(x.m.lines) as MdpLine[], o, c, uid('l')), `Added ${o.title}`);
	}

	undoLine(mdpId: string, actorId: string, lineId: string, today = todayIso()): string | void {
		const x = this.asApprover(mdpId, actorId, today);
		if (!x) return 'You can’t act on this MDP';
		const l = x.m.lines.find((y) => y.id === lineId);
		if (!l || l.status === 'Proposed') return;
		return this.setLines(x, undo($state.snapshot(x.m.lines) as MdpLine[], lineId, (y) => this.titleOf(x.m, y)), `Undid the decision on ${this.titleOf(x.m, l)}`, { lineId });
	}

	/** The whole MDP back to the employee with a comment; not after close, when nobody could change it */
	returnMdp(mdpId: string, actorId: string, comment: string, today = todayIso()): string | void {
		const target = this.mdps.find((y) => y.id === mdpId);
		if (target && this.byId(target.cycleId)?.status === 'closed') return 'The cycle is closed';
		const x = actorId === 'HR' ? this.hrMdp(mdpId, 'pending-hr') ?? this.asApprover(mdpId, 'HR', today) : this.asApprover(mdpId, actorId, today);
		if (!x) return 'You can’t act on this MDP';
		if (!comment.trim()) return 'Give a comment';
		x.m.status = 'returned';
		x.m.returnComment = comment.trim();
		this.log(x.m, x.role, x.by, 'Returned to the employee', { comment });
		this.save();
	}

	sendToHr(mdpId: string, actorId: string, today = todayIso()): string | void {
		const x = this.asApprover(mdpId, actorId, today);
		if (!x) return 'You can’t act on this MDP';
		if (!canSend(x.m)) return 'Decide every training first';
		x.m.status = 'pending-hr';
		x.m.sentAt = nowIso();
		this.log(x.m, x.role, x.by, 'Sent to HR');
		this.save();
	}

	/** Approves every proposed line on the ticked MDPs and sends each to HR; returns how many were sent */
	bulkApproveAndSend(ids: string[], actorId: string, today = todayIso()): number {
		let n = 0;
		for (const id of ids) {
			const x = this.asApprover(id, actorId, today);
			if (!x) continue;
			x.m.lines = x.m.lines.map((l) => (l.status === 'Proposed' ? { ...l, status: 'Supervisor Approved' as const } : l));
			this.log(x.m, x.role, x.by, 'Approved every training');
			if (this.sendToHr(id, actorId, today) === undefined) n++;
		}
		this.save();
		return n;
	}

	/** A supervisor starts an MDP for a direct report who has none in the open cycle */
	nominate(cycleId: string, employeeId: string, actorId: string, today = todayIso()): Mdp | string {
		const e = employeeById(employeeId);
		if (!e || e.supervisorId !== actorId) return 'Only their supervisor can nominate them';
		if (this.mdpOf(cycleId, employeeId)) return 'They already have an MDP';
		const m = this.startMdp(cycleId, employeeId, today);
		if (!m) return 'The cycle is not open';
		m.nominatedBy = actorId;
		this.save();
		return m;
	}

	/** Sends a nomination: the employee's checks without contact details, then straight to HR with every line the supervisor's */
	submitNomination(mdpId: string, actorId: string, today = todayIso()): Errors | null {
		const x = this.editable(mdpId, today);
		if (!x || x.m.nominatedBy !== actorId) return { cycle: 'This nomination can’t be sent now' };
		const e = validateMdp(x.m, x.ctx, true);
		delete e.email;
		delete e.mobile;
		if (Object.keys(e).length) return e;
		const at = nowIso();
		const lines = x.m.lines.map((l) => ({ ...l, source: 'Supervisor' as const, status: 'Supervisor Approved' as const }));
		Object.assign(x.m, { status: 'pending-hr', lines, snapshot: snapshotFor(x.ctx.employee, x.ctx.who, this.names(x.ctx.who), x.m.contact, { id: actorId, manual: false }), submittedAt: at, submittedBy: actorId, acknowledged: { by: actorId, at }, sentAt: at });
		this.log(x.m, 'Supervisor', actorId, 'Nominated and sent to HR');
		this.save();
		return null;
	}

	// --- HR admin (ld-tna-mdp-admin) ---------------------------------------------------------------

	/** Closes a Published cycle on or after its close date; HR then decides what is left */
	closeCycle(id: string, today = todayIso()): string | void {
		const c = this.byId(id);
		if (!c || c.status !== 'published') return 'Only a published cycle can be closed';
		if (today < c.closes) return `It can be closed from ${formatDate(c.closes)}`;
		Object.assign(c, { status: 'closed', closedAt: nowIso(), log: [...(c.log ?? []), { at: nowIso(), by: ACTOR, action: `Closed ${c.period}` }] });
		this.save();
	}

	/** Dev simulator: moves a cycle one status on or back (Draft, Published, Closed), skipping the date rules. Returns why not */
	devStep(id: string, d: 1 | -1, today = todayIso()): string | void {
		const c = this.byId(id);
		if (!c) return 'No cycle';
		const note = (action: string) => {
			c.log = [...(c.log ?? []), { at: nowIso(), by: 'Dev simulator', action }];
			this.save();
		};
		if (d === 1 && c.status === 'draft') {
			// Only one cycle is published at a time: the simulator closes the open one rather than stopping
			const other = this.published;
			if (other) Object.assign(other, { status: 'closed', closedAt: nowIso(), log: [...(other.log ?? []), { at: nowIso(), by: 'Dev simulator', action: `Closed ${other.period}` }] });
			return this.publish(id, true);
		}
		if (d === 1 && c.status === 'published') {
			if (today < c.closes) c.closes = today;
			return this.closeCycle(id, today);
		}
		if (d === -1 && c.status === 'closed') {
			if (this.published) return `${this.published.period} is published`;
			// Open again for 30 days so employees can act
			Object.assign(c, { status: 'published', closedAt: undefined, closes: c.closes < today ? addCalendarDays(today, 30) : c.closes });
			return note(`Reopened ${c.period}`);
		}
		if (d === -1 && c.status === 'published') {
			Object.assign(c, { status: 'draft', publishedAt: undefined });
			return note(`Back to draft ${c.period}`);
		}
	}

	/** Sets an MDP's status (trainings keep theirs), with a reason in the log */
	overrideStatus(mdpId: string, to: Mdp['status'], reason: string): string | void {
		const m = this.mdps.find((x) => x.id === mdpId);
		if (!m) return 'This MDP no longer exists';
		if (!reason.trim()) return 'Give a reason';
		if (m.status === to) return 'It already has that status';
		const from = MDP_STATUS_LABEL[m.status];
		m.status = to;
		if (to === 'approved') m.approvedAt = nowIso();
		if (to === 'pending-hr') m.sentAt = nowIso();
		this.log(m, 'HR', ACTOR, `Status changed from ${from} to ${MDP_STATUS_LABEL[to]}`, { comment: reason });
		this.save();
	}

	/** Gives a waiting MDP another supervisor (not the employee); its waiting time starts again today */
	reassignSupervisor(mdpId: string, supervisorId: string, reason: string, today = todayIso()): string | void {
		const m = this.mdps.find((x) => x.id === mdpId);
		if (!m?.snapshot || m.status !== 'pending-supervisor') return 'Only an MDP waiting for its supervisor can be reassigned';
		const id = supervisorId.trim().toUpperCase();
		if (!employeeById(id) || id === m.employeeId) return 'Pick another employee';
		if (!reason.trim()) return 'Give a reason';
		const was = m.snapshot.supervisorId;
		Object.assign(m.snapshot, { supervisorId: id, manualSupervisor: false });
		m.submittedAt = `${today}T${nowIso().slice(11)}`;
		this.log(m, 'HR', ACTOR, `Supervisor changed from ${employeeById(was)?.name ?? was} to ${employeeById(id)?.name ?? id}`, { comment: reason });
		this.save();
	}

	/** HR starts an MDP for an eligible employee who has none */
	startOnBehalf(cycleId: string, employeeId: string, today = todayIso()): Mdp | string {
		if (this.mdpOf(cycleId, employeeId)) return 'They already have an MDP';
		const m = this.startMdp(cycleId, employeeId, today);
		if (!m) return 'The cycle is not open';
		m.addedByHr = true;
		this.save();
		return m;
	}

	/** Submits for the employee: their checks without contact details; lines are HR's and go to the supervisor */
	submitOnBehalf(mdpId: string, today = todayIso()): Errors | null {
		const x = this.editable(mdpId, today);
		if (!x || !x.m.addedByHr || x.m.status !== 'draft') return { cycle: 'This MDP can’t be submitted now' };
		const e = validateMdp(x.m, x.ctx, true);
		delete e.email;
		delete e.mobile;
		if (Object.keys(e).length) return e;
		const sup = supervisorOf(x.m, x.ctx.employee, EMPLOYEES)!;
		const at = nowIso();
		const lines = x.m.lines.map((l) => ({ ...l, source: 'HR' as const, status: 'Proposed' as const }));
		Object.assign(x.m, { status: 'pending-supervisor', lines, snapshot: snapshotFor(x.ctx.employee, x.ctx.who, this.names(x.ctx.who), x.m.contact, sup), submittedAt: at, submittedBy: ACTOR, acknowledged: { by: ACTOR, at } });
		this.log(x.m, 'HR', ACTOR, 'Added on behalf of the employee and submitted');
		this.save();
		return null;
	}

	// --- Batches (ld-tna-batches) -------------------------------------------------------------------

	setMinBatch(cycleId: string, n: number): string | void {
		const c = this.byId(cycleId);
		if (!c) return;
		if (!Number.isInteger(n) || n < 1) return 'Use a whole number of at least 1';
		c.minBatch = n;
		this.save();
	}

	/** The cycle's training budget; null removes it (ld-tna-calendar-budget) */
	setBudget(cycleId: string, b: Budget | null): string | void {
		const c = this.byId(cycleId);
		if (!c) return 'This cycle no longer exists';
		if (b) {
			const err = budgetError(b);
			if (err) return err;
			c.budget = structuredClone($state.snapshot(b)) as Budget;
		} else delete c.budget;
		this.save();
	}

	private lineAt(ref: string) {
		const [mdpId, lineId] = ref.split('/');
		const m = this.mdps.find((x) => x.id === mdpId);
		const l = m?.lines.find((x) => x.id === lineId);
		return m && l ? { m, l } : null;
	}

	/** Lines placed in a batch become Scheduled; taken out, HR Approved again */
	private mark(refs: string[], status: 'Scheduled' | 'HR Approved', note?: string) {
		const touched = new Set<Mdp>();
		for (const r of refs) {
			const x = this.lineAt(r);
			if (!x) continue;
			x.l.status = status;
			touched.add(x.m);
		}
		// One entry per MDP, without a line id, so Export-2 keeps showing who approved each line
		if (note) for (const m of touched) this.log(m, 'HR', ACTOR, note);
	}

	private batchFields(cycleId: string, f: Pick<Batch, 'startDate' | 'endDate' | 'capacity' | 'expenses'>): string | null {
		const c = this.byId(cycleId);
		if (!c || c.status !== 'closed') return 'Batches are planned for a closed cycle';
		if (!Number.isInteger(f.capacity) || f.capacity < 1) return 'Capacity must be at least 1';
		const e = expenseError(f.expenses);
		if (e) return e;
		return dateError(c, f.startDate, f.endDate);
	}

	/** What an e-learning course asked for in the MDPs costs, planned and actual (ld-tna-period-budget) */
	setCoursePlan(cycleId: string, key: string, lines: ExpenseLine[]): string | void {
		const c = this.byId(cycleId);
		if (!c || c.status === 'draft') return 'Courses are planned once the cycle is published';
		const e = expenseError(lines);
		if (e) return e;
		if (lines.some((l) => l.actual !== undefined && !(Number.isInteger(l.actual) && l.actual >= 0))) return 'Use whole numbers of at least 0';
		c.coursePlans = { ...(c.coursePlans ?? {}), [key]: { expenses: structuredClone($state.snapshot(lines)) as ExpenseLine[] } };
		this.save();
	}

	/** After delivery: what each line really cost, with a bill or reference; extra lines are unplanned (ld-tna-period-budget) */
	recordActuals(batchId: string, lines: ExpenseLine[]): string | void {
		const b = this.batches.find((x) => x.id === batchId);
		if (!b) return 'This batch no longer exists';
		const e = expenseError(lines);
		if (e) return e;
		if (lines.some((l) => l.actual !== undefined && !(Number.isInteger(l.actual) && l.actual >= 0))) return 'Use whole numbers of at least 0';
		b.expenses = structuredClone($state.snapshot(lines)) as ExpenseLine[];
		this.save();
	}

	/** Other batches' waitlists of the course, in order: a new batch takes them first */
	private waitlistsOf(cycleId: string, courseKey: string, except?: string) {
		return this.batches.filter((b) => b.cycleId === cycleId && b.courseKey === courseKey && b.id !== except).flatMap((b) => b.waitlist);
	}

	private dropFromWaitlists(courseKey: string, refs: string[], except: string) {
		for (const o of this.batches) if (o.id !== except && o.courseKey === courseKey) o.waitlist = o.waitlist.filter((r) => !refs.includes(r));
	}

	/** Adds a batch and fills it by priority; the rest of the matching lines go to its waitlist. Returns its id, or why not */
	addBatch(cycleId: string, courseKey: string, f: Pick<Batch, 'title' | 'audience' | 'startDate' | 'endDate' | 'delivery' | 'capacity' | 'expenses'> & Partial<Pick<Batch, 'trainer' | 'venue'>>): string | { error: string } {
		const err = this.batchFields(cycleId, f);
		if (err) return { error: err };
		const c = this.byId(cycleId)!;
		const got = fill(f.audience, f.capacity, pool(c, this.mdps, courseKey), this.waitlistsOf(cycleId, courseKey));
		const b: Batch = { id: uid('bat'), cycleId, courseKey, ...$state.snapshot(f), venue: f.delivery === 'in-person' ? f.venue?.trim() || undefined : undefined, placed: got.placed, waitlist: got.waitlist };
		this.batches.push(b);
		this.dropFromWaitlists(courseKey, got.placed, b.id);
		this.mark(got.placed, 'Scheduled', `Scheduled in the ${f.title} batch from ${f.startDate}`);
		this.save();
		return b.id;
	}

	/** Changes a batch without a training; a new audience or capacity fills it again (merge) */
	updateBatch(id: string, f: Pick<Batch, 'audience' | 'startDate' | 'endDate' | 'delivery' | 'capacity' | 'expenses'> & Partial<Pick<Batch, 'trainer' | 'venue'>>): string | void {
		const b = this.batches.find((x) => x.id === id);
		if (!b) return 'This batch no longer exists';
		if (b.trainingId) return 'A batch with a training can not change';
		const err = this.batchFields(b.cycleId, f);
		if (err) return err;
		this.mark(b.placed, 'HR Approved');
		const c = this.byId(b.cycleId)!;
		const got = fill(f.audience, f.capacity, pool(c, this.mdps, b.courseKey), [...b.placed, ...b.waitlist, ...this.waitlistsOf(b.cycleId, b.courseKey, b.id)]);
		Object.assign(b, $state.snapshot(f), { venue: f.delivery === 'in-person' ? f.venue?.trim() || undefined : undefined, placed: got.placed, waitlist: got.waitlist });
		this.dropFromWaitlists(b.courseKey, got.placed, b.id);
		this.mark(got.placed, 'Scheduled', `Batch of ${b.title} changed`);
		this.save();
	}

	deleteBatch(id: string): string | void {
		const b = this.batches.find((x) => x.id === id);
		if (!b) return;
		if (b.trainingId) return 'A batch with a training can not be deleted';
		this.mark(b.placed, 'HR Approved', `Batch of ${b.title} removed`);
		this.batches = this.batches.filter((x) => x.id !== id);
		this.save();
	}

	/** Takes a person out of a batch; the next person on its waitlist still to place moves in */
	removeFromBatch(id: string, ref: string): string | void {
		const b = this.batches.find((x) => x.id === id);
		if (!b || !b.placed.includes(ref)) return;
		if (b.trainingId) return 'Change the people in the training instead';
		b.placed = b.placed.filter((r) => r !== ref);
		this.mark([ref], 'HR Approved', `Taken out of the ${b.title} batch`);
		const next = b.waitlist.find((r) => this.lineAt(r)?.l.status === 'HR Approved');
		if (next) this.moveFromWaitlist(id, next);
		this.save();
	}

	moveFromWaitlist(id: string, ref: string): string | void {
		const b = this.batches.find((x) => x.id === id);
		if (!b || !b.waitlist.includes(ref)) return;
		if (b.trainingId) return 'Change the people in the training instead';
		if (b.placed.length >= b.capacity) return 'The batch is full';
		b.waitlist = b.waitlist.filter((r) => r !== ref);
		b.placed.push(ref);
		this.mark([ref], 'Scheduled', `Moved from the waitlist into the ${b.title} batch`);
		this.save();
	}

	/** Every unplaced line of a course (waitlisted or not) is deferred to a later cycle; returns how many */
	deferRemaining(cycleId: string, courseKey: string): number {
		const c = this.byId(cycleId);
		if (!c) return 0;
		const left = pool(c, this.mdps, courseKey);
		for (const p of left) {
			const x = this.lineAt(p.ref)!;
			Object.assign(x.l, { status: 'Deferred', reason: 'Below minimum batch size' });
			this.log(x.m, 'HR', ACTOR, `Deferred ${this.titleOf(x.m, x.l)}`, { lineId: x.l.id, comment: 'Below minimum batch size' });
		}
		for (const b of this.batches) if (b.cycleId === cycleId && b.courseKey === courseKey) b.waitlist = [];
		this.save();
		return left.length;
	}

	/** Links a batch's training (from the create page) */
	linkTraining(batchId: string, trainingId: string) {
		const b = this.batches.find((x) => x.id === batchId);
		if (!b || b.trainingId) return;
		b.trainingId = trainingId;
		this.save();
	}

	batchOfTraining = (trainingId: string) => this.batches.find((b) => b.trainingId === trainingId);

	/** After each save of a batch's training: participants' lines become Enrolled once it is published; placed people left out go back to the pool */
	syncBatch(trainingId: string, people: string[], published: boolean) {
		const b = this.batchOfTraining(trainingId);
		if (!b) return;
		const keep = new Set(people);
		for (const r of [...b.placed]) {
			const x = this.lineAt(r);
			// Lines past enrolment (Completed, No-show) follow attendance, not the participant list (ld-tna-delivery)
			if (!x || (x.l.status !== 'Scheduled' && x.l.status !== 'Enrolled')) continue;
			if (!keep.has(x.m.employeeId)) {
				b.placed = b.placed.filter((y) => y !== r);
				x.l.status = 'HR Approved';
				this.log(x.m, 'HR', ACTOR, `Left out of the ${b.title} training`);
			} else if (published && x.l.status === 'Scheduled') {
				x.l.status = 'Enrolled';
				this.log(x.m, 'HR', ACTOR, `Enrolled in ${b.title}`);
			}
		}
		this.save();
	}

	// --- Delivery (ld-tna-delivery) -------------------------------------------------------------

	/** Lines in batch trainings become Completed or No-show (or Enrolled again) from their person's progress; saves only on a change */
	refreshDelivery(today = todayIso(), trainingOf = (id: string) => trainingStore.byId(id), progressOf = (tid: string, eid: string) => progressStore.records[progressKey(tid, eid)]) {
		if (!this.batches.some((b) => b.trainingId)) return;
		// Progress must be loaded, or everyone in an ended training would read as a no-show
		this.deps();
		let changed = false;
		for (const b of this.batches) {
			if (!b.trainingId) continue;
			const t = trainingOf(b.trainingId);
			for (const ref of b.placed) {
				const x = this.lineAt(ref);
				const o = x && outcomeOf(x.l, t, progressOf(b.trainingId, x.m.employeeId), today);
				if (!x || !o) continue;
				x.l.status = o.status;
				x.l.completedAt = 'completedAt' in o ? o.completedAt : undefined;
				// Logged without a line id, so Export-2's Approved By stays the approver
				this.log(x.m, 'HR', ACTOR, o.status === 'Completed' ? `Completed ${b.title}` : o.status === 'No-show' ? `No-show at ${b.title}` : `Enrolled in ${b.title} again`);
				changed = true;
			}
		}
		if (changed) this.save();
	}

	/** HR puts a No-show line back in the pool, once */
	rebatch(mdpId: string, lineId: string): string | void {
		const m = this.mdps.find((x) => x.id === mdpId);
		const l = m?.lines.find((x) => x.id === lineId);
		if (!m || !l || l.status !== 'No-show') return 'Only a no-show can be re-batched';
		if (l.rebatched) return 'Already re-batched once';
		const ref = `${m.id}/${l.id}`;
		for (const b of this.batches) if (b.placed.includes(ref)) b.placed = b.placed.filter((r) => r !== ref);
		Object.assign(l, { status: 'HR Approved', rebatched: true });
		this.log(m, 'HR', ACTOR, `Re-batched ${this.titleOf(m, l)}`);
		this.save();
	}

	/** The supervisor on the MDP (or HR) reviews a Completed line, once, from 30 days after completion */
	reviewLine(mdpId: string, lineId: string, by: string, r: Pick<LineReview, 'applied' | 'rating' | 'comment'>, today = todayIso()): string | void {
		const m = this.mdps.find((x) => x.id === mdpId);
		const l = m?.lines.find((x) => x.id === lineId);
		if (!m || !l || l.status !== 'Completed') return 'Only a completed training can be reviewed';
		if (by !== 'HR' && m.snapshot?.supervisorId !== by) return 'You can’t review this training';
		if (l.review) return 'Already reviewed';
		if (reviewDueOn(l) > today) return `It can be reviewed from ${formatDate(reviewDueOn(l))}`;
		if (!Number.isInteger(r.rating) || r.rating < 1 || r.rating > 5) return 'Give a rating from 1 to 5';
		l.review = { applied: r.applied, rating: r.rating, comment: r.comment.trim(), by: by === 'HR' ? ACTOR : by, at: nowIso() };
		this.log(m, by === 'HR' ? 'HR' : 'Supervisor', by === 'HR' ? ACTOR : by, `Reviewed ${this.titleOf(m, l)}: applied ${r.applied}, ${r.rating} of 5`, { comment: r.comment });
		this.save();
	}

	reviewsDueFor = (personId: string, today = todayIso()) => reviewsDue(this.mdps, personId, today);
	remindersFor = (personId: string, today = todayIso()) => deliveryReminders(personId, this.mdps, this.batches, (id) => trainingStore.byId(id), (m, l) => this.titleOf(m, l), today);

	/** HR assigns a course directly (doc §6): an HR line, HR Approved, on each person's MDP; a new Approved MDP for people without one. Returns how many got it */
	directAssign(cycleId: string, offeringId: string, employeeIds: string[]): number {
		const c = this.byId(cycleId);
		const o = c?.offerings.find((x) => x.id === offeringId);
		if (!c || !o || c.status !== 'closed') return 0;
		this.deps();
		let n = 0;
		for (const id of employeeIds) {
			const e = employeeById(id);
			if (!e) continue;
			let m = this.mdpOf(cycleId, id);
			if (m?.lines.some((l) => l.status !== 'Rejected' && courseKeyOf(c, l) === o.courseId)) continue;
			const who = whoOf(id, groupStore.levelAssignment, groupStore.clusterAssignment);
			const sup = { id: validSupervisor(e, EMPLOYEES) ? e.supervisorId! : '', manual: false };
			const at = nowIso();
			if (!m) {
				const blank = { email: '', mobile: '', qualification: '' };
				this.mdps.push({ id: uid('mdp'), cycleId, employeeId: id, status: 'approved', lines: [], contact: blank, assignedByHr: true, snapshot: snapshotFor(e, who, this.names(who), blank, sup), submittedAt: at, approvedAt: at, updatedAt: at, log: [] });
				m = this.mdps.at(-1)!;
			} else if (!m.snapshot) {
				// A draft never submitted before close never counts: its own lines are set aside, and it holds HR's assignment
				m.lines = m.lines.map((l) => ({ ...l, status: 'Rejected' as const, reason: 'Not submitted before close' }));
				Object.assign(m, { status: 'approved', assignedByHr: true, snapshot: snapshotFor(e, who, this.names(who), m.contact, sup), submittedAt: at, approvedAt: at });
			}
			const lineId = uid('l');
			m.lines.push({ id: lineId, category: o.category, offeringId: o.id, source: 'HR', status: 'HR Approved' });
			this.log(m, 'HR', ACTOR, `Assigned ${o.title} by HR`, { lineId });
			n++;
		}
		this.save();
		return n;
	}

	// --- HR ------------------------------------------------------------------------------------

	private hrMdp(mdpId: string, status: Mdp['status']) {
		const m = this.mdps.find((x) => x.id === mdpId && x.status === status);
		return m ? { m, role: 'HR' as const, by: ACTOR } : null;
	}

	/** HR Approve or Defer a Supervisor Approved line; deferring needs a reason */
	hrDecideLine(mdpId: string, lineId: string, d: 'approve' | 'defer', reason = ''): string | void {
		const x = this.hrMdp(mdpId, 'pending-hr');
		const l = x?.m.lines.find((y) => y.id === lineId);
		if (!x || !l || (l.status !== 'Supervisor Approved' && l.status !== 'HR Approved' && l.status !== 'Deferred')) return 'This training can’t be decided';
		if (d === 'defer' && !reason.trim()) return 'Give a reason';
		Object.assign(l, d === 'approve' ? { status: 'HR Approved', reason: undefined } : { status: 'Deferred', reason: reason.trim() });
		this.log(x.m, 'HR', x.by, `${d === 'approve' ? 'HR approved' : 'Deferred'} ${this.titleOf(x.m, l)}`, { lineId, comment: reason });
		this.save();
	}

	/** An Additional line becomes a catalogue line of the cycle open to the employee, HR Approved; the log keeps its title */
	mapAdditional(mdpId: string, lineId: string, offeringId: string, today = todayIso()): string | void {
		const x = this.hrMdp(mdpId, 'pending-hr');
		const l = x?.m.lines.find((y) => y.id === lineId && y.category === 'Additional');
		const c = x && this.byId(x.m.cycleId);
		const o = c?.offerings.find((y) => y.id === offeringId);
		if (!x || !l || !c || !o) return 'This training can’t be mapped';
		const ctx = this.contextFor(c, x.m.employeeId, today);
		const who = x.m.snapshot ? { level: x.m.snapshot.levelId || null, cluster: x.m.snapshot.clusterId } : ctx?.who;
		if (!who || !eligible(o, who)) return 'That course isn’t open to this employee';
		const was = l.title;
		Object.assign(l, { category: o.category, offeringId: o.id, title: undefined, type: undefined, status: 'HR Approved', reason: undefined });
		this.log(x.m, 'HR', x.by, `Mapped "${was}" to ${o.title}`, { lineId });
		this.save();
	}

	keepAsNewCourse(mdpId: string, lineId: string): string | void {
		const x = this.hrMdp(mdpId, 'pending-hr');
		const l = x?.m.lines.find((y) => y.id === lineId && y.category === 'Additional');
		if (!x || !l) return 'This training can’t be kept';
		Object.assign(l, { status: 'HR Approved', newCourse: true, reason: undefined });
		this.log(x.m, 'HR', x.by, `Kept "${l.title}" as a new course`, { lineId });
		this.save();
	}

	declineAdditional(mdpId: string, lineId: string, reason: string): string | void {
		const x = this.hrMdp(mdpId, 'pending-hr');
		const l = x?.m.lines.find((y) => y.id === lineId && y.category === 'Additional');
		if (!x || !l) return 'This training can’t be declined';
		if (!reason.trim()) return 'Give a reason';
		Object.assign(l, { status: 'Rejected', reason: reason.trim() });
		this.log(x.m, 'HR', x.by, `Declined "${l.title}"`, { lineId, comment: reason });
		this.save();
	}

	/** Approves and locks the MDP once every line not Rejected is HR Approved or Deferred */
	hrApprove(mdpId: string): string | void {
		const x = this.hrMdp(mdpId, 'pending-hr');
		if (!x) return 'This MDP isn’t waiting for HR';
		if (!canHrApprove(x.m)) return 'Approve or defer every training first';
		x.m.status = 'approved';
		x.m.approvedAt = nowIso();
		this.log(x.m, 'HR', x.by, 'Approved and locked');
		// Its catalogue courses go with it: the employee is enrolled in each
		for (const c of x.m.courses ?? []) if (c.trainingId) trainingStore.addPeople(c.trainingId, [x.m.employeeId]);
		progressStore.ensure();
		this.save();
	}

	hrReturn(mdpId: string, comment: string, today = todayIso()): string | void {
		return this.returnMdp(mdpId, 'HR', comment, today);
	}

	/** An Approved MDP back to Returned, with a reason */
	unlock(mdpId: string, reason: string): string | void {
		const x = this.hrMdp(mdpId, 'approved');
		if (!x) return 'Only an approved MDP can be unlocked';
		if (this.byId(x.m.cycleId)?.status === 'closed') return 'The cycle is closed';
		if (!reason.trim()) return 'Give a reason';
		x.m.status = 'returned';
		x.m.returnComment = reason.trim();
		x.m.approvedAt = undefined;
		this.log(x.m, 'HR', x.by, 'Unlocked', { comment: reason });
		this.save();
	}

	/** Edit or Withdraw: a Pending Supervisor MDP goes back to Draft while the cycle is open (doc §5) */
	/** Edit or Withdraw takes a Pending Supervisor MDP back to Draft, logged as which it was */
	reopen(mdpId: string, today = todayIso(), kind: 'edit' | 'withdraw' = 'edit'): boolean {
		const m = this.mdps.find((x) => x.id === mdpId);
		if (!m || m.status !== 'pending-supervisor' || !isOpen(this.byId(m.cycleId), today)) return false;
		m.status = 'draft';
		// A new submit needs a new acknowledgment
		m.acknowledged = undefined;
		this.log(m, 'Employee', m.employeeId, kind === 'edit' ? 'Taken back to edit' : 'Withdrawn');
		m.updatedAt = nowIso();
		this.save();
		return true;
	}

	clearLines(mdpId: string, today = todayIso()): boolean {
		const x = this.editable(mdpId, today);
		if (!x) return false;
		x.m.lines = [];
		x.m.courses = [];
		x.m.updatedAt = nowIso();
		this.save();
		return true;
	}
}

export const cycleStore = new CycleStore();

/** Expense lines: a head, a basis, whole planned amounts of at least 0 */
function expenseError(lines: ExpenseLine[]): string | null {
	if (!lines.every((l) => l.head && (l.basis === 'fixed' || l.basis === 'person') && Number.isInteger(l.planned) && l.planned >= 0)) return 'Use whole numbers of at least 0 for each expense';
	return null;
}

/** Data stored before ld-tna-period-budget: the training period, category amounts as allocations */
export function normaliseCycle(c: Cycle): Cycle {
	const old = c.budget?.byCategory as Record<string, unknown> | undefined;
	const byCategory = old ? Object.fromEntries(Object.entries(old).map(([k, v]) => [k, typeof v === 'number' ? { amount: v } : v])) : undefined;
	return { ...c, training: trainingOf(c), ...(c.budget ? { budget: { ...c.budget, byCategory: byCategory ?? {} } } : {}) };
}
/** A batch stored with one cost per head: one per-person Course fee line */
export function normaliseBatch(b: Batch): Batch {
	if (Array.isArray(b.expenses)) return b;
	const { costPerHead, ...rest } = b as Batch & { costPerHead?: number };
	return { ...rest, expenses: [courseFeeLine(`exp-${b.id}`, costPerHead ?? 0)] };
}
