// The demo guide's state (ld-demo-guide): which step is showing, acting as the step's role, doing its action on Next, and on the
// way out resetting the sample data and putting the user back as who and where they were. Plays by itself on the first visit.
// A task step waits for the user to do it (ld-demo-guide-practice); Show me does it for them and doesn't count to their score.
import { goto } from '$app/navigation';
import { readJson, writeJson } from '../../self-exit/storage';
import { ldRole, type LdRole } from '../role.svelte';
import { resetLdSample } from '../sample';
import { cycleStore } from '../tna/cycles.svelte';
import { assignmentStore } from '../assignments/store.svelte';
import { demoContext, ensureJourney, prefill, type GuideCtx } from './actions';
import { ACTS, MAP_ACTS, MAP_STEPS, STEPS, withCards, type GuideStep } from './steps';
import type { Lang } from './i18n';

const SEEN = 'ld-guide-seen-v3';
/** The full journey, or the short mind map tour (ld-full-journey-guide) */
export type Script = 'journey' | 'map';
const LANG = 'ld-guide-lang';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

class Guide {
	running = $state(false);
	index = $state(0);
	error = $state('');
	/** An action is running (the button shows a spinner) */
	busy = $state(false);
	/** An action just succeeded (the button shows a check, then the guide moves on) */
	done = $state(false);
	/** The bubble's language (ld-demo-guide-bangla-motion); remembered, English by default */
	lang = $state<Lang>('en');
	script = $state<Script>('journey');
	steps = $state.raw<GuideStep[]>(withCards(STEPS));
	get acts() {
		return this.script === 'map' ? MAP_ACTS : ACTS;
	}
	ctx = $state<GuideCtx | null>(null);
	/** Task steps done with Show me, and task steps already prepared (prepare runs once, so Back keeps what the user did) */
	helped = $state(new Set<number>());
	private prepared = new Set<number>();
	get taskCount() {
		return this.steps.filter((s) => s.task).length;
	}
	private saved = { role: 'admin' as LdRole, personId: '', href: '' };

	get step() {
		return this.steps[this.index];
	}
	get last() {
		return this.index === this.steps.length - 1;
	}
	seen = () => !!readJson<boolean>(SEEN);
	/** Tasks the user did themselves */
	get score() {
		return this.taskCount - this.helped.size;
	}
	/** The task step's work is done (true on any other step) */
	finished(i = this.index) {
		const t = this.steps[i]?.task;
		return !t || (!!this.ctx && t.done(this.ctx));
	}

	/** Read the remembered language (the layout calls it on mount) */
	load() {
		this.lang = readJson<Lang>(LANG) === 'bn' ? 'bn' : 'en';
	}
	setLang(l: Lang) {
		this.lang = l;
		writeJson(LANG, l);
	}

	start(script: Script = 'journey') {
		if (this.running) return;
		this.script = script;
		this.steps = script === 'map' ? MAP_STEPS : withCards(STEPS);
		this.saved = { role: ldRole.role, personId: ldRole.personId, href: location.pathname + location.search };
		let ctx = demoContext();
		if (script === 'map') {
			// The tour only reads the map: no role, no data, nothing to reset
			this.ctx = ctx ?? ({ today: '', cycleId: '', employeeId: '', supervisorId: '', mdpId: '', trainerId: '' } satisfies GuideCtx);
			this.helped = new Set();
			this.index = 0;
			this.running = true;
			dispatchEvent(new Event('map:expand'));
			return;
		}
		if (!ctx) {
			resetLdSample();
			// A fresh start has no cycle; the guide walks through the sample one
			cycleStore.seedSample();
			ctx = demoContext();
		}
		writeJson(SEEN, true);
		if (!ctx) return;
		const err = ensureJourney(ctx);
		this.ctx = ctx;
		this.helped = new Set();
		this.prepared.clear();
		this.index = 0;
		this.running = true;
		this.show();
		if (err) this.error = err;
	}

	/** From the map tour's last step into the full journey, in the app */
	async toJourney() {
		this.running = false;
		this.ctx = null;
		await goto('/learning-development/learn');
		this.start('journey');
	}

	/** Index of an act's first step (its role card, when it opens with one) */
	firstOf = (act: number) => this.steps.findIndex((s) => s.act === act);

	/** Jumps to an act's start; going forward does the skipped steps' actions and tasks, so the data is where that act expects it */
	async jump(act: number) {
		const to = this.firstOf(act);
		if (!this.ctx || this.busy || to < 0 || to === this.index) return;
		this.busy = true;
		this.error = '';
		for (let i = this.index; i < to; i++) {
			const s = this.steps[i];
			const err = s.action ? s.action.run(this.ctx) : s.task && !s.task.done(this.ctx) ? s.task.showMe(this.ctx) : undefined;
			if (s.task && !s.task.done(this.ctx)) this.helped = new Set(this.helped).add(i);
			if (typeof err === 'string') {
				this.busy = false;
				this.index = i;
				this.show();
				return void (this.error = err);
			}
		}
		this.busy = false;
		this.index = to;
		this.show();
	}

	/** On an action step: a spinner, the action, a check for a moment, then on */
	async next() {
		const s = this.step;
		if (!this.ctx || this.busy || this.done || !this.finished()) return;
		if (s.action) {
			this.busy = true;
			this.error = '';
			await wait(250);
			// Skipped while the spinner showed
			if (!this.running || !this.ctx) return void (this.busy = false);
			const err = s.action.run(this.ctx);
			this.busy = false;
			if (err) return void (this.error = err);
			this.done = true;
			await wait(400);
			this.done = false;
			if (!this.running) return;
		}
		this.advance();
	}

	private advance() {
		if (this.last) return this.end();
		this.index++;
		this.show();
	}

	/** The user did the task: a check for a moment, then on */
	async complete() {
		const i = this.index;
		if (this.busy || this.done) return;
		this.done = true;
		await wait(600);
		this.done = false;
		if (this.running && this.index === i) this.advance();
	}

	/** Does the task for the user, like an action step; it then doesn't count as theirs */
	async showMe() {
		const t = this.step.task;
		const i = this.index;
		if (!t || !this.ctx || this.busy || this.done) return;
		this.busy = true;
		this.error = '';
		await wait(250);
		if (!this.running || !this.ctx || this.index !== i) return void (this.busy = false);
		const r = t.showMe(this.ctx);
		this.busy = false;
		if (typeof r === 'string') return void (this.error = r);
		this.helped = new Set(this.helped).add(i);
		// The check shows first, so the overlay seeing the task done doesn't move on a second time
		this.done = true;
		if (r) await goto(r.go);
		await wait(400);
		this.done = false;
		if (this.running && this.index === i) this.advance();
	}

	back() {
		if (this.index === 0) return;
		this.index--;
		this.show();
	}

	end() {
		if (!this.running) return;
		this.running = false;
		if (this.script === 'map') return void (this.ctx = null);
		if (this.ctx) assignmentStore.clearPerson(this.ctx.employeeId);
		this.ctx = null;
		prefill.batch = undefined;
		resetLdSample();
		ldRole.use(this.saved.role);
		if (this.saved.personId) ldRole.setPerson(this.saved.personId);
		// The reset gives cycles new ids, so an address naming one would point nowhere
		const href = this.saved.href.includes('cycle=') ? this.saved.href.split('?')[0] : this.saved.href;
		goto(href || '/learning-development/learn');
	}

	/** Act as the step's role, then open its screen; a card waits for the next step to switch */
	private show() {
		this.error = '';
		const s = this.step;
		const x = this.ctx;
		if (!x || s.card || this.script === 'map') return;
		const person = s.as === 'employee' ? x.employeeId : s.as === 'supervisor' ? x.supervisorId : s.as === 'trainer' ? x.trainerId : '';
		const role: LdRole = s.as === 'admin' ? 'admin' : s.as === 'trainer' ? 'trainer' : 'employee';
		const to = s.go?.(x);
		const i = this.index;
		// Leave the page first: a page still open as the previous role would see the new one (an MDP marked read by its employee)
		const nav = to && to !== location.pathname + location.search ? goto(to) : Promise.resolve();
		void nav.then(() => {
			if (this.index !== i || !this.running) return;
			if (ldRole.role !== role) ldRole.use(role);
			if (person && ldRole.personId !== person) ldRole.setPerson(person);
		});
		// A task prepares what the user isn't being trained on, once
		if (s.task?.prepare && !this.prepared.has(this.index)) {
			this.prepared.add(this.index);
			const err = s.task.prepare(x);
			if (err) this.error = err;
		}
	}
}

export const guide = new Guide();
