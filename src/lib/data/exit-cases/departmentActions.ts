// What IT and Accounts can do to a case, as one-line wrappers over lifecycle actions.
import { addItem, removeItem, setClearanceResult, setItem, type ClearanceResult } from '../self-exit/lifecycle/exitTasks';
import { raiseRecovery, recordPaymentWith } from '../self-exit/lifecycle/settlement';
import { registry } from './registry.svelte';

export const releaseClearance = (caseId: string, clearanceId: string, result: ClearanceResult) =>
	registry.act(caseId, (r, c) => setClearanceResult(r, clearanceId, result, c));

export const recordPayment = (caseId: string, input: { reference: string; paidOn: string; amount: number }) =>
	registry.act(caseId, (r, c) => recordPaymentWith(r, input, c));

export const raiseRecoveryFor = (caseId: string) => registry.act(caseId, (r, c) => raiseRecovery(r, c));

// Checklist items on one employee's clearance (clearance-checklist-templates); `by` is the acting department
export const setChecklistItem = (caseId: string, clearanceId: string, itemId: string, patch: { done?: boolean; damageValue?: number }) =>
	registry.act(caseId, (r) => setItem(r, clearanceId, itemId, patch));
export const addChecklistItem = (caseId: string, clearanceId: string, label: string, by: string) =>
	registry.act(caseId, (r, c) => addItem(r, clearanceId, label, by, c));
export const removeChecklistItem = (caseId: string, clearanceId: string, itemId: string, by: string) =>
	registry.act(caseId, (r, c) => removeItem(r, clearanceId, itemId, by, c));
