// HR's edits to a Top Sheet: overridden heads and manual lines (FR-SET-03, FR-SET-07). Pure functions
// over the estimate, so the editor and the published version use the same arithmetic.
import type { FileMeta } from '$lib/components/ui/FileInput.svelte';
import type { Estimate, EstimateLine } from './types';

export interface ManualLine {
	id: string;
	kind: 'earning' | 'deduction';
	label: string;
	amount: number;
	reason: string;
	attachment?: FileMeta | null;
}

export interface TopSheetDraft {
	/** New amount per head id, replacing the system figure */
	overrides: Record<string, number>;
	manual: ManualLine[];
}

export const emptyDraft = (): TopSheetDraft => ({ overrides: {}, manual: [] });

/** A manual line needs a label, a positive amount, a reason and an attachment */
export function validateManualLine(l: Partial<ManualLine>): { label?: string; amount?: string; reason?: string; attachment?: string } {
	const e: { label?: string; amount?: string; reason?: string; attachment?: string } = {};
	if (!l.label?.trim()) e.label = 'Name the line.';
	if (!(Number(l.amount) > 0)) e.amount = 'Enter an amount.';
	if (!l.reason?.trim()) e.reason = 'A reason is required.';
	if (!l.attachment) e.attachment = 'Attach the supporting document.';
	return e;
}

const total = (lines: EstimateLine[]) => lines.reduce((s, l) => s + (l.notApplicable ? 0 : l.amount), 0);

/** The estimate with HR's overrides and manual lines applied; totals and net recomputed (CR-06) */
export function applyDraft(base: Estimate, draft: TopSheetDraft): Estimate {
	const adjust = (lines: EstimateLine[]) => lines.map((l) => (draft.overrides[l.id] !== undefined && !l.notApplicable ? { ...l, amount: draft.overrides[l.id], hint: 'Adjusted by HR' } : l));
	const manual = (kind: ManualLine['kind']): EstimateLine[] =>
		draft.manual.filter((m) => m.kind === kind).map((m) => ({ id: m.id, label: m.label, amount: m.amount, hint: m.reason, manual: true, attachment: m.attachment?.name }));
	const payable = [...adjust(base.payable), ...manual('earning')];
	const deductions = [...adjust(base.deductions), ...manual('deduction')];
	const totalPayable = total(payable);
	const totalDeductions = total(deductions);
	const net = Math.round(totalPayable - totalDeductions);
	return { ...base, payable, deductions, totalPayable, totalDeductions, net, recoverable: net < 0 };
}
