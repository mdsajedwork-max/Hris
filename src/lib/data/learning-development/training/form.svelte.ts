// The linear Course -> Trainer -> People -> Launch flow. Modes:
//   new  - all steps
//   edit - all steps; a live training skips People (more people go through "Add people")
//   add  - People and Launch only, for a launched training
import { resolveAudience } from '../employees';
import { nextCode } from './code';
import { DEFAULT_EMAIL, DEFAULT_ILT_EMAIL } from './seed';
import { blankDraft, fromDraft, toDraft, type TrainingDraft } from './draft';
import { trainingStore as store } from './store.svelte';
import type { Training, TrainingStatus } from './types';
import { validateDraft, validatePublish, validateStep, validateSubmit, type Errors, type StepKey } from './validation';

export type FormMode = 'new' | 'edit' | 'add';
/** Editor steps: the draft's own, plus a saved e-learning course's content and final test (ld-course-editor) */
export type FormStep = StepKey | 'content' | 'final';

/** The step an error belongs to; content errors stay on Launch */
const STEP_OF_ERROR = (key: string): StepKey | 'launch' => (key === 'content' ? 'launch' : key === 'trainer' ? 'trainer' : key === 'startDate' || key === 'endDate' || key === 'people' ? 'people' : 'course');

export class TrainingForm {
	readonly existing?: Training;
	readonly mode: FormMode;
	readonly steps: FormStep[];
	draft = $state<TrainingDraft>(blankDraft());
	step = $state(0);
	reached = $state(0);
	errors = $state<Errors>({});
	/** Set once saved, so leaving no longer asks */
	savedId = $state('');
	private initial = '';

	/**
	 * `kind` pre-picks the kind of a new training (from the desk's Create course / Create live training);
	 * `prefill` starts it from a training need (title and objective), pre-picks the people who asked (ld-training-requests-tab), and can set its folder.
	 */
	constructor(existing?: Training, add = false, kind?: TrainingDraft['kind'], prefill?: { title: string; objective: string; people?: { label: string; ids: string[] }; place?: { categoryId: string; subCategoryId: string; typeId: string }; window?: { startDate: string; endDate: string } }) {
		this.existing = existing;
		this.mode = !existing ? 'new' : add ? 'add' : 'edit';
		const live = existing?.status === 'published' || existing?.status === 'archived';
		const base: FormStep[] = this.mode === 'add' ? ['people'] : live ? ['course', 'trainer'] : ['course', 'trainer', 'people'];
		// A saved e-learning course is edited with its content in the same editor
		this.steps = this.mode === 'edit' && existing?.kind === 'elearning' ? [...base, 'content', 'final'] : base;
		if (existing) {
			this.draft = toDraft(existing);
			// Adding people starts from an empty pick; the people already in stay in
			if (this.mode === 'add') this.draft.audience = { chips: [], excluded: [], startDate: existing.audience.startDate, endDate: existing.audience.endDate };
			this.reached = this.steps.length;
		} else if (kind) this.setKind(kind);
		if (!existing && prefill) {
			this.draft.title = prefill.title;
			this.draft.shortDesc = prefill.objective.slice(0, 200);
			this.draft.longDesc = prefill.objective;
			this.draft.learn = prefill.objective;
			if (prefill.people?.ids.length) this.draft.audience.chips = [{ kind: 'bulk', value: 'need', label: prefill.people.label, ids: [...prefill.people.ids] }];
			// A prefilled place starts the training in that folder
			if (prefill.place) Object.assign(this.draft, prefill.place);
			// A plan slot's month (ld-annual-training-plan)
			if (prefill.window) Object.assign(this.draft.audience, prefill.window);
		}
		this.initial = JSON.stringify(this.draft);
	}

	dirty = $derived(!this.savedId && JSON.stringify(this.draft) !== this.initial);
	/** Index of the Launch step */
	get launch() {
		return this.steps.length;
	}
	get key(): FormStep | 'launch' {
		return this.steps[this.step] ?? 'launch';
	}

	/** Everyone the current picks cover; in add mode only people not already in */
	people = $derived.by(() => {
		const ids = resolveAudience(this.draft.audience.chips, this.draft.audience.excluded);
		return this.mode === 'add' ? ids.filter((x) => !this.existing!.participants.includes(x)) : ids;
	});

	private ctx() {
		return { trainings: store.trainings, categories: store.categories, editingId: this.existing?.id };
	}

	/** Picks the kind; a new training gets the next code of that kind */
	setKind(kind: TrainingDraft['kind']) {
		if (this.draft.kind === kind) return;
		const auto = !this.draft.code || this.draft.code === nextCode(this.draft.kind || 'elearning', store.trainings);
		this.draft.kind = kind;
		if (!this.existing && auto && kind) this.draft.code = nextCode(kind, store.trainings);
		// An untouched email follows the kind's default (live trainings list their sessions)
		const defaults = [DEFAULT_EMAIL, DEFAULT_ILT_EMAIL];
		if (defaults.some((e) => e.subject === this.draft.email.subject && e.body === this.draft.email.body))
			this.draft.email = { ...(kind === 'ilt' ? DEFAULT_ILT_EMAIL : DEFAULT_EMAIL) };
	}

	setCategory(id: string) {
		if (this.draft.categoryId === id) return;
		this.draft.categoryId = id;
		this.draft.subCategoryId = '';
		this.draft.typeId = '';
	}

	/** A type belongs to one sub-category, so changing the sub-category clears it */
	setSub(id: string) {
		if (this.draft.subCategoryId === id) return;
		this.draft.subCategoryId = id;
		this.draft.typeId = '';
	}

	/** Add mode keeps the training's dates, so it only needs someone new */
	private stepErrors(key: FormStep): Errors {
		// Content and final test save as they change; Launch checks them
		if (key === 'content' || key === 'final') return {};
		if (this.mode === 'add') return this.people.length ? {} : { people: 'Add at least one new person' };
		return validateStep(this.draft, key, this.ctx());
	}

	/** Step whose errors were already shown once */
	private warned = -1;

	/** Test UI: the first Continue shows a step's errors; pressing it again moves on anyway. Saving still checks everything. */
	next() {
		const errors = this.stepErrors(this.steps[this.step]);
		if (Object.keys(errors).length && this.warned !== this.step) {
			this.errors = errors;
			this.warned = this.step;
			return;
		}
		this.errors = {};
		this.warned = -1;
		this.step++;
		this.reached = Math.max(this.reached, this.step);
	}

	back() {
		this.errors = {};
		if (this.step > 0) this.step--;
	}

	goTo(i: number) {
		if (i > this.reached) return;
		this.errors = {};
		this.step = i;
	}

	private blocked(errors: Errors): boolean {
		this.errors = errors;
		const keys = Object.keys(errors);
		if (!keys.length) return false;
		const at = (this.steps as string[]).indexOf(STEP_OF_ERROR(keys[0]));
		this.step = at < 0 ? this.launch : at;
		return true;
	}

	/**
	 * Saves the training and returns its id, or nothing when blocked.
	 * draft: only valid basics. published from a draft or pending: everything, and the people are fixed.
	 * The status a live training already has: everything but the people.
	 */
	save(status: TrainingStatus): string | undefined {
		const e = this.existing ? (store.byId(this.existing.id) ?? this.existing) : undefined;
		if (this.mode === 'add' && e) {
			if (this.blocked(this.stepErrors('people'))) return;
			store.addPeople(e.id, this.people);
			return (this.savedId = e.id);
		}
		const launching = status === 'published' && e?.status !== 'published';
		const errors = status === 'draft' ? validateDraft(this.draft, this.ctx()) : launching ? validatePublish(this.draft, this.ctx()) : validateSubmit(this.draft, this.ctx());
		if (this.blocked(errors)) return;

		const snap = $state.snapshot(this.draft) as TrainingDraft;
		const participants = launching ? this.people : (e?.participants ?? []);
		if (e) {
			store.update(fromDraft(snap, { ...e, participants }), status === e.status ? undefined : status, launching);
			this.savedId = e.id;
		} else {
			this.savedId = store.create(fromDraft(snap, { id: '', status, history: [], updatedBy: '', updatedAt: '', participants }));
		}
		return this.savedId;
	}
}
