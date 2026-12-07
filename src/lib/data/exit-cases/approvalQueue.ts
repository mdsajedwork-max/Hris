// What waits on each approval lane: files whose current step belongs to the role and that the role has not signed yet.
import { stepFor } from '../self-exit/lifecycle/lanes';
import { planSla } from '../self-exit/sla';
import type { ExitRequest } from '../self-exit/types';
import { ROLE_LABEL, type Role } from './roles';
import { isActive, type ActionItem } from './selectors';

/** The billing and IAC steps have a 3 working day SLA; the others follow the Delegation of Authority and have no date */
const DATED = new Set(['billing', 'iac']);

export function approvalQueue(role: Role, cases: ExitRequest[]): ActionItem[] {
	const out: ActionItem[] = [];
	for (const r of cases.filter(isActive)) {
		const step = stepFor(r, role);
		if (!step) continue;
		out.push({
			id: `${r.ownerId}:${step.id}:${role}`,
			caseId: r.ownerId,
			kind: 'approve',
			title: `${step.label}: ${r.profile.fullName}`,
			text: `Waiting for ${ROLE_LABEL[role]}.`,
			due: DATED.has(step.id) ? planSla(r).find((i) => i.id === 'iac')?.due : undefined,
			note: DATED.has(step.id) ? undefined : 'Per Delegation of Authority'
		});
	}
	return out;
}
