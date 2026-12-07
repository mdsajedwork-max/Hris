// The training catalogue, its categories and the facilitator directory, kept in local storage until a backend exists.
import { nowIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { EMPLOYEES, employeeById, resolveAudience } from '../employees';
import { backfillBatches } from '../invitations';
import { deleteFile } from '../media';
import { nextCode } from './code';
import { fileIds } from './content';
import { changedFields } from './draft';
import { checks, type CatalogueRow } from './catalogueDraft';
import { canAddRecording, canDeleteRecording, canInviteRecording, sessionEnded, sessionKeyOf } from '../recordings/rules';
import type { LdRole } from '../role.svelte';
import { batchCopy, canMove } from './lifecycle';
import { seedCatalogue, seedFacilitators, seedTrainings } from './seed';
import { recordingErrors } from './validation';
import { ACTOR, STATUS_LABEL, categoryOfSubject, type CatalogueDraft, type Category, type Course, type CourseContent, type DesignId, type Facilitator, type InvitationBatch, type Placement, type SeenBy, type Training, type TrainerRef, type TrainingStatus } from './types';

// v17: clean sample catalogue, every course in a type; every earlier save (v11 to v16) is dropped and the seed reloads
// v18: the TNA master sheet's catalogue, with course records placed by Types (ld-tna-doc-master-data)
// v19: optional e-learning courses for the MDP's Course column
// v20: sample lesson types, attachments and follow-ups on the Excel course (ld-lesson-types-followups)
// v21: the lesson-type mix on every sample course
// v22: sample videos and audio served from static/ld-samples
// v23: richer sample text lessons (headings, bullets, steps, a tip)
const KEY = 'ld-training-v24';
const OLD_KEYS = ['ld-training-v22', 'ld-training-v21', 'ld-training-v20', 'ld-training-v19', 'ld-training-v17', 'ld-training-v16', 'ld-training-v11'];

interface Stored {
	trainings: Training[];
	categories: Category[];
	courses: Course[];
	facilitators: Facilitator[];
	invitations?: InvitationBatch[];
	/** Course lister changes not published yet; none before course-lister-review-publish */
	draft?: CatalogueDraft;
	/** Master Sheet imports applied (ld-tna-master-import) */
	imports?: { at: string; note: string }[];
}

/** Who is acting on a recording: checked again by the store, not only by the screen */
export interface Who {
	role: LdRole;
	personId: string;
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const invited = (n: number) => `Invited ${n} ${n === 1 ? 'person' : 'people'}`;
const uses = (n: number, what: string) => `In use by ${n} training${n === 1 ? '' : 's'}; ${what} cannot be deleted`;

export class TrainingStore {
	trainings = $state<Training[]>([]);
	categories = $state<Category[]>([]);
	/** Course records; each Type in the folders places one (ld-tna-doc-master-data) */
	courses = $state<Course[]>([]);
	/** Course lister changes not live yet: every folder edit and move lands here until published or discarded */
	draft = $state<CatalogueDraft | undefined>();
	facilitators = $state<Facilitator[]>([]);
	/** Every send of invitations, newest last */
	invitations = $state<InvitationBatch[]>([]);
	/** Master Sheet imports applied, newest last (ld-tna-master-import) */
	imports = $state<{ at: string; note: string }[]>([]);
	ready = $state(false);

	load() {
		for (const k of OLD_KEYS) writeJson(k, null);
		const d = readJson<Stored>(KEY);
		// Missing or malformed storage falls back to the seed
		const ok = d && Array.isArray(d.trainings) && Array.isArray(d.categories) && Array.isArray(d.courses) && Array.isArray(d.facilitators);
		const seed = ok ? undefined : seedCatalogue();
		this.trainings = ok ? d.trainings : seedTrainings();
		this.categories = ok ? d.categories : seed!.categories;
		this.courses = ok ? d.courses : seed!.courses;
		this.draft = ok && d.draft && Array.isArray(d.draft.categories) && Array.isArray(d.draft.courses) && d.draft.placements ? d.draft : undefined;
		this.facilitators = ok ? d.facilitators : seedFacilitators();
		// Launches from before invitation records get one rebuilt batch each
		this.invitations = ok && Array.isArray(d.invitations) ? d.invitations : backfillBatches(this.trainings);
		this.imports = ok && Array.isArray(d.imports) ? d.imports : [];
		this.ready = true;
	}

	/** Dev simulator: back to the sample data */
	reset() {
		writeJson(KEY, null);
		this.load();
	}

	private save() {
		writeJson(KEY, $state.snapshot({ trainings: this.trainings, categories: this.categories, courses: this.courses, facilitators: this.facilitators, invitations: this.invitations, draft: this.draft, imports: this.imports }));
	}

	/** The one place invitations are recorded: a snapshot of who, mandatory or optional, and the email as written now */
	private recordBatch(t: Training, recipients: string[], at: string) {
		if (!recipients.length) return;
		const email = $state.snapshot(t.email);
		this.invitations.push({ id: uid('inv'), trainingId: t.id, sentAt: at, mandatory: t.mandatory, recipients: [...recipients], email: { ...email }, reminders: [] });
	}

	/** Records a reminder to the given recipients of a batch (the caller passes those who have not started) */
	remind(batchId: string, recipients: string[]) {
		const b = this.invitations.find((x) => x.id === batchId);
		const t = b && this.byId(b.trainingId);
		if (!b || !t || !recipients.length) return;
		const at = nowIso();
		b.reminders.push({ at, recipients: [...recipients] });
		t.history.push({ at, by: ACTOR, text: `Reminded ${recipients.length} ${recipients.length === 1 ? 'person' : 'people'}` });
		this.save();
	}

	byId = (id: string) => this.trainings.find((t) => t.id === id);
	categoryName = (id: string) => this.categories.find((c) => c.id === id)?.name ?? '—';
	typeName = (catId: string, subId: string, typeId?: string) => this.categories.find((c) => c.id === catId)?.subs.find((s) => s.id === subId)?.types.find((t) => t.id === typeId)?.name ?? '';
	subName = (catId: string, subId: string) => this.categories.find((c) => c.id === catId)?.subs.find((s) => s.id === subId)?.name ?? '—';
	facilitator = (id: string) => this.facilitators.find((f) => f.id === id);

	/** Display details of a trainer, internal or outside */
	trainerInfo(ref?: TrainerRef): { name: string; sub: string; active: boolean } | undefined {
		if (!ref) return;
		if (ref.source === 'internal') {
			const e = employeeById(ref.id);
			return e && { name: e.name, sub: `${e.designation} · ${e.department}`, active: true };
		}
		const f = this.facilitator(ref.id);
		return f && { name: f.name, sub: `Outside trainer · ${f.organization}`, active: f.active };
	}

	// --- Trainings -------------------------------------------------------------------------

	/** Adds a training built from the form; returns its id */
	create(t: Training): string {
		const at = nowIso();
		const id = uid('t');
		const history = [{ at, by: ACTOR, text: `Created as ${STATUS_LABEL[t.status]}` }];
		if (t.status === 'published') history.push({ at, by: ACTOR, text: invited(t.participants.length) });
		const made: Training = { ...t, id, history, updatedBy: ACTOR, updatedAt: at };
		this.trainings.push(made);
		if (t.status === 'published') this.recordBatch(made, t.participants, at);
		this.save();
		return id;
	}

	/** Saves edits; the status is kept unless `status` asks for an allowed move. `launch` is the wizard's Publish & invite, which may publish a draft directly. */
	update(next: Training, status?: TrainingStatus, launch = false) {
		const i = this.trainings.findIndex((t) => t.id === next.id);
		if (i < 0) return;
		const prev = this.trainings[i];
		const at = nowIso();
		const fields = changedFields(prev, next);
		const history = [...prev.history];
		if (fields.length) history.push({ at, by: ACTOR, text: `Edited ${fields.join(', ')}` });
		const to = status && (launch || canMove(prev.status, status)) ? status : prev.status;
		if (to !== prev.status) history.push({ at, by: ACTOR, text: `${STATUS_LABEL[prev.status]} → ${STATUS_LABEL[to]}` });
		if (to === 'published' && prev.status !== 'published') history.push({ at, by: ACTOR, text: invited(next.participants.length) });
		// The form's type wins; an edit without one keeps the old type while the category and sub-category stay the same
		const typeId = next.typeId ?? (prev.categoryId === next.categoryId && prev.subCategoryId === next.subCategoryId ? prev.typeId : undefined);
		// A rerun stays linked to its first course: the form's draft does not carry batchOf
		const batchOf = next.batchOf ?? prev.batchOf;
		this.trainings[i] = { ...next, ...(typeId ? { typeId } : {}), ...(batchOf ? { batchOf } : {}), status: to, history, updatedBy: ACTOR, updatedAt: history.length > prev.history.length ? at : prev.updatedAt };
		if (to === 'published' && prev.status !== 'published') this.recordBatch(this.trainings[i], next.participants, at);
		this.save();
	}

	/** `force` (dev simulator only) skips the allowed-move check */
	setStatus(id: string, to: TrainingStatus, force = false) {
		const t = this.byId(id);
		if (!t || t.status === to || (!force && !canMove(t.status, to))) return;
		const at = nowIso();
		t.history.push({ at, by: ACTOR, text: `${STATUS_LABEL[t.status]} → ${STATUS_LABEL[to]}` });
		// Publishing fixes the participant list from the saved picks
		if (to === 'published') {
			t.participants = resolveAudience(t.audience.chips, t.audience.excluded);
			t.history.push({ at, by: ACTOR, text: invited(t.participants.length) });
			this.recordBatch(t, t.participants, at);
		}
		t.status = to;
		t.updatedBy = ACTOR;
		t.updatedAt = at;
		this.save();
	}

	/** Copies a training as a new Draft with a fresh code; returns the new id */
	duplicate(id: string): string | undefined {
		const t = this.byId(id);
		if (!t) return;
		const copy = structuredClone($state.snapshot(t)) as Training;
		return this.create({ ...copy, code: nextCode(t.kind, this.trainings), title: `${t.title} (copy)`, status: 'draft', participants: [] });
	}

	/** An entry in a training's history from outside the form (result verification) */
	logHistory(id: string, text: string, by = ACTOR) {
		const t = this.byId(id);
		if (!t) return;
		t.history.push({ at: nowIso(), by, text });
		this.save();
	}

	/** D9: a rerun of a published or archived training for new people, as a draft; the original is untouched */
	newBatch(id: string): string | undefined {
		const t = this.byId(id);
		if (!t || (t.status !== 'published' && t.status !== 'archived')) return;
		return this.create(batchCopy($state.snapshot(t) as Training, $state.snapshot(this.trainings) as Training[], nextCode(t.kind, this.trainings)));
	}

	/**
	 * Course Management: changes a course's content and records it in the history ("Content: <note>").
	 * Stored files no course uses any more are removed from the media store.
	 */
	editContent(id: string, change: (c: CourseContent) => void, note: string) {
		const t = this.byId(id);
		if (!t || t.kind !== 'elearning') return;
		const before = fileIds(t.content);
		change(t.content);
		const at = nowIso();
		t.history.push({ at, by: ACTOR, text: `Content: ${note}` });
		t.updatedBy = ACTOR;
		t.updatedAt = at;
		this.save();
		const used = new Set(this.trainings.flatMap((x) => (x.kind === 'elearning' ? fileIds(x.content) : [])));
		for (const f of before) if (!used.has(f)) deleteFile(f);
	}

	/** Adds people to a launched training; returns how many were new */
	addPeople(id: string, ids: string[]): number {
		const t = this.byId(id);
		if (!t) return 0;
		const fresh = ids.filter((x) => !t.participants.includes(x));
		if (!fresh.length) return 0;
		const at = nowIso();
		const order = new Map(EMPLOYEES.map((e, i) => [e.id, i]));
		t.participants = [...t.participants, ...fresh].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
		this.recordBatch(t, fresh, at);
		t.history.push({ at, by: ACTOR, text: `Added ${fresh.length} ${fresh.length === 1 ? 'person' : 'people'}` });
		t.updatedBy = ACTOR;
		t.updatedAt = at;
		this.save();
		return fresh.length;
	}

	// --- Recordings (ld-training-recordings) -----------------------------------------------

	/** Adds a recording to an ended session; returns an error message, or nothing when saved */
	addRecording(id: string, who: Who, r: { sessionKey: string; title: string; link: string }): string | void {
		const t = this.byId(id);
		if (!t || t.kind !== 'ilt') return 'Not a live training';
		if (!canAddRecording(who.role, who.personId, t)) return 'Only the trainer or an L&D Admin can add recordings';
		const s = t.sessions.find((x) => sessionKeyOf(x) === r.sessionKey);
		if (!s || !sessionEnded(s, t.sessionHours, new Date())) return 'Recordings can be added once the session has ended';
		const err = Object.values(recordingErrors(r))[0];
		if (err) return err;
		const at = nowIso();
		t.recordings = [...(t.recordings ?? []), { id: uid('rec'), sessionKey: r.sessionKey, title: r.title.trim(), link: r.link.trim(), addedBy: who.personId, addedAt: at, invited: [] }];
		t.history.push({ at, by: ACTOR, text: `Recording added: ${r.title.trim()}` });
		t.updatedBy = ACTOR;
		t.updatedAt = at;
		this.save();
	}

	/** Removes a recording link; only the L&D Admin */
	deleteRecording(id: string, who: Who, recId: string) {
		const t = this.byId(id);
		if (t?.kind !== 'ilt') return;
		const r = t.recordings?.find((x) => x.id === recId);
		if (!r || !canDeleteRecording(who.role)) return;
		const at = nowIso();
		t.recordings = (t.recordings ?? []).filter((x) => x.id !== recId);
		t.history.push({ at, by: ACTOR, text: `Recording removed: ${r.title}` });
		t.updatedBy = ACTOR;
		t.updatedAt = at;
		this.save();
	}

	/** Invites a non-enrolled person to a recording (or takes the invite back); only the L&D Admin */
	setRecordingInvite(id: string, who: Who, recId: string, personId: string, on: boolean) {
		const t = this.byId(id);
		if (t?.kind !== 'ilt') return;
		const r = t.recordings?.find((x) => x.id === recId);
		if (!r || !canInviteRecording(who.role)) return;
		r.invited = on ? [...new Set([...r.invited, personId])] : r.invited.filter((x) => x !== personId);
		const name = employeeById(personId)?.name ?? personId;
		t.history.push({ at: nowIso(), by: ACTOR, text: `${on ? 'Invited' : 'Uninvited'} ${name} to recording: ${r.title}` });
		t.updatedBy = ACTOR;
		t.updatedAt = nowIso();
		this.save();
	}

	// --- Categories ------------------------------------------------------------------------
	// Live counts, for Training Settings and every screen outside the course lister

	categoryUse = (id: string) => this.trainings.filter((t) => t.categoryId === id).length;
	subUse = (id: string) => this.trainings.filter((t) => t.subCategoryId === id).length;
	typeUse = (id: string) => this.trainings.filter((t) => t.typeId === id).length;

	// --- Course lister: every edit goes to the draft (course-lister-review-publish) -----------

	/** The folders the course lister shows: the draft's, or live when there is none */
	get folders() {
		return this.draft?.categories ?? this.categories;
	}

	/** The course records the lister shows: the draft's, or live */
	get courseList() {
		return this.draft?.courses ?? this.courses;
	}
	courseOf = (id: string) => this.courseList.find((c) => c.id === id);

	/** Where a course sits in the course lister: moved in the draft, or where it is live */
	placementOf = (t: Training): Placement => this.draft?.placements[t.id] ?? { categoryId: t.categoryId, subCategoryId: t.subCategoryId, typeId: t.typeId };

	/** Courses and trainings in a category, subject or type as the course lister shows them (folder ids are unique across levels) */
	inFolder = (id: string) => this.trainings.filter((t) => Object.values(this.placementOf(t)).includes(id));
	useOf = (id: string) => this.inFolder(id).length;

	/** Applies checked CSV rows to the draft: folders missing by name are made, and courses and trainings move by code into their type */
	importCatalogue(rows: CatalogueRow[]): { folders: number; moved: number } {
		let folders = 0;
		let moved = 0;
		const named = <T extends { name: string }>(list: T[], name: string) => list.find((x) => sameName(x.name, name));
		for (const r of rows) {
			if (!named(this.folders, r.category)) (this.addCategory(r.category), folders++);
			const catId = named(this.folders, r.category)!.id;
			if (!r.subject) continue;
			if (!named(this.catIn(this.folders, catId)!.subs, r.subject)) (this.addSub(catId, r.subject), folders++);
			const sub = named(this.catIn(this.folders, catId)!.subs, r.subject)!;
			if (r.type && !named(sub.types, r.type)) (this.addType(catId, sub.id, r.type), folders++);
			const typeId = r.type ? named(this.subOf(catId, sub.id)!.types, r.type)!.id : undefined;
			const t = r.code ? this.trainings.find((x) => sameName(x.code, r.code)) : undefined;
			if (!t || !typeId) continue;
			const p = this.placementOf(t);
			if (p.subCategoryId === sub.id && (p.typeId ?? '') === (typeId ?? '')) continue;
			this.assignTo([t.id], catId, sub.id, typeId);
			moved++;
		}
		return { folders, moved };
	}

	/** The draft to change, copied from live on the first edit */
	private edit(): CatalogueDraft {
		if (!this.draft) this.draft = { categories: $state.snapshot(this.categories), placements: {}, courses: $state.snapshot(this.courses) };
		return this.draft;
	}

	/** Drops courses no Type places any more */
	private prune(d: CatalogueDraft) {
		const placed = new Set(d.categories.flatMap((c) => c.subs.flatMap((s) => s.types.map((t) => t.courseId))));
		d.courses = d.courses.filter((c) => placed.has(c.id));
	}

	private catIn = (cats: Category[], id: string) => cats.find((c) => c.id === id);
	private subOf = (catId: string, subId: string, cats = this.folders) => this.catIn(cats, catId)?.subs.find((s) => s.id === subId);

	/** Returns an error message, or nothing when saved */
	addCategory(name: string): string | void {
		if (!name.trim()) return 'Enter a name';
		if (this.folders.some((c) => sameName(c.name, name))) return 'A category with this name exists';
		this.edit().categories.push({ id: uid('cat'), name: name.trim(), active: true, subs: [], certificateDesign: 'classic' });
		this.save();
	}

	renameCategory(id: string, name: string): string | void {
		if (!name.trim()) return 'Enter a name';
		if (this.folders.some((c) => c.id !== id && sameName(c.name, name))) return 'A category with this name exists';
		const c = this.catIn(this.edit().categories, id);
		if (c) c.name = name.trim();
		this.save();
	}

	toggleCategory(id: string) {
		const c = this.catIn(this.edit().categories, id);
		if (c) c.active = !c.active;
		this.save();
	}

	deleteCategory(id: string): string | void {
		const n = this.useOf(id);
		if (n) return uses(n, 'the category');
		const d = this.edit();
		d.categories = d.categories.filter((c) => c.id !== id);
		this.prune(d);
		this.save();
	}

	addSub(catId: string, name: string): string | void {
		const c = this.catIn(this.folders, catId);
		if (!c) return;
		if (!name.trim()) return 'Enter a name';
		if (c.subs.some((s) => sameName(s.name, name))) return 'This sub-category exists';
		this.catIn(this.edit().categories, catId)!.subs.push({ id: uid('sub'), name: name.trim(), active: true, types: [] });
		this.save();
	}

	renameSub(catId: string, subId: string, name: string): string | void {
		const c = this.catIn(this.folders, catId);
		if (!c || !this.subOf(catId, subId)) return;
		if (!name.trim()) return 'Enter a name';
		if (c.subs.some((x) => x.id !== subId && sameName(x.name, name))) return 'This sub-category exists';
		this.subOf(catId, subId, this.edit().categories)!.name = name.trim();
		this.save();
	}

	toggleSub(catId: string, subId: string) {
		const s = this.subOf(catId, subId, this.edit().categories);
		if (s) s.active = !s.active;
		this.save();
	}

	deleteSub(catId: string, subId: string): string | void {
		const n = this.useOf(subId);
		if (n) return uses(n, 'the sub-category');
		const d = this.edit();
		const c = this.catIn(d.categories, catId);
		if (c) c.subs = c.subs.filter((s) => s.id !== subId);
		this.prune(d);
		this.save();
	}

	/** A Type places the course with its title, or a new course when no title matches */
	addType(catId: string, subId: string, name: string): string | void {
		const s = this.subOf(catId, subId);
		if (!s) return;
		if (!name.trim()) return 'Enter a name';
		if (s.types.some((t) => sameName(t.name, name))) return 'This type exists in this subject';
		const d = this.edit();
		let course = d.courses.find((c) => sameName(c.title, name));
		if (!course) {
			course = { id: uid('crs'), title: name.trim(), defaultType: 'In-house', competency: categoryOfSubject(s.name) };
			d.courses.push(course);
		}
		this.subOf(catId, subId, d.categories)!.types.push({ id: uid('type'), name: course.title, active: true, courseId: course.id });
		this.save();
	}

	/** Renames the course, so every Type placing it takes the new name */
	renameType(catId: string, subId: string, typeId: string, name: string): string | void {
		const s = this.subOf(catId, subId);
		const t = s?.types.find((x) => x.id === typeId);
		if (!s || !t) return;
		if (!name.trim()) return 'Enter a name';
		if (s.types.some((x) => x.id !== typeId && sameName(x.name, name))) return 'This type exists in this subject';
		if (this.courseList.some((c) => c.id !== t.courseId && sameName(c.title, name))) return 'A course with this name exists';
		const d = this.edit();
		const course = d.courses.find((c) => c.id === t.courseId);
		if (course) course.title = name.trim();
		for (const c of d.categories) for (const sub of c.subs) for (const x of sub.types) if (x.courseId === t.courseId) x.name = name.trim();
		this.save();
	}

	/** In-house or external, duration and cost per head; saved in the draft for every placement */
	updateCourse(courseId: string, patch: Partial<Pick<Course, 'defaultType' | 'durationHours' | 'costPerHead'>>) {
		const c = this.edit().courses.find((x) => x.id === courseId);
		if (!c) return;
		Object.assign(c, patch);
		for (const k of ['durationHours', 'costPerHead'] as const) if (c[k] === undefined || Number.isNaN(c[k])) delete c[k];
		this.save();
	}

	toggleType(catId: string, subId: string, typeId: string) {
		const t = this.subOf(catId, subId, this.edit().categories)?.types.find((x) => x.id === typeId);
		if (t) t.active = !t.active;
		this.save();
	}

	deleteType(catId: string, subId: string, typeId: string): string | void {
		const n = this.useOf(typeId);
		if (n) return `It holds ${n} training${n === 1 ? '' : 's'}; move or remove them first`;
		const d = this.edit();
		const s = this.subOf(catId, subId, d.categories);
		if (s) s.types = s.types.filter((t) => t.id !== typeId);
		this.prune(d);
		this.save();
	}

	/** Who may browse a folder's courses (course-lister-folder-audience); both lists empty means everyone, so the field is dropped */
	setSeenBy(catId: string, subId: string | undefined, typeId: string | undefined, seenBy: SeenBy) {
		const c = this.catIn(this.edit().categories, catId);
		const s = subId ? c?.subs.find((x) => x.id === subId) : undefined;
		const f = typeId ? s?.types.find((x) => x.id === typeId) : subId ? s : c;
		if (!f) return;
		if (seenBy.levels.length || seenBy.clusters.length) f.seenBy = { levels: [...seenBy.levels], clusters: [...seenBy.clusters] };
		else delete f.seenBy;
		this.save();
	}

	/** Puts trainings in a type folder in the draft (courses live only in types, course-lister-type-required); their category, sub-category and type follow it when published */
	assignTo(ids: string[], catId: string, subId: string, typeId: string) {
		if (!this.subOf(catId, subId)?.types.some((t) => t.id === typeId)) return;
		const d = this.edit();
		for (const id of ids) if (this.byId(id)) d.placements[id] = { categoryId: catId, subCategoryId: subId, typeId };
		this.save();
	}

	/** Makes the draft live: its folders replace live, and each course moved in it takes its folder. Refused while a course has no folder or no type */
	publishCatalogue(): string | void {
		const d = this.draft;
		if (!d) return;
		const found = checks(d.categories, this.trainings, this.placementOf);
		if (found.noFolder.length || found.noType.length) return 'Place every course and training in a type first';
		const at = nowIso();
		for (const t of this.trainings) {
			const p = d.placements[t.id];
			if (!p || (p.categoryId === t.categoryId && p.subCategoryId === t.subCategoryId && (p.typeId ?? '') === (t.typeId ?? ''))) continue;
			t.categoryId = p.categoryId;
			t.subCategoryId = p.subCategoryId;
			t.typeId = p.typeId;
			t.updatedBy = ACTOR;
			t.updatedAt = at;
		}
		this.categories = $state.snapshot(d.categories);
		this.courses = $state.snapshot(d.courses);
		this.draft = undefined;
		this.save();
	}

	/** Drops the draft; nothing live changes */
	/** A Master Sheet applied: the catalogue becomes the sheet's, an open lister draft is dropped, and the import is noted (ld-tna-master-import) */
	applyCatalogue(categories: Category[], courses: Course[], note: string) {
		this.categories = categories;
		this.courses = courses;
		this.draft = undefined;
		this.imports = [...this.imports, { at: nowIso(), note }];
		this.save();
	}

	discardCatalogue() {
		this.draft = undefined;
		this.save();
	}

	/** Moves one session of a live training to a new date (from a proposed new time) */
	moveSession(id: string, index: number, date: string) {
		const t = this.byId(id);
		if (!t || t.kind !== 'ilt' || !t.sessions[index] || !date) return;
		const at = nowIso();
		t.history.push({ at, by: ACTOR, text: `Session ${index + 1} moved from ${t.sessions[index].date || 'no date'} to ${date}` });
		t.sessions[index].date = date;
		t.updatedBy = ACTOR;
		t.updatedAt = at;
		this.save();
	}

	// --- Certificate designs (FR-5.4) ----------------------------------------------------------

	setCategoryDesign(id: string, design: DesignId) {
		const c = this.categories.find((x) => x.id === id);
		if (c) c.certificateDesign = design;
		this.save();
	}

	/** `undefined` goes back to the category's design */
	setTrainingDesign(id: string, design: DesignId | undefined) {
		const t = this.byId(id);
		if (!t) return;
		if (design) t.certificateDesign = design;
		else delete t.certificateDesign;
		this.save();
	}

	// --- Facilitators ----------------------------------------------------------------------

	facilitatorUse = (id: string) => this.trainings.filter((t) => t.trainer?.source === 'external' && t.trainer.id === id).length;

	/** Adds (no id) or replaces an outside trainer; returns its id */
	saveFacilitator(f: Facilitator): string {
		const i = this.facilitators.findIndex((x) => x.id === f.id);
		const id = i < 0 ? uid('fac') : f.id;
		if (i < 0) this.facilitators.push({ ...f, id });
		else this.facilitators[i] = f;
		this.save();
		return id;
	}

	toggleFacilitator(id: string) {
		const f = this.facilitator(id);
		if (f) f.active = !f.active;
		this.save();
	}

	deleteFacilitator(id: string): string | void {
		const n = this.facilitatorUse(id);
		if (n) return uses(n, 'the facilitator');
		this.facilitators = this.facilitators.filter((f) => f.id !== id);
		this.save();
	}
}

export const trainingStore = new TrainingStore();
