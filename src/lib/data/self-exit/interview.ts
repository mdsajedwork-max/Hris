// Exit interview templates, one per route (FRD 9.4, 9.5). These are the shipped defaults; the System Admin's saved
// templates replace them in place (see exit-settings/settings.svelte.ts). A case copies its route's questions when the
// resignation is submitted, so editing a template never changes a case already open.
import type { InterviewQuestion, Route } from './types';

const BASE: InterviewQuestion[] = [
	{
		id: 'reason',
		text: 'What is your main reason for leaving?',
		kind: 'choice',
		options: ['Better career opportunity or pay', 'Relocation or personal reasons', 'Higher education', 'Health or family', 'Change of career or industry', 'Other'],
		required: true
	},
	{ id: 'culture', text: 'How would you rate the culture and teamwork?', kind: 'rating', required: true },
	{ id: 'supervisor', text: 'How would you rate the guidance and support from your supervisor?', kind: 'rating', required: true },
	{ id: 'growth', text: 'How would you rate your chances to learn and grow here?', kind: 'rating' },
	{ id: 'rejoin', text: 'Would you consider working with us again?', kind: 'choice', options: ['Yes', 'Maybe', 'No'] },
	{ id: 'suggestions', text: 'What could we do better?', kind: 'text' }
];

export const INTERVIEW_TEMPLATES: Record<Route, InterviewQuestion[]> = {
	Corporate: BASE,
	Factory: [
		...BASE.slice(0, 3),
		{ id: 'safety', text: 'How would you rate safety and working conditions on the floor?', kind: 'rating', required: true },
		...BASE.slice(3)
	],
	Sales: [
		...BASE.slice(0, 3),
		{ id: 'targets', text: 'How fair and reachable were your sales targets?', kind: 'rating', required: true },
		{ id: 'territory', text: 'Anything your successor should know about your territory or distributors?', kind: 'text' },
		...BASE.slice(3)
	]
};

/** A fresh copy of a route's questions, for a new case */
export const interviewFor = (route: Route): InterviewQuestion[] => structuredClone(INTERVIEW_TEMPLATES[route] ?? INTERVIEW_TEMPLATES.Corporate);

/** Ids of required questions without an answer */
export const missingAnswers = (qs: InterviewQuestion[], answers: Record<string, string>): string[] =>
	qs.filter((q) => q.required && !answers[q.id]?.trim()).map((q) => q.id);

/** How an answer reads back, e.g. a rating as "4 of 5" */
export const showAnswer = (q: InterviewQuestion, a?: string): string => (!a?.trim() ? 'No answer' : q.kind === 'rating' ? `${a} of 5` : a);

