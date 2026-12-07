// Pure checks behind the HR panels. Shared with the dev simulator so both enforce the same rules.
import { gateOpen } from '../self-exit/clearance';
import type { ExitRequest } from '../self-exit/types';

export const CROSS_CHECK_ITEMS = [
	{ id: 'employment', label: 'Employment information matches the clearance form' },
	{ id: 'letters', label: 'Resignation, acceptance and order letters are on file' },
	{ id: 'handover', label: 'Handover is signed and acknowledged' },
	{ id: 'dues', label: 'Every department has stated its dues' }
];

export const CLOSING_ITEMS = [
	{ id: 'inactive', label: 'Employee marked inactive with the last working day' },
	{ id: 'letter', label: 'Release letter issued' },
	{ id: 'archive', label: 'Personal file archived' }
];

export interface AcceptInput {
	action: 'accept' | 'hold' | 'reject';
	lastDay: string;
	reason: string;
	today: string;
}

/** Hold and reject need a reason; accepting needs a last working day that is not in the past */
export function validateAccept(i: AcceptInput): { lastDay?: string; reason?: string } {
	const e: { lastDay?: string; reason?: string } = {};
	if (i.action !== 'accept' && !i.reason.trim()) e.reason = 'A reason is required.';
	if (i.action === 'accept') {
		if (!i.lastDay) e.lastDay = 'Set the approved last working day.';
		else if (i.lastDay < i.today) e.lastDay = 'The last working day cannot be in the past.';
	}
	return e;
}

export const crossCheckDone = (r: Pick<ExitRequest, 'crossCheck'>) => CROSS_CHECK_ITEMS.every((i) => r.crossCheck?.[i.id]);
export const closingDone = (r: Pick<ExitRequest, 'closing'>) => CLOSING_ITEMS.every((i) => r.closing?.[i.id]);

/** Why the Top Sheet cannot be published yet: gate, exit interview and cross-check (FR-EXI-02, FR-CLR-10/11) */
export function topSheetBlockers(r: ExitRequest): string[] {
	const out: string[] = [];
	if (!gateOpen(r)) out.push('Clearances are not all released');
	if (r.exitInterview.status !== 'done') out.push('Exit interview is not done');
	if (!crossCheckDone(r)) out.push('Document cross-check is not complete');
	return out;
}
