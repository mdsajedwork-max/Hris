// The shared list of separation cases every role screen reads and changes (FRD sections 4 and 5).
// Writes run a lifecycle action on one case and persist. Mock persistence in localStorage: swap `load`,
// `persist` and `act` for a backend later.
import { nowIso, todayIso, addCalendarDays } from '../offboardingDates';
import { DATA_VERSION, ME } from '../self-exit/config';
import { uid, type Ctx } from '../self-exit/lifecycle/core';
import { readJson, writeJson } from '../self-exit/storage';
import type { ExitRequest, RequestEvent } from '../self-exit/types';
import { seedCases } from './seed';

const KEY = 'exit-cases-v1';
/** Bump when the sample cases change so existing browsers pick up the new set */
const SEED_VERSION = 6;
/** The employee's single-request store used before the registry existed */
const LEGACY_KEY = 'self-exit-request-v2';

interface Saved {
	version: number;
	cases: ExitRequest[];
	/** Which version of the seeded sample cases was saved; a newer set replaces the samples but keeps the employee's own case */
	seed?: number;
	/** The simulator's shifted date, so overdue and due-today figures survive a reload */
	today?: string | null;
}

class CaseRegistry {
	ready = $state(false);
	cases = $state<ExitRequest[]>([]);
	/** Dev simulator only: shifts "today" to preview reminders and delays */
	simulatedToday = $state<string | null>(null);

	today = $derived(this.simulatedToday ?? todayIso());
	/** The signed-in employee's own case */
	mine = $derived(this.cases.find((c) => c.ownerId === ME) ?? null);

	byId = (id: string) => this.cases.find((c) => c.ownerId === id) ?? null;

	// --- Storage -------------------------------------------------------------------------------
	/** Loads saved cases, or seeds them. Safe to call from every page: it only runs once. */
	load() {
		if (this.ready) return;
		const saved = readJson<Saved>(KEY);
		if (saved && saved.version === DATA_VERSION && Array.isArray(saved.cases) && saved.seed === SEED_VERSION) {
			this.cases = saved.cases;
			this.simulatedToday = saved.today ?? null;
		} else if (saved && saved.version === DATA_VERSION && Array.isArray(saved.cases)) {
			// An older sample set: replace the samples, keep the employee's own case
			this.cases = [...seedCases(todayIso()), ...saved.cases.filter((c) => c.ownerId === ME)];
		} else {
			this.cases = seedCases(todayIso());
			// Carry over a request the employee already submitted before the registry existed
			const legacy = readJson<ExitRequest>(LEGACY_KEY);
			if (legacy && legacy.dataVersion === DATA_VERSION) this.cases.push({ ...legacy, ownerId: ME, exitType: legacy.exitType ?? 'Resignation' });
		}
		writeJson(LEGACY_KEY, null);
		this.ready = true;
		this.persist();
		// Safety net: save once more when the page is hidden or closed, in case a change bypassed `act`
		if (typeof window !== 'undefined') {
			window.addEventListener('pagehide', () => this.persist());
			document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && this.persist());
		}
	}

	persist() {
		writeJson(KEY, { version: DATA_VERSION, seed: SEED_VERSION, cases: $state.snapshot(this.cases), today: this.simulatedToday } satisfies Saved);
	}

	// --- Plumbing ------------------------------------------------------------------------------
	/** Context that logs into `sink` (the target case's events, or a list for a case still being built) */
	private ctx(sink: () => RequestEvent[]): Ctx {
		return {
			now: nowIso(),
			today: this.today,
			emit: (kind, text, by, unread = true) => sink().unshift({ id: uid(), kind, text, by, at: nowIso(), unread })
		};
	}

	/** Runs a lifecycle action on one case and saves */
	act(id: string, fn: (r: ExitRequest, ctx: Ctx) => void) {
		const r = this.byId(id);
		if (!r) return;
		fn(r, this.ctx(() => r.events));
		this.persist();
	}

	/** Builds a new case with a context that collects its events, adds it and saves. Returns its id. */
	add(build: (ctx: Ctx) => ExitRequest): string {
		const events: RequestEvent[] = [];
		const r = build(this.ctx(() => events));
		r.events = events;
		this.cases.push(r);
		this.persist();
		return r.ownerId;
	}

	remove(id: string) {
		this.cases = this.cases.filter((c) => c.ownerId !== id);
		this.persist();
	}

	/** Mind-map demo states: the sample cases back as built (for today), the employee's own case kept, the clock real */
	refreshSamples() {
		this.cases = [...seedCases(todayIso()), ...this.cases.filter((c) => c.ownerId === ME)];
		this.simulatedToday = null;
		this.persist();
	}

	// --- Clock (simulator) ---------------------------------------------------------------------
	shiftToday = (days: number) => {
		this.simulatedToday = addCalendarDays(this.today, days);
		this.persist();
	};
	resetClock = () => {
		this.simulatedToday = null;
		this.persist();
	};
}

export const registry = new CaseRegistry();
