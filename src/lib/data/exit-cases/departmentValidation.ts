// Pure checks behind the IT and Accounts panels (FR-CLR-04, FR-CLR-07, FR-SET-09, FR-APR-05).
import type { FinanceLine, PaymentType } from '../self-exit/types';

type Status = 'cleared' | 'dues' | 'rejected';

/** IT: dues need a damage value. The access checks are IT's checklist now (clearance-checklist-templates). */
export function validateItRelease(i: { status: Status; damage: number }): { damage?: string } {
	return i.status === 'dues' && !(i.damage > 0) ? { damage: 'Enter the gadget damage value.' } : {};
}

export const dueTotal = (lines: FinanceLine[]) => lines.filter((l) => l.direction === 'due').reduce((s, l) => s + l.amount, 0);

/** Accounts: lines need a head, an amount and a comment; dues need at least one due line */
export function validateAccountsRelease(i: { status: Status; lines: FinanceLine[] }): { lines?: string } {
	if (i.lines.some((l) => !(l.amount > 0) || !l.comment.trim())) return { lines: 'Each line needs an amount and a comment.' };
	if (i.status === 'dues' && dueTotal(i.lines) <= 0) return { lines: 'Add at least one amount due from the employee.' };
	return {};
}

/** Accounts: a reference and amount are required, and an online payment needs complete bank details */
export function validatePayment(i: { reference: string; amount: number; type: PaymentType; bankOk: boolean }): { reference?: string; amount?: string; bank?: string } {
	const e: { reference?: string; amount?: string; bank?: string } = {};
	if (!i.reference.trim()) e.reference = i.type === 'Online' ? 'Enter the transaction ID.' : 'Enter the cheque number.';
	if (!(i.amount > 0)) e.amount = 'Enter the amount.';
	if (i.type === 'Online' && !i.bankOk) e.bank = 'Bank details are incomplete. Ask HR to complete them, or pay by cheque.';
	return e;
}

/** RSM/ASM: cleared (with or without dues) needs the distributor letter verified first */
export function validateRsmRelease(i: { status: Status; letterVerified: boolean }): { verify?: string } {
	return i.status !== 'rejected' && !i.letterVerified ? { verify: 'Verify the distributor letter before releasing.' } : {};
}

/** Sales Admin: releases only after RSM/ASM has released */
export function validateSalesAdminRelease(i: { rsmReleased: boolean }): { order?: string } {
	return i.rsmReleased ? {} : { order: 'RSM/ASM has not released their clearance yet.' };
}
