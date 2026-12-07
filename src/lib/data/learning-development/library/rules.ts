// Pure Knowledge Library rules: who an item reaches, attachment kinds, upload checks, required fields, what needs attention.
import type { Employee } from '../employees';
import type { LibraryAttachment, LibraryAudience, LibraryCategory, LibraryItem } from './types';

export const isEveryone = (a: LibraryAudience) => !a.departments.length && !a.categories.length && !a.designations.length;

/** In the audience when matching any chosen department, employee category or designation; empty means everyone */
export const inAudience = (e: Pick<Employee, 'department' | 'category' | 'designation'>, a: LibraryAudience) =>
	isEveryone(a) || a.departments.includes(e.department) || a.categories.includes(e.category) || a.designations.includes(e.designation);

/** Employees the item reaches, each counted once */
export const reach = (a: LibraryAudience, employees: Employee[]) => employees.filter((e) => inAudience(e, a)).length;

export const audienceText = (a: LibraryAudience) => (isEveryone(a) ? 'Everyone' : [...a.departments, ...a.categories, ...a.designations].join(', '));

export const FILE_TYPES: Record<string, string> = {
	'application/pdf': 'PDF',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
	'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint'
};
const BY_EXT: Record<string, string> = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' };
export const FILE_ACCEPT = '.pdf,.docx,.pptx';
const MAX_FILE = 25 * 1024 * 1024;
const MAX_IMAGE = 5 * 1024 * 1024;

/** The file's type, from its MIME type or, when the browser gives none, its extension */
export const mimeOf = (f: Pick<File, 'name' | 'type'>) => (f.type in FILE_TYPES ? f.type : (BY_EXT[f.name.split('.').pop()?.toLowerCase() ?? ''] ?? f.type));

export function fileError(f: Pick<File, 'name' | 'type' | 'size'>): string {
	if (!(mimeOf(f) in FILE_TYPES)) return 'PDF, Word or PowerPoint only';
	if (f.size > MAX_FILE) return 'Files up to 25 MB';
	return '';
}

export function imageError(f: Pick<File, 'type' | 'size'>): string {
	if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) return 'PNG, JPG or WebP only';
	if (f.size > MAX_IMAGE) return 'Images up to 5 MB';
	return '';
}

export const attachmentLabel = (a: LibraryAttachment) => (!a ? 'None' : a.kind === 'link' ? 'Link' : (FILE_TYPES[a.mime] ?? 'File'));

export const isLink = (url: string) => /^https?:\/\/\S+\.\S+/.test(url.trim());

export type ItemDraft = Pick<LibraryItem, 'title' | 'shortDesc' | 'description' | 'categoryId' | 'audience'> & { linkUrl?: string; attachMode: 'file' | 'link' | 'none' };

export function itemErrors(d: ItemDraft, categories: LibraryCategory[], hasFile: boolean): Record<string, string> {
	const e: Record<string, string> = {};
	if (!d.title.trim()) e.title = 'Enter a title';
	if (!d.shortDesc.trim()) e.shortDesc = 'Enter a short description';
	else if (d.shortDesc.length > 200) e.shortDesc = 'At most 200 characters';
	if (!categories.some((c) => c.id === d.categoryId)) e.categoryId = 'Choose a category';
	if (d.attachMode === 'link' && !isLink(d.linkUrl ?? '')) e.attachment = 'Enter a link starting with http:// or https://';
	if (d.attachMode === 'file' && !hasFile) e.attachment = 'Choose a file';
	return e;
}

export interface LibraryAlert {
	id: string;
	itemId: string;
	kind: 'draft' | 'everyone' | 'noattachment';
	title: string;
	text: string;
}

/** Drafts not out yet, published items open to everyone, and items with nothing to read */
export function libraryAttention(items: LibraryItem[]): LibraryAlert[] {
	const out: LibraryAlert[] = [];
	for (const i of items) {
		if (i.status === 'draft') out.push({ id: `d-${i.id}`, itemId: i.id, kind: 'draft', title: `Draft · ${i.title}`, text: 'Not visible to employees until published.' });
		if (i.status === 'published' && isEveryone(i.audience)) out.push({ id: `e-${i.id}`, itemId: i.id, kind: 'everyone', title: `Visible to everyone · ${i.title}`, text: 'No audience chosen, so every employee sees it.' });
		if (!i.attachment) out.push({ id: `n-${i.id}`, itemId: i.id, kind: 'noattachment', title: `No attachment · ${i.title}`, text: 'Add a file or a link for people to read.' });
	}
	return out;
}
