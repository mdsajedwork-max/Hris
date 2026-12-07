// Approval lanes: who may sign each step, and sign / return / reject (FRD steps 9 and 10, FR-APR-02).
// Lanes come from the Delegation of Authority settings: order, signing roles, alternates for absent roles,
// and an optional minimum net payable per step.
import { ABSENT, ALTERNATES, APPROVAL_CHAIN, APPROVAL_LANES } from '../config';
import { ROLE_LABEL, ROLE_PERSON, type Role } from '../../exit-cases/roles';
import type { ApprovalStep, ExitRequest } from '../types';
import { moveToStage, type Ctx } from './core';

export const laneOf = (stepId: string) => APPROVAL_LANES.find((l) => l.stepId === stepId);
export const laneRoles = (stepId: string): Role[] => laneOf(stepId)?.roles ?? [];
export const currentApproval = (r: Pick<ExitRequest, 'approvals'>) => r.approvals.find((a) => a.state === 'current');

/** The lane roles `role` can sign for on a step: its own, and any absent role it is the alternate of */
export function coverage(stepId: string, role: Role): Role[] {
	return laneRoles(stepId).filter((lr) => lr === role || (ABSENT.includes(lr) && ALTERNATES[lr] === role));
}

/** The lane role a signature stands for (an alternate signs for the absent role) */
const covered = (s: { role: string; forRole?: string }) => s.forRole ?? s.role;

/** The current step when `role` may act on it and has not covered a lane role there yet */
export function stepFor(r: Pick<ExitRequest, 'approvals'>, role: Role): ApprovalStep | undefined {
	const cur = currentApproval(r);
	if (!cur) return undefined;
	const open = coverage(cur.id, role).filter((lr) => !cur.signatures?.some((s) => covered(s) === lr));
	return open.length ? cur : undefined;
}

/** The next step that is required, after `from` */
function nextRequired(r: ExitRequest, from: ApprovalStep) {
	return r.approvals.slice(r.approvals.indexOf(from) + 1).find((a) => a.state !== 'skipped');
}

/** Signs the current step as `role`. Returns an error message, or null on success. */
export function signStep(r: ExitRequest, stepId: string, role: Role, by: string, ctx: Ctx): string | null {
	const cur = currentApproval(r);
	if (!cur || cur.id !== stepId) return 'This step is not waiting for a signature.';
	const open = coverage(stepId, role).filter((lr) => !cur.signatures?.some((s) => covered(s) === lr));
	if (!coverage(stepId, role).length) return 'This step belongs to another role.';
	if (!open.length) return 'You have already signed this step.';

	const forRole = open[0];
	cur.signatures = [...(cur.signatures ?? []), { role, by, at: ctx.now, forRole: forRole === role ? undefined : forRole }];
	ctx.emit('settlement', `${by} (${ROLE_LABEL[role]}${forRole === role ? '' : `, alternate for ${ROLE_LABEL[forRole]}`}) signed: ${cur.label}`, by);

	const lane = laneOf(stepId)!;
	const complete = lane.needs === 'any' || lane.roles.every((lr) => cur.signatures!.some((s) => covered(s) === lr));
	if (!complete) return null;

	cur.state = 'done';
	cur.doneAt = ctx.now;
	const next = nextRequired(r, cur);
	if (next) next.state = 'current';
	if (next?.id === 'payment') moveToStage(r, 'payment', ctx);
	return null;
}

function hold(r: ExitRequest, stepId: string, role: Role, by: string, reason: string, rejected: boolean, ctx: Ctx): string | null {
	const cur = currentApproval(r);
	if (!cur || cur.id !== stepId) return 'This step is not waiting for a decision.';
	if (!coverage(stepId, role).length) return 'This step belongs to another role.';
	if (!reason.trim()) return rejected ? 'A reason is required.' : 'A comment is required.';
	cur.state = 'held';
	cur.holdReason = reason.trim();
	cur.heldBy = by;
	cur.rejected = rejected || undefined;
	ctx.emit('settlement', `${by} (${ROLE_LABEL[role]}) ${rejected ? 'rejected' : 'returned'} your file${rejected ? '' : ' to HR'}: ${reason.trim()}`, by);
	return null;
}

/** Return the file to HR with a comment (FR-APR-02) */
export const returnStep = (r: ExitRequest, stepId: string, role: Role, by: string, reason: string, ctx: Ctx) => hold(r, stepId, role, by, reason, false, ctx);

/** Reject the file; HR must publish a new Top Sheet version before the chain restarts */
export const rejectFile = (r: ExitRequest, stepId: string, role: Role, by: string, reason: string, ctx: Ctx) => hold(r, stepId, role, by, reason, true, ctx);

// --- Building and reconciling the chain -------------------------------------------------------

const stepDef = (stepId: string) => APPROVAL_CHAIN.find((a) => a.id === stepId)!;
const toStep = (stepId: string): ApprovalStep => ({ id: stepId, label: stepDef(stepId).label, owner: stepDef(stepId).owner, state: 'waiting' });

/** A lane is skipped when the file's net payable is below its minimum (default: always required) */
const notRequired = (stepId: string, net: number) => {
	const min = laneOf(stepId)?.minNet;
	return min !== undefined && stepId !== 'payment' && net < min;
};

/** HR's own step is done on publish; the lanes follow in configured order, with the first required one current */
export function buildChain(net: number, now: string): ApprovalStep[] {
	const steps: ApprovalStep[] = [{ ...toStep('hr'), state: 'done', doneAt: now }, ...APPROVAL_LANES.map((l) => toStep(l.stepId))];
	for (const s of steps.slice(1)) if (notRequired(s.id, net)) s.state = 'skipped';
	const first = steps.slice(1).find((s) => s.state !== 'skipped');
	if (first) first.state = 'current';
	return steps;
}

const netOf = (r: ExitRequest) => r.topSheets.at(-1)?.estimate.net ?? 0;

/**
 * After the Delegation of Authority changes: steps already signed, done or held stay as they are; the rest follow
 * the new order and thresholds. Files that reached payment are left alone.
 */
export function reconcileChain(r: ExitRequest) {
	if (!r.approvals.length || r.stage >= 6 || r.closed) return;
	const net = netOf(r);
	const kept = r.approvals.filter((a) => a.id === 'hr' || a.state === 'done' || a.state === 'held' || !!a.signatures?.length);
	const rest = APPROVAL_LANES.filter((l) => !kept.some((k) => k.id === l.stepId)).map((l) => toStep(l.stepId));
	for (const s of rest) if (notRequired(s.id, net)) s.state = 'skipped';
	if (!kept.some((k) => k.state === 'current' || k.state === 'held')) {
		const first = rest.find((s) => s.state !== 'skipped');
		if (first) first.state = 'current';
	}
	r.approvals = [...kept, ...rest];
}

/** After a rejection and a new Top Sheet version the chain restarts at the first lane (HR's own step stays done) */
export function restartChain(r: ExitRequest) {
	const hr = r.approvals.find((a) => a.id === 'hr');
	r.approvals = buildChain(netOf(r), hr?.doneAt ?? '');
}

/** Simulator helper: every lane role of the current step signs, as the real signers would */
export function signAsLane(r: ExitRequest, ctx: Ctx) {
	const cur = currentApproval(r);
	if (!cur || cur.id === 'payment') return;
	for (const role of laneRoles(cur.id)) {
		if (currentApproval(r)?.id !== cur.id) break;
		signStep(r, cur.id, role, ROLE_PERSON[role], ctx);
	}
}
