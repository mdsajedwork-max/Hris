// Clearance tasks, gate and presentation helpers (FR-CLR-01 to FR-CLR-11).
import { resolveChecklist } from './checklist';
import { CLEARANCE_CATALOG, type ClearanceDef } from './config';
import type { ChecklistItem, ClearanceStatus, ClearanceTask, EmployeeProfile, ExitRequest, MarkStatus, Route } from './types';

/** Catalog rows that apply to this employee: route-specific rows and the director withdrawal check */
export function applicableClearances(profile: EmployeeProfile, route: Route): ClearanceDef[] {
	return CLEARANCE_CATALOG.filter((d) => (!d.routes || d.routes.includes(route)) && (d.onlyIf !== 'nominatedDirector' || profile.nominatedDirector));
}

export function buildClearances(profile: EmployeeProfile, route: Route, receivedAt: string): ClearanceTask[] {
	return applicableClearances(profile, route).map((d) => ({
		id: d.id,
		label: d.label,
		owner: d.owner,
		status: 'progress' as ClearanceStatus,
		duesHead: d.duesHead,
		receivedAt,
		// The employee's department list if the admin set one, else the global list (clearance-checklist-by-department)
		items: resolveChecklist(d.checklist, d.checklistByDept, profile.department).map((label, i): ChecklistItem => ({ id: `${d.id}-${i}`, label, done: false }))
	}));
}

/** Why a clearance cannot be released as Cleared yet: checklist items still open (clearance-checklist-templates) */
export function releaseBlocker(t: Pick<ClearanceTask, 'items'> | undefined): string {
	const open = t?.items?.filter((i) => !i.done).length ?? 0;
	return open ? `${open} item${open === 1 ? ' is' : 's are'} still open` : '';
}

export const isReleased = (t: Pick<ClearanceTask, 'status'>) => t.status === 'cleared' || t.status === 'dues';
export const isOpen = (t: Pick<ClearanceTask, 'status'>) => !isReleased(t);

/** What still blocks settlement preparation (FR-CLR-11, FR-EXI-02) */
export function gateBlockers(r: Pick<ExitRequest, 'clearances' | 'exitInterview' | 'handover'>): string[] {
	const out = r.clearances.filter(isOpen).map((t) => `${t.label} clearance`);
	if (r.exitInterview.status !== 'done') out.push('Exit interview');
	if (!r.handover.submittedAt) out.push('Handover and clearance form');
	return out;
}

/** Settlement can start when nothing blocks it, or Head of HR approved an exception */
export const gateOpen = (r: Pick<ExitRequest, 'clearances' | 'exitInterview' | 'handover' | 'gateException'>) =>
	!!r.gateException || gateBlockers(r).length === 0;

/** A comment is mandatory unless cleared (FR-CLR-04); dues need an amount. Returns an error or null. */
export function validateClearance(result: { status: 'cleared' | 'dues' | 'rejected'; comment?: string; amount?: number }): { comment?: string; amount?: string } {
	const e: { comment?: string; amount?: string } = {};
	if (result.status !== 'cleared' && !result.comment?.trim()) e.comment = 'Add a comment.';
	if (result.status === 'dues' && !(Number(result.amount) > 0)) e.amount = 'Enter the dues amount.';
	return e;
}

export const CLEARANCE_TEXT: Record<ClearanceStatus, string> = {
	waiting: 'Waiting',
	progress: 'In progress',
	cleared: 'Cleared',
	dues: 'Cleared with dues',
	rejected: 'Rejected'
};

export const CLEARANCE_MARK: Record<ClearanceStatus, MarkStatus> = {
	waiting: 'pending',
	progress: 'estimate',
	cleared: 'confirmed',
	dues: 'dues',
	rejected: 'rejected'
};

export const clearanceOf = (r: Pick<ExitRequest, 'clearances'>, id: string) => r.clearances.find((t) => t.id === id);

export function releasedCount(r: Pick<ExitRequest, 'clearances'>) {
	return { done: r.clearances.filter(isReleased).length, total: r.clearances.length };
}
