// Sample attendance for every session already held, so Past trainings show marks.
import type { Training } from '../training/types';
import type { AttendanceSheet, Mark } from './types';

export function seedSheets(trainings: Training[], today: string): Record<string, AttendanceSheet> {
	const out: Record<string, AttendanceSheet> = {};
	for (const t of trainings) {
		if (t.kind !== 'ilt' || (t.status !== 'published' && t.status !== 'archived')) continue;
		const marks: Record<string, Record<string, Mark>> = {};
		t.sessions.forEach((s, i) => {
			if (!s.date || s.date >= today) return;
			// Mostly present, a few late and absent, so every mark shows
			const col: Record<string, Mark> = {};
			t.participants.forEach((e, k) => (col[e] = (k + i) % 7 === 6 ? 'absent' : (k + i) % 4 === 3 ? 'late' : 'present'));
			marks[String(i)] = col;
		});
		if (Object.keys(marks).length) out[t.id] = { trainingId: t.id, marks };
	}
	return out;
}
