// What the approval lanes can do to a file: approve, return, reject (see lifecycle/lanes.ts). Each returns an error or null.
import { addRoleComment } from '../self-exit/lifecycle/conversation';
import type { Ctx } from '../self-exit/lifecycle/core';
import { currentApproval, rejectFile, returnStep, signStep } from '../self-exit/lifecycle/lanes';
import type { ExitRequest } from '../self-exit/types';
import { registry } from './registry.svelte';
import { ROLE_PERSON, type Role } from './roles';

/** Return and reject need a comment or reason (FR-APR-02) */
export function validateDecision(action: 'approve' | 'return' | 'reject', text: string): string | null {
	if (action === 'return' && !text.trim()) return 'Add a comment for HR.';
	if (action === 'reject' && !text.trim()) return 'Give the reason for rejecting.';
	return null;
}

type Step = (r: ExitRequest, stepId: string, ctx: Ctx) => string | null;

/** Runs a lane action on the case's current step and hands back its error, if any */
function run(caseId: string, step: Step): string | null {
	let error: string | null = 'Case not found.';
	registry.act(caseId, (r, c) => {
		const cur = currentApproval(r);
		error = cur ? step(r, cur.id, c) : 'No step is waiting.';
	});
	return error;
}

export const approve = (caseId: string, role: Role) => run(caseId, (r, id, c) => signStep(r, id, role, ROLE_PERSON[role], c));

export const returnToHr = (caseId: string, role: Role, comment: string) =>
	validateDecision('return', comment) ?? run(caseId, (r, id, c) => returnStep(r, id, role, ROLE_PERSON[role], comment, c));

export const reject = (caseId: string, role: Role, reason: string) =>
	validateDecision('reject', reason) ?? run(caseId, (r, id, c) => rejectFile(r, id, role, ROLE_PERSON[role], reason, c));

/** GCPO writes to a case from the overdue panel */
export const gcpoComment = (caseId: string, text: string) => registry.act(caseId, (r, c) => addRoleComment(r, ROLE_PERSON.gcpo, text, c));
