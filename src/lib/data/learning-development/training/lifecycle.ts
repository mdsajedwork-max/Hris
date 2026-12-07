// Allowed status changes (FR-1.7)
import type { Training, TrainingStatus } from './types';

export interface Transition {
	to: TrainingStatus;
	label: string;
}

export const TRANSITIONS: Record<TrainingStatus, Transition[]> = {
	draft: [{ to: 'pending', label: 'Submit for review' }],
	pending: [
		{ to: 'published', label: 'Publish' },
		{ to: 'draft', label: 'Return to draft' }
	],
	published: [{ to: 'archived', label: 'Archive' }],
	archived: [{ to: 'draft', label: 'Restore to draft' }]
};

export const canMove = (from: TrainingStatus, to: TrainingStatus) => TRANSITIONS[from].some((t) => t.to === to);

export type Timing = 'upcoming' | 'running' | 'ended';

export const TIMING_LABEL: Record<Timing, string> = { upcoming: 'Upcoming', running: 'Running', ended: 'Ended' };

/** Where a training's window sits against today (D9): live training by its session dates, else its start and finish dates */
export function timing(t: Training, today: string): Timing {
	if (t.status === 'archived') return 'ended';
	const dates = t.kind === 'ilt' ? t.sessions.map((s) => s.date).filter(Boolean).sort() : [];
	const start = dates[0] || t.audience.startDate;
	const end = dates[dates.length - 1] || t.audience.endDate;
	if (start && start > today) return 'upcoming';
	if (end && end < today) return 'ended';
	return 'running';
}

// --- New batch (D9) ----------------------------------------------------------------------------

const BATCH = / · Batch \d+$/;

/** The first course of a batch family, and every batch of it (the first included), oldest first */
export const batchRoot = (t: Training) => t.batchOf ?? t.id;
export const batchesOf = (t: Training, trainings: Training[]) => trainings.filter((x) => batchRoot(x) === batchRoot(t));

/**
 * A rerun for new people: same content, rules, trainer and certificate settings, a " · Batch n" title,
 * the new code given, no dates or people, as a draft linked to the first course. The id and history are set on create.
 */
export function batchCopy(t: Training, trainings: Training[], code: string): Training {
	const n = batchesOf(t, trainings).length + 1;
	const copy = JSON.parse(JSON.stringify(t)) as Training;
	const base = { ...copy, code, title: `${t.title.replace(BATCH, '')} · Batch ${n}`, status: 'draft' as const, participants: [], batchOf: batchRoot(t), audience: { chips: [], excluded: [], startDate: '', endDate: '' } };
	return base.kind === 'ilt' ? { ...base, sessions: base.sessions.map((s) => ({ ...s, date: '' })) } : base;
}
