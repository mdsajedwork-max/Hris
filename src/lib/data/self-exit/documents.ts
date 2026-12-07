// Closure documents (FR-ARC-02): plain text built from the System Admin's templates until a document service exists.
import { formatDate, todayIso } from '../offboardingDates';
import { renderTemplate, TEMPLATE_META, type TemplateId } from '../exit-settings/templates';
import type { ExitRequest } from './types';

export type DocumentKind = TemplateId;

const meta = (kind: TemplateId) => TEMPLATE_META.find((t) => t.id === kind)!;

/** The documents offered when a case closes; the acceptance letter and experience certificate are offered where HR issues them */
export const DOCUMENTS: { kind: DocumentKind; label: string; file: string }[] = (['clearance', 'release'] as const).map((k) => ({ kind: k, label: meta(k).label, file: meta(k).file }));
export const documentMeta = meta;

export function documentText(kind: DocumentKind, r: ExitRequest): string {
	const p = r.profile;
	return renderTemplate(kind, {
		name: p.fullName,
		code: p.employeeCode,
		designation: p.designation,
		department: p.department,
		lwd: formatDate(r.accepted?.lastDay ?? r.lastDay),
		reference: r.reference,
		date: formatDate(r.closedAt ?? todayIso()),
		clearances: r.clearances.map((c) => `- ${c.label}: ${c.status}`).join('\n')
	});
}

/** Saves text as a file through the browser; a no-op outside the browser */
export function downloadText(filename: string, text: string) {
	if (typeof document === 'undefined') return;
	const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
