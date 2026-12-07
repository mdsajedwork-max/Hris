import type { Chip } from '../employees';

// Training catalogue for L&D "Create / Plan Training" (FDD-02 §4.1, §4.2, FR-4.1, FR-6.1, FR-6.2)

export type TrainingKind = 'elearning' | 'ilt';
export type TrainingStatus = 'draft' | 'pending' | 'published' | 'archived';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type VisibilityMode = 'public' | 'selected' | 'private';
/** Built-in certificate designs (FR-5.4) */
export type DesignId = 'classic' | 'modern' | 'minimal';

export interface HistoryEntry {
	at: string;
	by: string;
	text: string;
}

export interface Assessment {
	type: 'all-lessons' | 'per-module';
	questions: number;
	fullMark: number;
	passPct: number;
	minutes: number;
	maxAttempts: number;
	extraAttempts: boolean;
	showAnswers: boolean;
	/** FR-4.3, D11: final results wait for an L&D check before the learner sees them; off when missing */
	verifyResults?: boolean;
}

export type SessionMode = 'in-person' | 'online';

/** One location per session (ld-session-delivery): a venue in person, or a meeting link online, never both */
export type Delivery = { mode: 'in-person'; venue: string } | { mode: 'online'; link: string };

export interface Session {
	date: string;
	start: string;
	delivery: Delivery;
	/** Set only by the row's own control when it differs from the training's default (ld-session-delivery) */
	overridden?: boolean;
}

/** A session as stored before ld-session-delivery: venue and link both kept, mode optional */
export interface LegacySession {
	date: string;
	start: string;
	venue: string;
	mode?: SessionMode;
	link?: string;
}

/** An empty location of a mode: what a row shows after its delivery changes */
export const freshDelivery = (mode: SessionMode): Delivery => (mode === 'online' ? { mode: 'online', link: '' } : { mode: 'in-person', venue: '' });

/** A training saved before ld-session-delivery: its default is the one mode all its sessions share, else in person */
export const defaultOf = (sessions: LegacySession[]): SessionMode => (sessions.length && sessions.every((s) => s.mode === 'online') ? 'online' : 'in-person');

/** Old sessions read as in person unless online; the leftover field of the other kind is dropped */
export const fromLegacySession = (s: LegacySession): Session => ({
	date: s.date,
	start: s.start,
	delivery: s.mode === 'online' ? { mode: 'online', link: s.link ?? '' } : { mode: 'in-person', venue: s.venue ?? '' }
});

/** One line for a session's place: the venue, or "Online". Every reader uses this, never the venue field directly */
export const placeOf = (s: Session) => (s.delivery.mode === 'online' ? 'Online' : s.delivery.venue.trim() || 'Venue to be confirmed');

/** Who teaches: an employee from any department, or an outside trainer from the Trainers list */
export interface TrainerRef {
	source: 'internal' | 'external';
	id: string;
}

/** The picks in the People step, kept so a draft reopens with them */
export interface Audience {
	chips: Chip[];
	excluded: string[];
	/** The window people take it in */
	startDate: string;
	endDate: string;
}

interface TrainingBase {
	id: string;
	code: string;
	title: string;
	categoryId: string;
	subCategoryId: string;
	/** Folder in the course lister (under the sub-category); none until assigned */
	typeId?: string;
	mandatory: boolean;
	trainer?: TrainerRef;
	audience: Audience;
	/** Employee IDs, fixed at launch and only added to afterwards */
	participants: string[];
	/** FR-5.1: certificates issue on completion, or wait in the review queue */
	certificateIssue: 'auto' | 'review';
	/** Overrides the category's design when set */
	certificateDesign?: DesignId;
	status: TrainingStatus;
	/** A rerun of an earlier course (New batch, D9): the id of the first one */
	batchOf?: string;
	history: HistoryEntry[];
	updatedBy: string;
	updatedAt: string;
}

export interface ElearningCourse extends TrainingBase {
	kind: 'elearning';
	shortDesc: string;
	longDesc: string;
	banner: string;
	durationHours: number;
	language: string;
	difficulty: Difficulty;
	serial: number;
	flags: { certificate: boolean; feedback: boolean; preAssessment: boolean; finalAssessment: boolean };
	visibility: { mode: VisibilityMode; orgIds: string[] };
	email: { subject: string; body: string };
	/** Present only when a pre- or final assessment is required */
	assessment?: Assessment;
	/** What learners take: built in Course Management */
	content: CourseContent;
	/** Learning points credited on completion (FR-8.4, D7); older records have none, see `pointsOf` */
	points?: number;
}

// --- Course content (Course Management) ----------------------------------------------------

export type QuestionType = 'single' | 'multi' | 'truefalse';

export interface Question {
	id: string;
	type: QuestionType;
	text: string;
	options: { id: string; text: string }[];
	/** Ids of the correct options */
	correct: string[];
	marks: number;
}

/** An uploaded file is kept in the browser's media store; only its key is here */
export type Video = { kind: 'file'; fileId: string; name: string; size: number; seconds: number } | { kind: 'link'; url: string };

/** What a lesson is (ld-lesson-types-followups); a lesson saved without one is a video */
export type LessonKind = 'video' | 'text' | 'audio' | 'quiz' | 'assignment';
export const LESSON_KIND_LABEL: Record<LessonKind, string> = { video: 'Video', text: 'Text', audio: 'Audio', quiz: 'Quiz', assignment: 'Assignment' };

/** A quiz or test inside a lesson: retried without limit, the best score kept */
export interface Check {
	passPct: number;
	questions: Question[];
}

/** What a learner hands in for an assignment, and how it is marked */
export interface Brief {
	instructions: string;
	answer: 'file' | 'text' | 'both';
	marks: number;
	passMarks: number;
}

/** A note, document or link the trainer attaches to a lesson; files live in the browser's media store */
export type Attachment = { id: string; kind: 'file'; name: string; fileId: string; size: number; type: string } | { id: string; kind: 'link'; name: string; url: string };

/** A quiz, test or assignment after a content lesson; it opens once the lesson is done */
export interface FollowUp {
	kind: 'quiz' | 'test' | 'assignment';
	/** True: Next waits for a pass. False: taking it is enough */
	mustPass: boolean;
	quiz?: Check;
	assignment?: Brief;
}

export interface Lesson {
	id: string;
	title: string;
	details: string;
	video: Video | null;
	kind?: LessonKind;
	/** Text lesson */
	body?: string;
	/** Audio lesson: an uploaded file or a link */
	audio?: Video | null;
	/** Quiz lesson */
	quiz?: Check;
	/** Assignment lesson */
	assignment?: Brief;
	/** Quiz or assignment lesson: Next waits for a pass */
	mustPass?: boolean;
	attachments?: Attachment[];
	/** Video, text or audio lesson */
	followUp?: FollowUp;
}

export const kindOf = (l: Lesson): LessonKind => l.kind ?? 'video';

export interface Module {
	id: string;
	title: string;
	description: string;
	thumbId?: string;
	lessons: Lesson[];
	quiz?: { passPct: number; questions: Question[] };
}

export interface CourseContent {
	modules: Module[];
	/** Used for both the pre-assessment and the final assessment */
	finalBank: Question[];
}

export const emptyContent = (): CourseContent => ({ modules: [], finalBank: [] });

/** A recording link added after a session ends (ld-training-recordings). `sessionKey` is `date start` of its session */
export interface Recording {
	id: string;
	sessionKey: string;
	title: string;
	link: string;
	addedBy: string;
	addedAt: string;
	/** Non-enrolled people an admin invited to watch this recording */
	invited: string[];
}

export interface IltTraining extends TrainingBase {
	kind: 'ilt';
	trainingType: 'In-house' | 'Public';
	targetAudience: string;
	sessionCount: number;
	sessionHours: number;
	certified: boolean;
	/** HR marks each participant Pass or Fail; completion needs Pass (ld-tna-delivery) */
	assessed?: boolean;
	learn: string;
	sessions: Session[];
	/** Delivery for all sessions: the default the rows follow unless overridden (ld-session-delivery) */
	delivery: SessionMode;
	/** Missing on trainings saved before recordings: read as none */
	recordings?: Recording[];
	/** Sent on invitation; `{{sessions}}` lists the dates */
	email: { subject: string; body: string };
}

/** One send of invitations: a launch or an Add people. A snapshot: never changed afterwards, except reminders added. */
export interface InvitationBatch {
	id: string;
	trainingId: string;
	sentAt: string;
	mandatory: boolean;
	recipients: string[];
	email: { subject: string; body: string };
	reminders: { at: string; recipients: string[] }[];
}

export type Training = ElearningCourse | IltTraining;

/** A course type: the third folder level under a subject (sub-category) */
/** Who may browse a folder's courses: level and cluster ids from Training Needs; an empty list puts no limit on that part */
export interface SeenBy {
	levels: string[];
	clusters: string[];
}

export interface CourseType {
	id: string;
	/** Always the course's title: add, rename and import write both (ld-tna-doc-master-data) */
	name: string;
	active: boolean;
	/** None: everyone */
	seenBy?: SeenBy;
	/** The course this Type places; one course can sit in several Types */
	courseId: string;
}

export type Competency = 'Soft Skills' | 'IT Skills' | 'Physio' | 'Functional';
const COMMON: Competency[] = ['Soft Skills', 'IT Skills', 'Physio'];
/** A placement's category comes from its subject: Soft Skills, IT Skills or Physio by name (case and spaces ignored), anything else Functional (ld-tna-cycle-mdp) */
export const categoryOfSubject = (subject: string): Competency => COMMON.find((c) => c.toLowerCase() === subject.trim().toLowerCase()) ?? 'Functional';
export type CourseSource = 'In-house' | 'External';

/** One course record, placed in the catalogue by one or more Types (the TNA plan's course and its offerings) */
export interface Course {
	id: string;
	title: string;
	defaultType: CourseSource;
	competency: Competency;
	durationHours?: number;
	costPerHead?: number;
}

export interface SubCategory {
	id: string;
	name: string;
	active: boolean;
	types: CourseType[];
	seenBy?: SeenBy;
}

export interface Category {
	id: string;
	name: string;
	active: boolean;
	subs: SubCategory[];
	seenBy?: SeenBy;
	/** Default certificate design for its trainings */
	certificateDesign: DesignId;
}

/** Where a course sits in the course lister: a subject, or a type inside it */
export interface Placement {
	categoryId: string;
	subCategoryId: string;
	typeId?: string;
}

/** Course lister edits not live yet (course-lister-review-publish): a full copy of the folders, plus only the courses moved in it */
export interface CatalogueDraft {
	categories: Category[];
	placements: Record<string, Placement>;
	courses: Course[];
}

/** An outside trainer (internal trainers come from the employee master) */
export interface Facilitator {
	id: string;
	name: string;
	designation: string;
	organization: string;
	phone: string;
	email: string;
	expertise: string;
	active: boolean;
}

export const STATUS_LABEL: Record<TrainingStatus, string> = {
	draft: 'Draft',
	pending: 'Pending',
	published: 'Published',
	archived: 'Archived'
};

export const KIND_LABEL: Record<TrainingKind, string> = {
	elearning: 'E-learning',
	ilt: 'Instructor-led'
};

/** The person acting until real sign-in exists */
export const ACTOR = 'L&D Admin';

export const DEFAULT_POINTS = 100;
/** Points for each module quiz passed and for passing the final test (ld-admin-people-profiles) */
export const QUIZ_POINTS = 10;
export const TEST_POINTS = 50;
export const pointsOf = (c: ElearningCourse) => c.points ?? DEFAULT_POINTS;

export const totalHours = (t: Training) => (t.kind === 'elearning' ? t.durationHours : t.sessionCount * t.sessionHours);
