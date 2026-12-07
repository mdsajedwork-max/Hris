// Approval rules for MDPs (ld-tna-mdp-approvals; LMS_TNA_Workflow_Plan §3 S2–S3, §4.8, §5): who approves, the head of
// department, the SLA, and the line decisions as pure transforms. The store applies them and writes the log.
import { workingDaysBetween } from '../../offboardingDates';
import type { Employee } from '../employees';
import type { Cycle, Mdp, MdpLine, Offering } from './types';

/** The supervisor recorded on submit (from the master, or entered by hand) */
export const approverOf = (m: Pick<Mdp, 'snapshot'>) => m.snapshot?.supervisorId;

/** The head of department: the top of the employee's reporting line; none for someone at the top */
export function hodOf(employeeId: string, employees: Employee[]): string | undefined {
	const byId = new Map(employees.map((e) => [e.id, e]));
	let cur = byId.get(employeeId);
	const seen = new Set<string>();
	while (cur?.supervisorId && byId.has(cur.supervisorId) && !seen.has(cur.id)) {
		seen.add(cur.id);
		cur = byId.get(cur.supervisorId);
	}
	return cur && cur.id !== employeeId ? cur.id : undefined;
}

export const REMINDER_DAYS = 3;
export const ESCALATION_DAYS = 5;
export type SlaState = 'ok' | 'reminder' | 'escalated';
export type SlaDays = { reminder: number; escalation: number };
export const slaDays = (c?: Pick<Cycle, 'sla'>): SlaDays => c?.sla ?? { reminder: REMINDER_DAYS, escalation: ESCALATION_DAYS };

// Each cycle sets its own deadline (ld-tna-admin-notices); the cycle store tells this module how to look a cycle up.
// ponytail: one module-level lookup instead of passing the cycle through every caller; pass `days` explicitly if a second store ever needs other values.
let daysOf = (_cycleId: string): SlaDays => slaDays();
export const useSlaDays = (f: (cycleId: string) => SlaDays) => void (daysOf = f);

/** Working days a Pending Supervisor MDP has waited since it was submitted, against its cycle's reminder and escalation days */
export function slaOf(m: Pick<Mdp, 'status' | 'submittedAt' | 'cycleId'>, today: string, days: SlaDays = daysOf(m.cycleId)): { days: number; state: SlaState } | null {
	if (m.status !== 'pending-supervisor' || !m.submittedAt) return null;
	const n = workingDaysBetween(m.submittedAt.slice(0, 10), today);
	return { days: n, state: n >= days.escalation ? 'escalated' : n >= days.reminder ? 'reminder' : 'ok' };
}

/** Whole working days from 1 to 30, the reminder before the escalation */
export function slaError(s: SlaDays): string | null {
	const whole = (n: number) => Number.isInteger(n) && n >= 1 && n <= 30;
	if (!whole(s.reminder) || !whole(s.escalation)) return 'Use whole working days from 1 to 30';
	return s.reminder < s.escalation ? null : 'The reminder must come before the escalation';
}

const escalated = (m: Mdp, today: string) => slaOf(m, today)?.state === 'escalated';

/** The role a person acts in on a Pending Supervisor MDP: its supervisor, or the head once escalated (when they are someone else) */
export function actorRole(m: Mdp, personId: string, employees: Employee[], today: string): 'Supervisor' | 'HOD' | null {
	if (m.status !== 'pending-supervisor') return null;
	const approver = approverOf(m);
	if (approver === personId) return 'Supervisor';
	const hod = hodOf(m.employeeId, employees);
	return escalated(m, today) && hod === personId && hod !== approver ? 'HOD' : null;
}

/** MDPs waiting for a person: as supervisor, or as head on escalated ones */
export const waitingFor = (personId: string, mdps: Mdp[], employees: Employee[], today: string) => mdps.filter((m) => actorRole(m, personId, employees, today) !== null);

/**
 * HR's queue: Pending HR, escalated MDPs with no separate head (HR acts as supervisor on those), and, once a cycle is closed,
 * every MDP still waiting for its supervisor (doc §5: HR approves on behalf after close). `closed` holds closed cycle ids.
 */
export const hrQueue = (mdps: Mdp[], employees: Employee[], today: string, closed: Set<string> = new Set()) =>
	mdps.filter((m) => m.status === 'pending-hr' || (m.status === 'pending-supervisor' && closed.has(m.cycleId)) || (escalated(m, today) && (() => {
		const hod = hodOf(m.employeeId, employees);
		return !hod || hod === approverOf(m);
	})()));

/** HR acts as the supervisor: on an escalated MDP whose head is its supervisor (or who has none), or on any waiting MDP of a closed cycle */
export const hrActsAsSupervisor = (m: Mdp, employees: Employee[], today: string, closed: Set<string> = new Set()) => m.status === 'pending-supervisor' && hrQueue([m], employees, today, closed).length === 1;

export const teamOf = (personId: string, employees: Employee[]) => employees.filter((e) => e.supervisorId === personId);

/** Someone with reports, the supervisor on a submitted MDP, or a head with escalated MDPs */
export const isSupervisor = (personId: string, employees: Employee[], mdps: Mdp[], today: string) =>
	employees.some((e) => e.supervisorId === personId) || mdps.some((m) => m.status !== 'draft' && approverOf(m) === personId) || waitingFor(personId, mdps, employees, today).length > 0;

// --- Line decisions (pure: they return new lines, or a message) --------------------------------

const blank = (s?: string) => !s?.trim();

/** Approve or reject a Proposed line; a rejection needs a reason */
export function decide(lines: MdpLine[], lineId: string, d: 'approve' | 'reject', reason?: string): MdpLine[] | string {
	const l = lines.find((x) => x.id === lineId);
	if (!l || l.status !== 'Proposed') return 'This training is already decided';
	if (d === 'reject' && blank(reason)) return 'Give a reason';
	return lines.map((x) => (x.id === lineId ? (d === 'approve' ? { ...x, status: 'Supervisor Approved' as const, reason: undefined } : { ...x, status: 'Rejected' as const, reason: reason!.trim() }) : x));
}

/** Swap a Proposed line for another course: the old one is Rejected "Replaced by …", the new one is a Supervisor line, approved */
export function replace(lines: MdpLine[], lineId: string, o: Offering, newId: string): MdpLine[] | string {
	const l = lines.find((x) => x.id === lineId);
	if (!l || l.status !== 'Proposed' || l.category === 'Additional') return 'Only a proposed catalogue training can be replaced';
	if (o.category !== l.category) return 'Pick a course of the same category';
	return [...lines.map((x) => (x.id === lineId ? { ...x, status: 'Rejected' as const, reason: `Replaced by ${o.title}` } : x)), { id: newId, category: o.category, offeringId: o.id, source: 'Supervisor', status: 'Supervisor Approved' }];
}

/** A course the supervisor adds, within the category maximum (lines not Rejected count) */
export function addBySupervisor(lines: MdpLine[], o: Offering, cycle: Cycle, newId: string): MdpLine[] | string {
	const n = lines.filter((x) => x.category === o.category && x.status !== 'Rejected').length;
	if (n >= cycle.rules[o.category].max) return `${o.category} already has ${cycle.rules[o.category].max}`;
	return [...lines, { id: newId, category: o.category, offeringId: o.id, source: 'Supervisor', status: 'Supervisor Approved' }];
}

/** Undo a supervisor's decision: an employee's line goes back to Proposed; a supervisor line goes, restoring the line it replaced */
export function undo(lines: MdpLine[], lineId: string, titleOf: (l: MdpLine) => string): MdpLine[] {
	const l = lines.find((x) => x.id === lineId);
	if (!l) return lines;
	if (l.source === 'Self') return lines.map((x) => (x.id === lineId ? { ...x, status: 'Proposed' as const, reason: undefined } : x));
	const replaced = `Replaced by ${titleOf(l)}`;
	return lines.filter((x) => x.id !== lineId).map((x) => (x.reason === replaced ? { ...x, status: 'Proposed' as const, reason: undefined } : x));
}

/** Ready for HR: no line left Proposed */
export const canSend = (m: Pick<Mdp, 'lines'>) => m.lines.length > 0 && !m.lines.some((l) => l.status === 'Proposed');

/** Ready to approve: every line not Rejected is HR Approved or Deferred */
export const canHrApprove = (m: Pick<Mdp, 'lines'>) => m.lines.some((l) => l.status !== 'Rejected') && m.lines.every((l) => l.status === 'Rejected' || l.status === 'HR Approved' || l.status === 'Deferred');

/** Resubmitting after a Return: the employee's lines go back to Proposed, except ones the supervisor replaced; the supervisor's stay as they are */
export const resubmitReset = (lines: MdpLine[]): MdpLine[] =>
	lines.map((l) => (l.source === 'Supervisor' || l.reason?.startsWith('Replaced by ') ? l : { ...l, status: 'Proposed' as const, reason: undefined }));
