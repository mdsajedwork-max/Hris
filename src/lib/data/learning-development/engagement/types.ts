// Engagement layer (FDD-02 §4.8; design D10): rewards for learning points, FAQ, circulars and quotes.
import type { LibraryAudience } from '../library/types';

export interface Gift {
	id: string;
	name: string;
	description: string;
	/** Image in the media store */
	imageId?: string;
	stock: number;
	points: number;
	active: boolean;
}

export type RedemptionStatus = 'pending' | 'approved' | 'rejected' | 'fulfilled';

export interface Redemption {
	id: string;
	employeeId: string;
	giftId: string;
	/** Points at the time of the request: held while pending, spent once approved */
	points: number;
	at: string;
	status: RedemptionStatus;
	decision?: { by: string; at: string; note?: string };
}

export interface Faq {
	id: string;
	question: string;
	answer: string;
	order: number;
	active: boolean;
}

export const CIRCULAR_CATEGORIES = ['Circular', 'Announcement', 'News'] as const;
export type CircularCategory = (typeof CIRCULAR_CATEGORIES)[number];

export interface Circular {
	id: string;
	title: string;
	body: string;
	category: CircularCategory;
	/** Same rule as library items: any match includes; all empty is everyone */
	audience: LibraryAudience;
	link?: string;
	at: string;
	active: boolean;
}

export interface Quote {
	id: string;
	text: string;
	author: string;
	active: boolean;
}

export const REDEMPTION_LABEL: Record<RedemptionStatus, string> = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', fulfilled: 'Handed over' };
