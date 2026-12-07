// Wording of the documents the workflow produces, with {placeholders} filled from the case. Defaults here;
// the System Admin's saved wording replaces them in place (see settings.svelte.ts).

export type TemplateId = 'acceptance' | 'clearance' | 'release' | 'experience';

export const TEMPLATE_META: { id: TemplateId; label: string; file: string }[] = [
	{ id: 'acceptance', label: 'Acceptance letter', file: 'acceptance-letter.txt' },
	{ id: 'clearance', label: 'Clearance certificate', file: 'clearance-certificate.txt' },
	{ id: 'release', label: 'Release letter', file: 'release-letter.txt' },
	{ id: 'experience', label: 'Experience certificate', file: 'experience-certificate.txt' }
];

/** Placeholders a template may use, with what each stands for */
export const PLACEHOLDERS: Record<string, string> = {
	name: 'Employee name',
	code: 'Employee code',
	designation: 'Designation',
	department: 'Department',
	lwd: 'Last working day',
	reference: 'Case reference',
	date: 'Date of the document',
	clearances: 'List of department clearances'
};

export const TEMPLATES: Record<TemplateId, string> = {
	acceptance: `{name} ({code})
{designation}, {department}
Reference {reference}

ACCEPTANCE OF RESIGNATION

Your resignation is accepted. Your last working day is {lwd}.
Please complete your handover and clearance form in your last three working days.`,
	clearance: `{name} ({code})
{designation}, {department}
Reference {reference}

CLEARANCE CERTIFICATE

All departmental clearances were released by {date}.
{clearances}`,
	release: `{name} ({code})
{designation}, {department}
Reference {reference}

RELEASE LETTER

{name} is released from service with effect from {lwd}.`,
	experience: `{name} ({code})
{designation}, {department}
Reference {reference}

EXPERIENCE CERTIFICATE

This certifies that {name} worked with us as {designation} in {department} until {lwd}.`
};

/** Placeholders used in a text that are not allowed */
export function unknownPlaceholders(text: string): string[] {
	return [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((p) => !(p in PLACEHOLDERS)))];
}

/** Fills the placeholders of any text. Unknown ones are left as written so a mistake is visible. */
export function renderText(text: string, vars: Record<string, string>): string {
	return text.replace(/\{(\w+)\}/g, (whole, key: string) => vars[key] ?? whole);
}

export const renderTemplate = (id: TemplateId, vars: Record<string, string>) => renderText(TEMPLATES[id], vars);

/** Made-up values for the editor's preview, never a real case */
export const SAMPLE_VARS: Record<string, string> = {
	name: 'Sample Employee',
	code: 'AFBL-00000',
	designation: 'Executive',
	department: 'Operations',
	lwd: '31-Dec-2026',
	reference: 'EXT-2026-0000',
	date: '05-Jan-2027',
	clearances: '- Admin: cleared\n- IT: cleared'
};
