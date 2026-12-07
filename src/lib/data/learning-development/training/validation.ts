// Field errors per form step. Keys are field paths (e.g. `assessment.passPct`, `sessions.1.date`).
import { todayIso } from '../../offboardingDates';
import { resolveAudience } from '../employees';
import { codeTaken } from './code';
import { contentErrors } from './content';
import { emptyContent } from './types';
import { needsAssessment, type TrainingDraft } from './draft';
import type { Category, Training } from './types';

export type Errors = Record<string, string>;
export type StepKey = 'course' | 'trainer' | 'people';

export interface Ctx {
	trainings: Pick<Training, 'id' | 'code'>[];
	categories: Category[];
	/** The training being edited, so its own code does not count as taken */
	editingId?: string;
	today?: string;
}

const blank = (s: string) => !s.trim();
const positive = (n: number) => typeof n === 'number' && n > 0;
const whole = (n: number, min: number) => Number.isInteger(n) && n >= min;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (s: string) => EMAIL.test(s.trim());

function basics(d: TrainingDraft, ctx: Ctx): Errors {
	const e: Errors = {};
	if (!d.kind) e.kind = 'Choose the kind of training';
	if (blank(d.title)) e.title = 'Enter a title';
	if (blank(d.code)) e.code = 'Enter a code';
	else if (codeTaken(d.code, ctx.trainings, ctx.editingId)) e.code = 'Code already in use';
	const cat = ctx.categories.find((c) => c.id === d.categoryId);
	if (!cat) e.categoryId = 'Choose a category';
	else {
		const sub = cat.subs.find((s) => s.id === d.subCategoryId);
		if (!sub) e.subCategoryId = 'Choose a sub-category of this category';
		// Courses and trainings live in a type (course-lister-type-required)
		else if (!sub.types.some((t) => t.id === d.typeId)) e.typeId = 'Choose a type of this sub-category';
	}
	return e;
}

function details(d: TrainingDraft): Errors {
	const e: Errors = {};
	if (d.kind === 'ilt') {
		if (blank(d.targetAudience)) e.targetAudience = 'Enter the target audience';
		if (!whole(d.sessionCount, 1)) e.sessionCount = 'At least 1 session';
		if (!positive(d.sessionHours)) e.sessionHours = 'More than 0 hours';
		d.sessions.forEach((s, i) => {
			if (s.delivery.mode === 'online' && !/^https?:\/\/\S+\.\S+/.test(s.delivery.link.trim())) e[`sessions.${i}.link`] = s.delivery.link.trim() ? 'Enter a full link (https://…)' : 'Enter the meeting link';
		});
		if (blank(d.learn)) e.learn = 'Describe what participants will learn';
		if (blank(d.email.subject)) e['email.subject'] = 'Enter the email subject';
		if (blank(d.email.body)) e['email.body'] = 'Enter the email body';
		return e;
	}
	if (blank(d.shortDesc)) e.shortDesc = 'Enter a short description';
	else if (d.shortDesc.length > 200) e.shortDesc = 'At most 200 characters';
	if (!positive(d.durationHours)) e.durationHours = 'More than 0 hours';
	if (blank(d.language)) e.language = 'Choose a language';
	const orgs = d.visibility.orgIds.length;
	if (d.visibility.mode === 'selected' && orgs < 1) e.visibility = 'Choose at least one organization';
	if (d.visibility.mode === 'private' && orgs !== 1) e.visibility = 'Choose exactly one organization';
	if (blank(d.email.subject)) e['email.subject'] = 'Enter the email subject';
	if (blank(d.email.body)) e['email.body'] = 'Enter the email body';
	return e;
}

function plan(d: TrainingDraft): Errors {
	const e: Errors = {};
	if (d.kind !== 'elearning' || !needsAssessment(d)) return e;
	const a = d.assessment;
	if (!whole(a.questions, 1)) e['assessment.questions'] = 'At least 1 question';
	if (!positive(a.fullMark)) e['assessment.fullMark'] = 'More than 0';
	if (!(a.passPct >= 1 && a.passPct <= 100)) e['assessment.passPct'] = 'Between 1 and 100';
	if (!positive(a.minutes)) e['assessment.minutes'] = 'More than 0 minutes';
	if (!whole(a.maxAttempts, 1)) e['assessment.maxAttempts'] = 'At least 1 attempt';
	return e;
}

/** Course: every course field; Trainer: one chosen; People: start and finish dates (mandatory-with-nobody is checked at publish) */
export function validateStep(d: TrainingDraft, step: StepKey, ctx: Ctx): Errors {
	if (step === 'course') return { ...basics(d, ctx), ...details(d), ...plan(d) };
	if (step === 'trainer') return d.trainer ? {} : { trainer: 'Choose a trainer' };
	return people(d, ctx);
}

/** Only what a draft needs: kind, title, a free code, category */
export const validateDraft = (d: TrainingDraft, ctx: Ctx) => basics(d, ctx);

export const audienceCount = (d: Pick<TrainingDraft, 'audience'>) => resolveAudience(d.audience.chips, d.audience.excluded).length;

function people(d: TrainingDraft, ctx: Ctx): Errors {
	const e: Errors = {};
	const { startDate: start, endDate: end } = d.audience;
	const picked = audienceCount(d) > 0;
	if (!start && picked) e.startDate = 'Set a start date';
	if (!end && picked) e.endDate = 'Set a finish date';
	else if (end && end < (ctx.today ?? todayIso())) e.endDate = 'The finish date cannot be in the past';
	else if (start && end && end < start) e.endDate = 'The finish date is before the start date';
	return e;
}

/** Every session needs a date before the training goes live */
export function sessionErrors(d: Pick<TrainingDraft, 'kind' | 'sessions'>): Errors {
	const e: Errors = {};
	if (d.kind !== 'ilt') return e;
	d.sessions.forEach((s, i) => {
		if (!s.date) e[`sessions.${i}.date`] = 'Pick a date';
	});
	return e;
}

/** A recording needs a title and an http(s) link (ld-training-recordings) */
export function recordingErrors(r: { title: string; link: string }): Errors {
	const e: Errors = {};
	if (blank(r.title)) e.title = 'Enter a title';
	if (!/^https?:\/\/\S+\.\S+/.test(r.link.trim())) e.link = r.link.trim() ? 'Enter a full link (https://…)' : 'Enter the recording link';
	return e;
}

/** Publishing needs a venue for every in-person session (ld-session-delivery). Drafts and review are not blocked by it */
export function placeErrors(d: Pick<TrainingDraft, 'kind' | 'sessions'>): Errors {
	const e: Errors = {};
	if (d.kind !== 'ilt') return e;
	d.sessions.forEach((s, i) => {
		if (s.delivery.mode === 'in-person' && !s.delivery.venue.trim()) e[`sessions.${i}.venue`] = 'Enter the venue to publish';
	});
	return e;
}

/** Everything except the people: blocks review and saving a live training */
export function validateSubmit(d: TrainingDraft, ctx: Ctx): Errors {
	return { ...validateStep(d, 'course', ctx), ...validateStep(d, 'trainer', ctx), ...sessionErrors(d) };
}

/** Publish & invite: everything, and a mandatory training needs at least one person */
export function validatePublish(d: TrainingDraft, ctx: Ctx): Errors {
	const e = { ...validateSubmit(d, ctx), ...people(d, ctx), ...placeErrors(d) };
	if (d.mandatory && !audienceCount(d)) e.people = 'Add at least one person';
	// An e-learning course goes live only with content built in Course Management
	if (d.kind === 'elearning') {
		const missing = contentErrors({ flags: d.flags, assessment: d.assessment, content: d.content ?? emptyContent() });
		if (missing.length) e.content = `Add the course content first (Edit, then Content): ${missing.join('; ').toLowerCase()}`;
	}
	return e;
}
