// "Needs attention" on the Training Desk: pending review, drafts that cannot be submitted yet, and live mandatory trainings with nobody assigned
import { diffDays } from '../../offboardingDates';
import { toDraft } from './draft';
import type { Training } from './types';
import { validateSubmit, type Ctx } from './validation';

export interface AttentionEntry {
	id: string;
	trainingId: string;
	kind: 'pending' | 'incomplete' | 'nopeople';
	title: string;
	text: string;
}

export function attentionItems(trainings: Training[], ctx: Omit<Ctx, 'editingId'>): AttentionEntry[] {
	const out: AttentionEntry[] = [];
	for (const t of trainings) {
		if (t.status === 'pending') out.push({ id: `p-${t.id}`, trainingId: t.id, kind: 'pending', title: `Waiting for review · ${t.title}`, text: 'Check it and publish, or return it to draft.' });
		if (t.status === 'draft') {
			const n = Object.keys(validateSubmit(toDraft(t), { ...ctx, editingId: t.id })).length;
			if (n) out.push({ id: `i-${t.id}`, trainingId: t.id, kind: 'incomplete', title: `Draft incomplete · ${t.title}`, text: `${n} field${n === 1 ? '' : 's'} still to fill before it can go for review.` });
		}
		if (t.status === 'published' && t.mandatory && !t.participants.length)
			out.push({ id: `n-${t.id}`, trainingId: t.id, kind: 'nopeople', title: `Nobody assigned · ${t.title}`, text: 'A mandatory training is live with no people. Use Add people.' });
	}
	return out;
}

/** Sessions of live instructor-led trainings in the next `days` days */
export const upcomingSessions = (trainings: Training[], today: string, days = 30) =>
	trainings.reduce((n, t) => (t.kind === 'ilt' && t.status !== 'archived' ? n + t.sessions.filter((s) => s.date && diffDays(today, s.date) >= 0 && diffDays(today, s.date) <= days).length : n), 0);
