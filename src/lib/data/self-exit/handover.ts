// Handover and clearance-form content (FR-CLR-09, FR-RES-05). Field lists are declarative so the form,
// its validation and its review share one definition. Appendices 9.2 to 9.7 are not supplied (O-2):
// sections built on assumptions are flagged `assumed`.
import type { ListRow } from '$lib/components/ui/ListInput.svelte';
import { addWorkingDays } from '../offboardingDates';
import { SLA_WD } from './config';
import type { FileMeta, HandoverState, HandoverValue, Route } from './types';

export type FieldKind = 'text' | 'textarea' | 'list' | 'file';

export interface HandoverField {
	id: string;
	kind: FieldKind;
	label: string;
	required?: boolean;
	placeholder?: string;
	/** Second column for list fields (status, notes, role) */
	extraPlaceholder?: string;
	addLabel?: string;
	helper?: string;
}

export interface HandoverSection {
	id: string;
	title: string;
	note?: string;
	/** Built on assumed fields until HR supplies the appendix */
	assumed?: boolean;
	fields: HandoverField[];
}

const COMMON: HandoverSection = {
	id: 'common',
	title: 'What you hand over',
	fields: [
		{ id: 'tasks', kind: 'list', label: 'Tasks and responsibilities', required: true, placeholder: 'Task', extraPlaceholder: 'Status', addLabel: 'Add task' },
		{ id: 'documents', kind: 'list', label: 'Documents and files', placeholder: 'Document', extraPlaceholder: 'Location', addLabel: 'Add document' },
		{ id: 'credentials', kind: 'list', label: 'Credentials and access to transfer', placeholder: 'System or account', addLabel: 'Add item', helper: 'List what is being transferred. Never type a password.' },
		{ id: 'successor', kind: 'text', label: 'Successor or handover person', required: true, placeholder: 'Full name' }
	]
};

const FACTORY: HandoverSection = {
	id: 'factory',
	title: 'Factory handover',
	fields: [
		{ id: 'shift', kind: 'text', label: 'Shift information', required: true, placeholder: 'e.g. Morning, Line 3' },
		{ id: 'equipment', kind: 'list', label: 'Equipment and tools to return', placeholder: 'Item', addLabel: 'Add item' },
		{ id: 'certificates', kind: 'list', label: 'Safety certificates and clearances', placeholder: 'Certificate', addLabel: 'Add certificate' }
	]
};

const CORPORATE: HandoverSection = {
	id: 'corporate',
	title: 'Office handover',
	fields: [
		{ id: 'projects', kind: 'list', label: 'Current projects', placeholder: 'Project name', extraPlaceholder: 'Status', addLabel: 'Add project' },
		{ id: 'handoverDetails', kind: 'textarea', label: 'Work handover details', required: true, placeholder: 'Who takes over what, and where the files live' },
		{ id: 'systemAccess', kind: 'list', label: 'System access to remove', placeholder: 'System or tool', addLabel: 'Add system' }
	]
};

const SALES: HandoverSection = {
	id: 'sales',
	title: 'Sales handover',
	assumed: true,
	note: 'These fields are assumed until HR supplies the Sales handover appendix.',
	fields: [
		{ id: 'accounts', kind: 'list', label: 'Distributors and outlets handed over', required: true, placeholder: 'Distributor or outlet', extraPlaceholder: 'Notes', addLabel: 'Add account' },
		{ id: 'openItems', kind: 'textarea', label: 'Open orders, collections and returns', placeholder: 'Anything still pending in your territory' }
	]
};

const MANAGEMENT: HandoverSection = {
	id: 'management',
	title: 'Management handover-takeover',
	note: 'Required for Management and TSM and above.',
	fields: [
		{ id: 'team', kind: 'list', label: 'Team members reporting to you', placeholder: 'Name', extraPlaceholder: 'Role', addLabel: 'Add member' },
		{ id: 'relationships', kind: 'list', label: 'Key client and vendor relationships', placeholder: 'Name', extraPlaceholder: 'Notes', addLabel: 'Add relationship' },
		{ id: 'budgetAuthority', kind: 'textarea', label: 'Budget and authority details', placeholder: 'Budgets you own, signing authority to transfer' },
		{ id: 'takeoverForm', kind: 'file', label: 'Signed handover-takeover form', required: true }
	]
};

const BY_ROUTE: Record<Route, HandoverSection> = { Factory: FACTORY, Corporate: CORPORATE, Sales: SALES };

export function handoverSections(route: Route, managementGrade: boolean): HandoverSection[] {
	return [COMMON, BY_ROUTE[route], ...(managementGrade ? [MANAGEMENT] : [])];
}

export const emptyHandover = (): HandoverState => ({ draft: {}, signedName: '', consent: false });

export function isFilled(v: HandoverValue | undefined): boolean {
	if (v == null) return false;
	if (typeof v === 'string') return v.trim() !== '';
	if (Array.isArray(v)) return v.some((row: ListRow) => row.text.trim() !== '');
	return !!(v as FileMeta).name;
}

/** Errors keyed by field id; sign-off errors use `signedName` and `consent` */
export function validateHandover(h: HandoverState, route: Route, managementGrade: boolean, fullName: string): Record<string, string> {
	const e: Record<string, string> = {};
	for (const section of handoverSections(route, managementGrade)) {
		for (const f of section.fields) {
			if (f.required && !isFilled(h.draft[f.id])) e[f.id] = f.kind === 'file' ? 'Attach the signed form.' : 'This is required.';
		}
	}
	if (h.signedName.trim().toLowerCase() !== fullName.toLowerCase()) e.signedName = 'Type your full name exactly as shown.';
	if (!h.consent) e.consent = 'Please confirm to submit.';
	return e;
}

export type HandoverWindowState = 'before' | 'open' | 'overdue' | 'done';

/** The handover and clearance form are due in the last three working days before the last working day */
export function handoverWindow(lastDay: string, today: string, submittedAt?: string) {
	const opensOn = addWorkingDays(lastDay, -SLA_WD.handoverWindow);
	const state: HandoverWindowState = submittedAt ? 'done' : today < opensOn ? 'before' : today <= lastDay ? 'open' : 'overdue';
	return { state, opensOn, dueOn: lastDay };
}

/** Where the signed clearance form goes (FR-CLR-01, FR-CLR-08) */
export const clearanceFormRecipient = (route: Route) => (route === 'Sales' ? 'RSM / ASM' : 'HR and Admin');
