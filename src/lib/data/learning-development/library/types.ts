// Knowledge Library (FDD-02 §4.7): reference material in library categories, targeted to the employees it is for.

export interface LibraryCategory {
	id: string;
	name: string;
	active: boolean;
}

/** Who an item is for: an employee matching any value is included; all empty means everyone */
export interface LibraryAudience {
	departments: string[];
	categories: string[];
	designations: string[];
}

/** An uploaded file lives in the browser's media store; only its key is here */
export type LibraryAttachment = { kind: 'file'; fileId: string; name: string; size: number; mime: string } | { kind: 'link'; url: string } | null;

export interface LibraryItem {
	id: string;
	title: string;
	shortDesc: string;
	description: string;
	imageId?: string;
	categoryId: string;
	audience: LibraryAudience;
	attachment: LibraryAttachment;
	status: 'draft' | 'published';
	updatedBy: string;
	updatedAt: string;
}

export const emptyAudience = (): LibraryAudience => ({ departments: [], categories: [], designations: [] });

export const LIBRARY_STATUS_LABEL = { draft: 'Draft', published: 'Published' } as const;
