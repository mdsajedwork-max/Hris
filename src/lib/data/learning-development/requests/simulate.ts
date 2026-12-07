// Deterministic sample employee input next to what learners send from the Learn panel: the same data gives the same requests.
import { addCalendarDays } from '../../offboardingDates';
import type { Employee } from '../employees';
import { hash, needsFinal, rng } from '../progress/simulate';
import { progressKey, type Progress } from '../progress/types';
import type { IltTraining, Training } from '../training/types';
import type { InboxItem } from './types';

const live = (t: Training) => t.status === 'published';
const pick = <T>(xs: T[], r: number) => xs[Math.floor(r * xs.length) % xs.length];

function rsvp(rand: () => number, t: IltTraining, empId: string, today: string, n: number): InboxItem | null {
	const upcoming = t.sessions.map((s, i) => ({ s, i })).filter(({ s }) => s.date && s.date >= today);
	if (!upcoming.length) return null;
	const r = rand();
	const at = addCalendarDays(today, -Math.floor(rand() * 5));
	if (r < 0.15) {
		const { s, i } = pick(upcoming, rand());
		return { id: `ib-${n}`, kind: 'rsvp', employeeId: empId, trainingId: t.id, at, rsvp: { answer: 'propose', session: i, date: addCalendarDays(s.date, 2 + Math.floor(rand() * 4)) } };
	}
	// A mandatory training can't be declined
	const answer = !t.mandatory && r < 0.27 ? 'decline' : 'accept';
	return { id: `ib-${n}`, kind: 'rsvp', employeeId: empId, trainingId: t.id, at, rsvp: { answer }, decision: { outcome: 'answered', by: 'Employee', at } };
}

/** Sample inbox items for the current trainings and progress */
export function seedRequests(trainings: Training[], records: Record<string, Progress>, employees: Employee[], today: string) {
	const rand = rng(hash(`requests/${today.slice(0, 7)}`));
	const items: InboxItem[] = [];
	let n = 0;
	// RSVPs from live-training participants
	for (const t of trainings.filter((x): x is IltTraining => x.kind === 'ilt' && live(x)))
		for (const id of t.participants) {
			const it = rsvp(rand, t, id, today, ++n);
			if (it) items.push(it);
		}
	// Enrollment requests for optional trainings, from people not in them
	for (const t of trainings.filter((x) => live(x) && !x.mandatory)) {
		const outside = employees.filter((e) => !t.participants.includes(e.id));
		for (let k = 0; k < 2 && outside.length; k++) items.push({ id: `ib-${++n}`, kind: 'enrol', employeeId: pick(outside, rand()).id, trainingId: t.id, at: addCalendarDays(today, -Math.floor(rand() * 6)), reason: 'This would help me in my current role.' });
	}
	// Extension requests from people behind on trainings with a finish date
	const behind = trainings
		.filter((t) => live(t) && t.audience.endDate)
		.flatMap((t) => t.participants.map((id) => ({ t, id, p: records[progressKey(t.id, id)] })))
		.filter((x) => x.p && x.p.status !== 'completed');
	for (let k = 0; k < 3 && behind.length; k++) {
		const x = pick(behind, rand());
		if (items.some((i) => i.kind !== 'rsvp' && i.trainingId === x.t.id && i.employeeId === x.id)) continue;
		items.push({
			id: `ib-${++n}`,
			kind: needsFinal(x.t) && rand() < 0.5 ? 'extend-assessment' : 'extend-batch',
			employeeId: x.id,
			trainingId: x.t.id,
			at: addCalendarDays(today, -Math.floor(rand() * 8)),
			requestedDate: addCalendarDays(x.t.audience.endDate, 14 + Math.floor(rand() * 17)),
			reason: pick(['I was on leave for two weeks.', 'Heavy month-end workload.', 'I joined the team late.'], rand())
		});
	}
	return { items };
}

/** A simulated week of new input: an enrollment request, an extension, and RSVPs from people who have not answered */
export function weekRequests(week: number, trainings: Training[], records: Record<string, Progress>, employees: Employee[], existing: { items: InboxItem[] }, today: string) {
	const rand = rng(hash(`requests/week${week}`));
	const tag = `w${week}`;
	const items: InboxItem[] = [];
	let n = 0;
	const answered = new Set(existing.items.filter((i) => i.kind === 'rsvp').map((i) => `${i.trainingId}:${i.employeeId}`));
	for (const t of trainings.filter((x): x is IltTraining => x.kind === 'ilt' && live(x)))
		for (const id of t.participants.filter((p) => !answered.has(`${t.id}:${p}`)).slice(0, 2)) {
			const it = rsvp(rand, t, id, today, 0);
			if (it) items.push({ ...it, id: `ib-${tag}-${++n}`, at: today, ...(it.decision ? { decision: { ...it.decision, at: today } } : {}) });
		}
	const optional = trainings.filter((x) => live(x) && !x.mandatory);
	if (optional.length) {
		const t = pick(optional, rand());
		const outside = employees.filter((e) => !t.participants.includes(e.id));
		if (outside.length) items.push({ id: `ib-${tag}-${++n}`, kind: 'enrol', employeeId: pick(outside, rand()).id, trainingId: t.id, at: today, reason: 'My manager suggested this course.' });
	}
	const behind = trainings.filter((t) => live(t) && t.audience.endDate).flatMap((t) => t.participants.filter((id) => records[progressKey(t.id, id)]?.status !== 'completed').map((id) => ({ t, id })));
	if (behind.length) {
		const x = pick(behind, rand());
		items.push({ id: `ib-${tag}-${++n}`, kind: 'extend-batch', employeeId: x.id, trainingId: x.t.id, at: today, requestedDate: addCalendarDays(x.t.audience.endDate, 21), reason: 'Project deadline this month.' });
	}
	return { items };
}
