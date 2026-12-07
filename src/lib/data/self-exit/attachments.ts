// Attachment rules shared by the resignation letter and the distributor clearance letter.
import { LETTER_LIMITS } from './config';
import type { FileMeta } from './types';

/** Returns an error message when the file breaks the type or size limits, otherwise null */
export function attachmentError(file: Pick<FileMeta, 'size' | 'type'>): string | null {
	if (!LETTER_LIMITS.types.includes(file.type)) return 'Attach a PDF, PNG or JPG file.';
	if (file.size > LETTER_LIMITS.maxBytes) return 'The file is larger than 5 MB.';
	return null;
}
