// Rune store for the resignation form: three steps (You, Exit, Review and sign), validation, notice
// maths, a live estimate and a local draft. Submitting hands the data to the request store.
import { DATA_VERSION } from './config';
import { computeEstimate } from './estimate';
import { addCalendarDays, todayIso } from '../offboardingDates';
import { attendanceNote, fullNoticeDate, noticeStatus } from './notice';
import { employee } from './profile.svelte';
import { profileOf } from '../exit-cases/roster';
import { exitRequest } from './request.svelte';
import { readJson, writeJson } from './storage';
import type { FileMeta } from './types';
import { createExitOnBehalf } from '../exit-cases/hrCreate';

const DRAFT_KEY = 'self-exit-draft-v2';
export const STEP_LABELS = ['You', 'Exit', 'Review'];
const LAST = STEP_LABELS.length - 1;

export type Errors = Record<string, string>;

export class ResignationForm {
	/** HR fills the form for an employee: the employee is chosen, and the employee's own confirmations are replaced by HR's */
	onBehalf = false;

	submissionDate = todayIso();
	/** HR flow: the chosen employee's name, the attestation and the paper-letter tick */
	employeeName = $state('');
	attested = $state(false);
	paperLetter = $state(false);

	step = $state(0);
	reached = $state(0);

	detailsConfirmed = $state(false);
	correctionNote = $state('');
	/** Empty means "use the date that gives full notice" */
	lastDayOverride = $state('');
	reason = $state('');
	comments = $state('');
	letter = $state<FileMeta | null>(null);

	signedName = $state('');
	consent = $state(false);

	errors = $state<Errors>({});
	/** Testing aid: the first attempt on a step shows its errors, a second attempt goes through */
	private warned = new Set<number>();
	/** Set while the employee fixes a returned request: only `steps` are editable, `notes` are pinned per step */
	editMode = $state<{ steps: number[]; notes: Record<number, string> } | null>(null);

	// --- Derived -------------------------------------------------------------------------------
	chosen = $derived(this.onBehalf && this.employeeName ? profileOf(this.employeeName) : null);
	profile = $derived(this.chosen?.profile ?? employee.current);
	route = $derived(this.chosen?.route ?? employee.route);
	suggestedLastDay = $derived(fullNoticeDate(this.submissionDate, this.profile.jobType) ?? '');
	lastDay = $derived(this.lastDayOverride || this.suggestedLastDay);
	notice = $derived(noticeStatus(this.submissionDate, this.lastDay || this.submissionDate, this.profile.jobType));
	attendance = $derived(this.lastDay ? attendanceNote(this.lastDay) : null);
	estimate = $derived(this.lastDay ? computeEstimate({ profile: this.profile, lastDay: this.lastDay, shortfallDays: this.notice.shortfall }) : null);

	// --- Validation and navigation -------------------------------------------------------------
	validate(step: number): Errors {
		const e: Errors = {};
		if (step === 0 && this.onBehalf && !this.employeeName) e.employee = 'Select the employee.';
		if (step === 0 && !this.onBehalf && !this.detailsConfirmed) e.detailsConfirmed = 'Please confirm your details are correct.';
		if (step === 1) {
			if (!this.lastDay) e.lastDay = 'Enter your requested last working day.';
			else if (this.lastDay < this.submissionDate) e.lastDay = 'Last day cannot be before today.';
			if (!this.reason) e.reason = 'Select a reason.';
			if (!this.letter && !this.onBehalf) e.letter = 'Attach your signed resignation letter.';
		}
		if (step === LAST && this.onBehalf) {
			if (!this.attested) e.attested = 'Confirm that the employee asked you to submit this.';
		} else if (step === LAST) {
			if (this.signedName.trim().toLowerCase() !== this.profile.fullName.toLowerCase()) e.signedName = 'Type your full name exactly as shown.';
			if (!this.consent) e.consent = 'Please confirm to submit.';
		}
		return e;
	}

	next() {
		this.errors = this.validate(this.step);
		if (Object.keys(this.errors).length && this.warn(this.step)) return;
		this.errors = {};
		this.step = Math.min(this.step + 1, LAST);
		this.reached = Math.max(this.reached, this.step);
		this.saveDraft();
	}

	/** True the first time a step fails (block), false afterwards (let it pass) */
	private warn(step: number): boolean {
		if (this.warned.has(step)) return false;
		this.warned.add(step);
		return true;
	}

	back() {
		this.errors = {};
		this.step = Math.max(this.step - 1, 0);
	}

	goTo(i: number) {
		if (i <= this.reached) {
			this.errors = {};
			this.step = i;
		}
	}

	// --- Submit and edit -----------------------------------------------------------------------
	/** Creates the request (or resolves the fix). Returns the outcome, or null when validation failed. */
	submit(): { reference: string; resubmitted: boolean } | null {
		for (let i = 0; i <= LAST; i++) {
			const errors = this.validate(i);
			if (Object.keys(errors).length && this.warn(i)) {
				this.errors = errors;
				this.step = i;
				return null;
			}
		}
		const form = this.snapshot();
		const resubmitted = !!this.editMode;
		if (this.editMode) {
			exitRequest.resolveFix(form);
			this.editMode = null;
		} else if (exitRequest.current && !exitRequest.current.closed) {
			return null; // one active separation case per employee (FR-RES-07)
		} else {
			exitRequest.create({ profile: this.profile, route: this.route, lastDay: this.lastDay || addCalendarDays(this.submissionDate, 30), reason: this.reason, letter: this.letter ?? { name: 'resignation-letter.pdf', size: 0, type: 'application/pdf' }, form });
			if (this.correctionNote.trim()) exitRequest.flagCorrection(this.correctionNote);
		}
		this.clearDraft();
		return { reference: exitRequest.current?.reference ?? '', resubmitted };
	}

	/** HR flow: validates every step, then creates the case on the employee's behalf. Returns its id, or null. */
	submitOnBehalf(): string | null {
		for (let i = 0; i <= LAST; i++) {
			const errors = this.validate(i);
			if (Object.keys(errors).length && this.warn(i)) {
				this.errors = errors;
				this.step = i;
				return null;
			}
		}
		const id = createExitOnBehalf({
			profile: this.profile,
			route: this.route,
			lastDay: this.lastDay || addCalendarDays(this.submissionDate, 30),
			reason: this.reason,
			letter: this.letter,
			paperLetter: this.paperLetter
		});
		if (!id) {
			this.errors = { employee: 'This employee already has an active case.' };
			this.step = 0;
		}
		return id;
	}

	/** Open the submitted form for editing after a fix request: flagged steps (plus sign-off) are editable */
	startEdit(fix: { steps: number[]; note: string }) {
		const saved = exitRequest.current?.form;
		if (saved && Object.keys(saved).length) Object.assign(this, saved);
		const steps = [...new Set([...fix.steps, LAST])].sort();
		this.editMode = { steps, notes: Object.fromEntries(fix.steps.map((i) => [i, fix.note])) };
		this.signedName = '';
		this.consent = false;
		this.errors = {};
		this.reached = LAST;
		this.step = steps[0];
	}

	reset() {
		this.clearDraft();
		if (typeof location !== 'undefined') location.reload();
	}

	// --- Draft ---------------------------------------------------------------------------------
	snapshot() {
		const { step, reached, detailsConfirmed, correctionNote, lastDayOverride, reason, comments, letter } = this;
		return $state.snapshot({ step, reached, detailsConfirmed, correctionNote, lastDayOverride, reason, comments, letter });
	}

	saveDraft() {
		if (this.onBehalf) return;
		writeJson(DRAFT_KEY, { dataVersion: DATA_VERSION, ...this.snapshot() });
	}

	restoreDraft() {
		if (this.onBehalf) return;
		const saved = readJson<ReturnType<ResignationForm['snapshot']> & { dataVersion?: number }>(DRAFT_KEY);
		if (!saved || saved.dataVersion !== DATA_VERSION) return;
		const { dataVersion: _v, ...values } = saved;
		Object.assign(this, values);
		this.step = Math.min(this.step, LAST);
		this.reached = Math.min(this.reached, LAST);
	}

	clearDraft() {
		writeJson(DRAFT_KEY, null);
	}

	/** Used by the Exit step to offer "Use full notice date" */
	resetLastDay() {
		this.lastDayOverride = '';
	}
}

export const resignation = new ResignationForm();

/** A separate form for HR to fill in for an employee */
export function createResignationForm(onBehalf = false): ResignationForm {
	const form = new ResignationForm();
	form.onBehalf = onBehalf;
	return form;
}
