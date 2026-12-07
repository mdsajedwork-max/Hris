// What waits on the departments: IT, Accounts, and the Sales roles. Open clearances, files ready to pay, and for
// Sales Admin the originals waiting for their two signatures.
import { isOpen, isReleased } from '../self-exit/clearance';
import { planSla } from '../self-exit/sla';
import type { ExitRequest } from '../self-exit/types';
import type { Role } from './roles';
import { isActive, type ActionItem } from './selectors';

/** Which clearances each department role releases (Legal owns two: its own and the director nomination withdrawal) */
export const DEPT_CLEARANCE: Partial<Record<Role, string[]>> = {
	it: ['it'],
	accounts: ['finance'],
	rsm: ['rsm_asm'],
	salesAdmin: ['sales_admin'],
	admin: ['admin'],
	store: ['store'],
	canteen: ['canteen'],
	aefps: ['aefps'],
	legal: ['legal', 'director']
};

export const isDeptRole = (role: Role) => role in DEPT_CLEARANCE;

/** A Sales original that the supervisor sent on and Sales Admin still holds (FRD step 2) */
export const awaitingSalesAdmin = (c: ExitRequest) => isActive(c) && c.route === 'Sales' && c.stage === 1 && !!c.routing;

/** Cases a department can see: accepted by HR and carrying its clearance (Sales Admin also sees originals it holds) */
export function deptCases(cases: ExitRequest[], role: Role): ExitRequest[] {
	const ids = DEPT_CLEARANCE[role] ?? [];
	return cases.filter((c) => (!!c.accepted && c.clearances.some((t) => ids.includes(t.id))) || (role === 'salesAdmin' && awaitingSalesAdmin(c)));
}

/** Payment step is current: GCPO has instructed and nothing has been paid yet */
export const readyToPay = (c: ExitRequest) => isActive(c) && !c.payment && c.approvals.find((a) => a.id === 'payment')?.state === 'current';

/** RSM/ASM receives the clearance form once the employee has signed and submitted it */
const RSM_READY = (c: ExitRequest) => !!c.handover.submittedAt;

const TEXT: Record<string, string> = {
	it: 'Confirm access is revoked and record any damage.',
	finance: 'State the dues and payables, then release.',
	rsm_asm: 'Verify the distributor letter, then release.',
	sales_admin: 'Verify and release the final Sales clearance.'
};
/** The checklist departments (clearance-checklist-templates) */
const CHECKLIST_TEXT = 'Work through the checklist, then release.';

export function departmentQueue(role: Role, cases: ExitRequest[]): ActionItem[] {
	const ids = DEPT_CLEARANCE[role];
	if (!ids) return [];
	const out: ActionItem[] = [];
	for (const r of deptCases(cases, role).filter(isActive)) {
		const name = r.profile.fullName;
		const plan = planSla(r);

		if (role === 'salesAdmin' && awaitingSalesAdmin(r)) {
			out.push({ id: `${r.ownerId}:sign`, caseId: r.ownerId, kind: 'sign', title: `Collect signatures for ${name}`, text: 'Record the Unit Director and Sales Head signatures, then send to HR.', due: plan.find((i) => i.id === 'routing')?.due });
			continue;
		}

		// RSM/ASM waits for the submitted form; Sales Admin waits for RSM/ASM
		if (role === 'rsm' && !RSM_READY(r)) continue;
		if (role === 'salesAdmin' && !r.clearances.some((t) => t.id === 'rsm_asm' && isReleased(t))) continue;
		for (const id of ids) {
			const task = r.clearances.find((t) => t.id === id);
			if (!task || !isOpen(task) || task.status === 'rejected') continue;
			out.push({ id: `${r.ownerId}:${id}`, caseId: r.ownerId, kind: 'clearance', title: `Release ${name}'s ${task.label} clearance`, text: TEXT[id] ?? CHECKLIST_TEXT, due: plan.find((i) => i.clearanceId === id)?.due });
		}
	}
	if (role === 'accounts') {
		for (const r of cases.filter(readyToPay)) {
			out.push({ id: `${r.ownerId}:pay`, caseId: r.ownerId, kind: 'payment', title: `Pay ${r.profile.fullName}`, text: 'GCPO has given the payment instruction.', due: planSla(r).find((i) => i.id === 'payment')?.due });
		}
	}
	return out;
}
