// Pure read helpers over the case list: who sees what, what is waiting on whom, what is due next.
import { isOpen } from '../self-exit/clearance';
import { planSla, stageTarget } from '../self-exit/sla';
import { ME } from '../self-exit/config';
import type { ExitRequest } from '../self-exit/types';
import { SUPERVISOR_NAME, type Role } from './roles';

/** FRD section 5: employee sees own case, supervisor own team, HR everything */
export function visibleCases(cases: ExitRequest[], role: Role, person: string = SUPERVISOR_NAME): ExitRequest[] {
	if (role === 'hr') return cases;
	if (role === 'supervisor') return cases.filter((c) => c.profile.manager === person && c.ownerId !== ME);
	return cases.filter((c) => c.ownerId === ME);
}

export const isActive = (r: ExitRequest) => !r.closed && !r.withdrawn;

/** The date the case's current stage is due, if the SOP sets one */
export function caseDue(r: ExitRequest): string | undefined {
	return isActive(r) ? stageTarget(r, planSla(r)).due : undefined;
}

export interface ActionItem {
	id: string;
	caseId: string;
	kind: 'forward' | 'handover' | 'clearance' | 'accept' | 'interview' | 'check' | 'topsheet' | 'returned' | 'withdrawal' | 'correction' | 'close' | 'payment' | 'sign' | 'approve';
	title: string;
	text: string;
	due?: string;
	/** Shown instead of a date where the SOP sets none, e.g. per Delegation of Authority */
	note?: string;
}

export const SUPERVISOR_CLEARANCES = ['supervisor', 'hod'];

/** Items waiting on a role. Feeds the sidebar badge, the amber panel and the card marks so counts agree. */
export function actionsFor(role: Role, cases: ExitRequest[], person?: string): ActionItem[] {
	if (role !== 'supervisor') return [];
	const out: ActionItem[] = [];
	for (const r of visibleCases(cases, 'supervisor', person).filter(isActive)) {
		const name = r.profile.fullName;
		const plan = planSla(r);
		if (r.stage === 1 && !r.routing) {
			out.push({
				id: `${r.ownerId}:forward`,
				caseId: r.ownerId,
				kind: 'forward',
				title: `Forward ${name}'s resignation`,
				text: r.route === 'Sales' ? 'Send to Sales Admin for the Unit Director and Sales Head signatures.' : 'Review the letter and send it to HR.',
				due: plan.find((i) => i.id === 'routing')?.due
			});
		}
		if (r.exitType !== 'Death' && r.handover.submittedAt && !r.handover.supervisorAck) {
			out.push({ id: `${r.ownerId}:handover`, caseId: r.ownerId, kind: 'handover', title: `Acknowledge ${name}'s handover`, text: 'Read the handover list and sign that you have received it.' });
		}
		for (const t of r.clearances.filter((c) => SUPERVISOR_CLEARANCES.includes(c.id) && isOpen(c) && c.status !== 'rejected')) {
			out.push({ id: `${r.ownerId}:${t.id}`, caseId: r.ownerId, kind: 'clearance', title: `Release ${name}'s ${t.label} clearance`, text: 'Clear, clear with dues, or reject with a reason.', due: plan.find((i) => i.clearanceId === t.id)?.due });
		}
	}
	return out;
}
