// Sample library: four categories and six items with links (uploaded files need a real upload)
import { daysFromToday } from '../../offboardingDates';
import type { LibraryCategory, LibraryItem } from './types';
import { emptyAudience } from './types';

export function seedLibraryCategories(): LibraryCategory[] {
	return [
		{ id: 'lc-policies', name: 'Policies', active: true },
		{ id: 'lc-howto', name: 'How-to guides', active: true },
		{ id: 'lc-safety', name: 'Safety', active: true },
		{ id: 'lc-leadership', name: 'Leadership', active: true }
	];
}

export function seedLibraryItems(): LibraryItem[] {
	const by = 'L&D Admin';
	const at = (d: number) => `${daysFromToday(d)}T10:00:00`;
	return [
		{
			id: 'li-1',
			title: 'Anti-harassment policy (full text)',
			shortDesc: 'The complete policy every employee acknowledges, with worked examples.',
			description: 'Read this alongside the compliance course. It covers what is not acceptable, how to report and how complaints are handled.',
			categoryId: 'lc-policies',
			audience: emptyAudience(),
			attachment: { kind: 'link', url: 'https://example.com/anti-harassment-policy.pdf' },
			status: 'published',
			updatedBy: by,
			updatedAt: at(-30)
		},
		{
			id: 'li-2',
			title: 'Chemical spill response — Factory',
			shortDesc: 'Spill kits, isolation steps and who to call on the factory floor.',
			description: 'Print and keep near your workstation. Updated after the latest safety drill.',
			categoryId: 'lc-safety',
			audience: { departments: ['Factory'], categories: ['Worker'], designations: [] },
			attachment: { kind: 'link', url: 'https://example.com/chemical-spill-response.pdf' },
			status: 'published',
			updatedBy: by,
			updatedAt: at(-12)
		},
		{
			id: 'li-3',
			title: 'Giving feedback that lands',
			shortDesc: 'A one-page guide to the SBI feedback model for managers.',
			description: 'Conversation starters, examples of good and poor feedback, and a follow-up checklist.',
			categoryId: 'lc-leadership',
			audience: { departments: [], categories: ['Management'], designations: ['Manager'] },
			attachment: { kind: 'link', url: 'https://example.com/feedback-guide' },
			status: 'published',
			updatedBy: by,
			updatedAt: at(-6)
		},
		{
			id: 'li-4',
			title: 'Requesting leave in the HRIS',
			shortDesc: 'Step by step: apply, pick an approver and track the decision.',
			description: 'Screenshots of every step, plus the common reasons requests are returned.',
			categoryId: 'lc-howto',
			audience: emptyAudience(),
			attachment: { kind: 'link', url: 'https://example.com/hris-leave-guide' },
			status: 'published',
			updatedBy: by,
			updatedAt: at(-3)
		},
		{
			id: 'li-5',
			title: 'Distributor onboarding checklist',
			shortDesc: 'Documents, credit checks and first-order steps for a new distributor.',
			description: 'Draft from the Sales team; to be reviewed before publishing.',
			categoryId: 'lc-howto',
			audience: { departments: ['Sales'], categories: [], designations: [] },
			attachment: null,
			status: 'draft',
			updatedBy: by,
			updatedAt: at(-1)
		},
		{
			id: 'li-6',
			title: 'Travel and allowance policy 2026',
			shortDesc: 'Daily allowance, mileage and lodging limits for this year.',
			description: 'Replaces the 2025 policy. Changes are highlighted on page one.',
			categoryId: 'lc-policies',
			audience: emptyAudience(),
			attachment: { kind: 'link', url: 'https://example.com/travel-policy-2026.pdf' },
			status: 'draft',
			updatedBy: by,
			updatedAt: at(0)
		}
	];
}
