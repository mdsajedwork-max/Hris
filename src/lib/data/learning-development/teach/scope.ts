// The Teach panel's scope (design D8): the trainings a person teaches, and the analytics data limited to them. Pure.
import { courseRows, type Data } from '../progress/metrics';
import { courseRating } from '../progress/learner';
import type { Training } from '../training/types';

export const teaches = (t: Training, personId: string) => t.trainer?.source === 'internal' && t.trainer.id === personId;

export const myTrainings = (trainings: Training[], personId: string) => trainings.filter((t) => teaches(t, personId));

/** Analytics input with only this trainer's trainings */
export const scopeData = (d: Data, personId: string, all = false): Data => (all ? d : { ...d, trainings: myTrainings(d.trainings, personId) });

/** One row per training taught, launched or not: enrolled, completion %, average best score and rating */
export function teachingRows(d: Data, personId: string, all = false) {
	const scoped = scopeData(d, personId, all);
	const live = new Map(courseRows(scoped).map((r) => [r.t.id, r]));
	return scoped.trainings.map((t) => {
		const r = live.get(t.id);
		return {
			t,
			enrolled: r?.enrolled ?? 0,
			completionPct: r && r.enrolled ? Math.round((r.completed / r.enrolled) * 100) : 0,
			avgScore: r?.avgScore ?? null,
			rating: courseRating(d.records, t.id)
		};
	});
}
