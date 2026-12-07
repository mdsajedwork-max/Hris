// What RSM/ASM and Sales Admin can do to a Sales case, as wrappers over lifecycle actions.
import { rejectDistributorLetter, verifyDistributor } from '../self-exit/lifecycle/exitTasks';
import { recordSalesSignature, salesAdminForward, type SalesSigner } from '../self-exit/lifecycle/routing';
import { registry } from './registry.svelte';
import { ROLE_PERSON } from './roles';

export const verifyLetter = (caseId: string) => registry.act(caseId, (r, c) => verifyDistributor(r, ROLE_PERSON.rsm, c));

/** A reason is required; returns an error message or null */
export function rejectLetter(caseId: string, reason: string): string | null {
	if (!reason.trim()) return 'Give the reason for rejecting the letter.';
	registry.act(caseId, (r, c) => rejectDistributorLetter(r, ROLE_PERSON.rsm, reason, c));
	return null;
}

export const signSales = (caseId: string, which: SalesSigner, name: string) => registry.act(caseId, (r, c) => recordSalesSignature(r, which, name, c));

/** Sends the original to HR; returns the missing-signature error, if any */
export function sendToHr(caseId: string): string | null {
	let error: string | null = 'Case not found.';
	registry.act(caseId, (r, c) => (error = salesAdminForward(r, c)));
	return error;
}
