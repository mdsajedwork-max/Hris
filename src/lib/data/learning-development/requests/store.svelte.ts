// The Responses inbox, kept in local storage. Decisions take effect on trainings and progress.
import { nowIso, todayIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { EMPLOYEES } from '../employees';
import { progressStore } from '../progress/store.svelte';
import { trainingStore } from '../training/store.svelte';
import { ACTOR } from '../training/types';
import { seedRequests, weekRequests } from './simulate';
import { findPending, type Decision, type InboxItem } from './types';

// v7: sample ticks on the TNA master sheet's catalogue (ld-tna-doc-master-data)
// v8: inbox items only; ticks, plan slots and requisitions are gone (ld-tna-cycle-mdp)
const KEY = 'ld-requests-v9';
const OLD_KEYS = ['ld-requests-v7'];

interface Stored {
	items: InboxItem[];
	week: number;
}

class RequestStore {
	items = $state<InboxItem[]>([]);
	week = $state(0);
	ready = $state(false);

	private save() {
		writeJson(KEY, $state.snapshot({ items: this.items, week: this.week }));
	}

	/** Loads once; the first time, sample requests are made from the current trainings and progress */
	ensure() {
		if (this.ready) return;
		for (const k of OLD_KEYS) writeJson(k, null);
		const d = readJson<Stored>(KEY);
		if (d && Array.isArray(d.items)) {
			this.items = d.items;
			this.week = d.week ?? 0;
		} else this.seed();
		this.ready = true;
	}

	private seed() {
		progressStore.ensure();
		const s = seedRequests($state.snapshot(trainingStore.trainings), $state.snapshot(progressStore.records), EMPLOYEES, todayIso());
		this.items = s.items;
		this.week = 0;
		this.save();
	}

	/** Dev simulator: back to the sample requests */
	reset() {
		this.seed();
		this.ready = true;
	}

	/** Dev simulator: a week of new RSVPs and requests */
	simulateWeek() {
		this.ensure();
		this.week++;
		const w = weekRequests(this.week, $state.snapshot(trainingStore.trainings), $state.snapshot(progressStore.records), EMPLOYEES, $state.snapshot({ items: this.items }), todayIso());
		this.items.push(...w.items);
		this.save();
	}

	// --- Inbox -------------------------------------------------------------------------------

	private decide(id: string, outcome: Decision['outcome'], note?: string) {
		const i = this.items.find((x) => x.id === id);
		if (!i || i.decision) return null;
		i.decision = { outcome, by: ACTOR, at: nowIso(), ...(note ? { note } : {}) };
		this.save();
		return i;
	}

	/** FR-3.3: the person joins the training the same way as Add people (a new invitation batch) */
	approveEnrol(id: string) {
		const i = this.items.find((x) => x.id === id && x.kind === 'enrol' && !x.decision);
		if (!i) return;
		const added = trainingStore.addPeople(i.trainingId, [i.employeeId]);
		progressStore.ensure();
		this.decide(id, 'approved', added ? 'Added to the training and invited' : 'Already enrolled');
	}

	/** FR-3.4 / 3.5: this person gets the later finish date asked for, or one more final-test attempt (D6) */
	approveExtension(id: string) {
		const i = this.items.find((x) => x.id === id && x.kind.startsWith('extend') && !x.decision);
		if (!i) return;
		if (i.extraAttempt) {
			progressStore.grantAttempt(i.trainingId, i.employeeId);
			this.decide(id, 'approved', 'One more final-test attempt');
			return;
		}
		if (!i.requestedDate) return;
		progressStore.setPersonalEnd(i.trainingId, i.employeeId, i.requestedDate);
		this.decide(id, 'approved', `New finish date ${i.requestedDate}`);
	}

	// --- From the Learn panel ---------------------------------------------------------------

	pendingFor = (kind: InboxItem['kind'], trainingId: string, employeeId: string, extraAttempt = false) => findPending(this.items, kind, trainingId, employeeId, extraAttempt);

	private add(item: Omit<InboxItem, 'id' | 'at'>) {
		this.ensure();
		if (findPending(this.items, item.kind, item.trainingId, item.employeeId, !!item.extraAttempt)) return false;
		this.items.push({ id: `ib-l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, at: nowIso(), ...item });
		this.save();
		return true;
	}

	/** FR-3.3: ask to join an optional course */
	requestEnrol(trainingId: string, employeeId: string, reason: string) {
		return this.add({ kind: 'enrol', trainingId, employeeId, reason: reason.trim() || undefined });
	}

	/** FR-3.4: a later finish date */
	requestExtension(trainingId: string, employeeId: string, requestedDate: string, reason: string) {
		if (!requestedDate || !reason.trim()) return false;
		return this.add({ kind: 'extend-batch', trainingId, employeeId, requestedDate, reason: reason.trim() });
	}

	/** FR-3.5, D6: one more final-test attempt */
	requestAttempt(trainingId: string, employeeId: string, reason: string) {
		if (!reason.trim()) return false;
		return this.add({ kind: 'extend-assessment', trainingId, employeeId, reason: reason.trim(), extraAttempt: true });
	}

	/** Rejecting an enrollment or extension needs a reason */
	reject(id: string, reason: string) {
		if (!reason.trim()) return;
		this.decide(id, 'rejected', reason.trim());
	}

	/** A proposed new time: move that session to it */
	moveSession(id: string) {
		const i = this.items.find((x) => x.id === id && x.rsvp?.answer === 'propose' && !x.decision);
		if (!i || i.rsvp?.session === undefined || !i.rsvp.date) return;
		trainingStore.moveSession(i.trainingId, i.rsvp.session, i.rsvp.date);
		this.decide(id, 'moved', `Session ${i.rsvp.session + 1} moved to ${i.rsvp.date}`);
	}

	/** A proposed new time: keep the date */
	keepDate(id: string, note?: string) {
		this.decide(id, 'kept', note?.trim() || 'The session stays on its date');
	}

	/** The latest RSVP answer of a participant, for the attendance grid */
	rsvpFor(trainingId: string, employeeId: string) {
		return this.items.filter((i) => i.kind === 'rsvp' && i.trainingId === trainingId && i.employeeId === employeeId).sort((a, b) => b.at.localeCompare(a.at))[0]?.rsvp?.answer;
	}
}

export const requestStore = new RequestStore();
