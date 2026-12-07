// The form edits one flat draft holding the fields of both kinds; saving projects it onto the chosen kind.
import { DEFAULT_EMAIL } from './seed';
import { DEFAULT_POINTS, emptyContent, freshDelivery, pointsOf, type CourseContent } from './types';
import type { DesignId, SessionMode } from './types';
import type { Assessment, Audience, Difficulty, ElearningCourse, IltTraining, Recording, Session, Training, TrainerRef, TrainingKind, VisibilityMode } from './types';

export interface TrainingDraft {
	kind: TrainingKind | '';
	code: string;
	title: string;
	categoryId: string;
	subCategoryId: string;
	/** The lister's third folder level, required (course-lister-type-required) */
	typeId: string;
	mandatory: boolean;
	trainer: TrainerRef | null;
	audience: Audience;
	certificateIssue: 'auto' | 'review';
	certificateDesign?: DesignId;
	/** An existing course's content, carried for the publish check (edited in Course Management, not here) */
	content?: CourseContent;
	// E-learning
	shortDesc: string;
	longDesc: string;
	banner: string;
	durationHours: number;
	language: string;
	difficulty: Difficulty;
	serial: number;
	flags: ElearningCourse['flags'];
	visibility: { mode: VisibilityMode; orgIds: string[] };
	email: { subject: string; body: string };
	assessment: Assessment;
	points: number;
	// Instructor-led
	trainingType: IltTraining['trainingType'];
	targetAudience: string;
	sessionCount: number;
	sessionHours: number;
	certified: boolean;
	assessed: boolean;
	learn: string;
	/** Delivery for all sessions; rows follow it unless overridden (ld-session-delivery) */
	delivery: SessionMode;
	sessions: Session[];
}

export const DEFAULT_ASSESSMENT: Assessment = { type: 'all-lessons', questions: 10, fullMark: 100, passPct: 60, minutes: 30, maxAttempts: 3, extraAttempts: false, showAnswers: false };

export const blankSession = (mode: SessionMode = 'in-person'): Session => ({ date: '', start: '10:00', delivery: freshDelivery(mode) });

export function blankDraft(): TrainingDraft {
	return {
		kind: '',
		code: '',
		title: '',
		categoryId: '',
		subCategoryId: '',
		typeId: '',
		mandatory: false,
		trainer: null,
		audience: { chips: [], excluded: [], startDate: '', endDate: '' },
		certificateIssue: 'review',
		shortDesc: '',
		longDesc: '',
		banner: '',
		durationHours: 1,
		language: 'English',
		difficulty: 'Beginner',
		serial: 1,
		flags: { certificate: false, feedback: false, preAssessment: false, finalAssessment: false },
		visibility: { mode: 'public', orgIds: [] },
		email: { ...DEFAULT_EMAIL },
		assessment: { ...DEFAULT_ASSESSMENT },
		points: DEFAULT_POINTS,
		trainingType: 'In-house',
		targetAudience: '',
		sessionCount: 1,
		sessionHours: 2,
		certified: false,
		assessed: false,
		learn: '',
		delivery: 'in-person',
		sessions: [blankSession()]
	};
}

// JSON copy, not structuredClone: trainings from the store are $state proxies, which structuredClone rejects
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));

export function toDraft(t: Training): TrainingDraft {
	const d = { ...blankDraft(), ...copy(t) } as TrainingDraft & Partial<Training>;
	(d as TrainingDraft).trainer = t.trainer ? copy(t.trainer) : null;
	if (t.kind === 'elearning') {
		d.assessment = copy(t.assessment ?? DEFAULT_ASSESSMENT);
		d.points = pointsOf(t);
	}
	return d;
}

export const needsAssessment = (d: Pick<TrainingDraft, 'flags'>) => d.flags.preAssessment || d.flags.finalAssessment;

/** Delivery for all sessions changed: rows with their own delivery keep it; the rest take the new mode with an empty location */
export function applyAllDelivery(d: Pick<TrainingDraft, 'delivery' | 'sessions'>, mode: SessionMode) {
	if (mode === d.delivery) return;
	d.delivery = mode;
	for (const s of d.sessions) if (!s.overridden && s.delivery.mode !== mode) s.delivery = freshDelivery(mode);
}

/** A row's own choice: an override only while it differs from the default; matching the default clears it */
export function applyRowDelivery(d: Pick<TrainingDraft, 'delivery' | 'sessions'>, i: number, mode: SessionMode) {
	const s = d.sessions[i];
	s.overridden = mode !== d.delivery;
	if (s.delivery.mode !== mode) s.delivery = freshDelivery(mode);
}

/** Keeps rows already filled and adds or drops rows at the end to match the session count */
export function resizeSessions(sessions: Session[], n: number, mode: SessionMode = 'in-person'): Session[] {
	const count = Math.min(Math.max(Math.floor(n) || 0, 0), 50);
	return Array.from({ length: count }, (_, i) => sessions[i] ?? blankSession(mode));
}

/** `content` carries a course's built content through edits in the wizard */
type Meta = Pick<Training, 'id' | 'status' | 'history' | 'updatedBy' | 'updatedAt' | 'participants'> & { content?: CourseContent; recordings?: Recording[] };

/** The stored record for the draft's kind. Assessment rules are kept only when an assessment is required. */
export function fromDraft(d: TrainingDraft, meta: Meta): Training {
	const { id, status, history, updatedBy, updatedAt, participants } = meta;
	const base = { id, status, history, updatedBy, updatedAt, participants, audience: d.audience, certificateIssue: d.certificateIssue, ...(d.certificateDesign ? { certificateDesign: d.certificateDesign } : {}), ...(d.trainer ? { trainer: d.trainer } : {}), code: d.code.trim(), title: d.title.trim(), categoryId: d.categoryId, subCategoryId: d.subCategoryId, ...(d.typeId ? { typeId: d.typeId } : {}), mandatory: d.mandatory };
	if (d.kind === 'ilt') {
		const { trainingType, targetAudience, sessionCount, sessionHours, certified, assessed, learn, email } = d;
		return { ...base, kind: 'ilt', trainingType, targetAudience, sessionCount, sessionHours, certified, assessed, learn, email, delivery: d.delivery, sessions: resizeSessions(d.sessions, sessionCount, d.delivery), recordings: meta.recordings ?? [] };
	}
	const { shortDesc, longDesc, banner, durationHours, language, difficulty, serial, flags, visibility, email } = d;
	return {
		...base,
		kind: 'elearning',
		content: meta.content ?? emptyContent(),
		shortDesc,
		longDesc,
		banner,
		durationHours,
		language,
		difficulty,
		serial,
		flags,
		email,
		visibility: { mode: visibility.mode, orgIds: visibility.mode === 'public' ? [] : visibility.orgIds },
		points: Math.max(0, Math.round(Number(d.points) || 0)),
		...(needsAssessment(d) ? { assessment: d.assessment } : {})
	};
}

const FIELD_LABEL: Record<string, string> = {
	code: 'code',
	title: 'title',
	categoryId: 'category',
	subCategoryId: 'sub-category',
	typeId: 'type',
	mandatory: 'mandatory',
	trainer: 'trainer',
	audience: 'people',
	shortDesc: 'short description',
	longDesc: 'long description',
	banner: 'banner',
	durationHours: 'duration',
	language: 'language',
	difficulty: 'difficulty',
	serial: 'serial',
	flags: 'flags',
	visibility: 'visibility',
	email: 'email template',
	assessment: 'assessment rules',
	points: 'learning points',
	trainingType: 'training type',
	targetAudience: 'target audience',
	sessionCount: 'number of sessions',
	sessionHours: 'session duration',
	certified: 'certification',
	learn: 'what you will learn',
	sessions: 'session plan',
	certificateIssue: 'certificate issue mode',
	certificateDesign: 'certificate design'
};

/** Labels of the content fields that differ between two versions of a training */
export function changedFields(a: Training, b: Training): string[] {
	const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
	const rec = (t: Training) => t as unknown as Record<string, unknown>;
	return [...keys].filter((k) => k in FIELD_LABEL && JSON.stringify(rec(a)[k]) !== JSON.stringify(rec(b)[k])).map((k) => FIELD_LABEL[k]);
}
