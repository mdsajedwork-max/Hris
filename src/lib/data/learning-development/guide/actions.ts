// What the demo guide does for real on the sample data (ld-demo-guide), one function per action step. Each returns an error to show,
// or nothing. The guide resets the sample data when it ends, so nothing here needs undoing.
import { addCalendarDays, todayIso } from '../../offboardingDates';
import { EMPLOYEES, employeeById } from '../employees';
import { attendanceStore } from '../attendance/store.svelte';
import { trainingStore } from '../training/store.svelte';
import { peopleFor } from '../role.svelte';
import { nextCode } from '../training/code';
import type { IltTraining } from '../training/types';
import { cycleStore } from '../tna/cycles.svelte';
import { validSupervisor, type Errors } from '../tna/cycle';
import { choosable, courseOptions, minimumFor, validateMdp } from '../tna/mdp';
import { courseKeyOf, dateError, pool } from '../tna/batches';
import { courseFeeLine } from '../tna/budget';
import { trainingOf } from '../tna/cycle';
import { lineKey } from '../tna/admin';
import { TNA_CATEGORIES, type Batch, type MdpLine } from '../tna/types';
import { attendedSessions } from '../attendance/rules';
import type { ElearningCourse } from '../training/types';
import { progressStore } from '../progress/store.svelte';
import { myEnrollments } from '../progress/learner';
import { leaderboard, pointsEarned } from '../progress/points';
import { blankDraft, fromDraft } from '../training/draft';
import { assignmentStore } from '../assignments/store.svelte';
import { certificateStore } from '../certificates/store.svelte';
import { engagementStore } from '../engagement/store.svelte';
import { balance } from '../engagement/rules';

/** Who the demo acts as, and what its actions made */
export interface GuideCtx {
	today: string;
	cycleId: string;
	employeeId: string;
	supervisorId: string;
	mdpId: string;
	courseKey?: string;
	batchId?: string;
	trainingId?: string;
	/** The journey (ld-full-journey-guide): who teaches, the e-learning course the employee takes, and the reward they redeem */
	trainerId: string;
	courseId?: string;
	giftId?: string;
}

export const nameOf = (id: string) => employeeById(id)?.name ?? id;
const first = (e: Errors | null) => (e ? Object.values(e)[0] : undefined);

/** The published cycle and its first employee with a Draft MDP and a valid supervisor; null when the sample has none */
export function demoContext(today = todayIso()): GuideCtx | null {
	const c = cycleStore.published;
	if (!c) return null;
	for (const e of EMPLOYEES) {
		const m = cycleStore.mdpOf(c.id, e.id);
		if (m?.status === 'draft' && validSupervisor(e, EMPLOYEES)) return { today, cycleId: c.id, employeeId: e.id, supervisorId: e.supervisorId!, mdpId: m.id, trainerId: peopleFor('trainer')[0] ?? '' };
	}
	return null;
}

const cycleOf = (x: GuideCtx) => cycleStore.byId(x.cycleId);
const mdpOf = (x: GuideCtx) => cycleStore.mdps.find((m) => m.id === x.mdpId);

/** The employee's MDP: what they would have filled (contact, each category up to its minimum); saved as a draft */
export function fillMdp(x: GuideCtx): string | void {
	const c = cycleOf(x);
	const m = mdpOf(x);
	const ctx = c && cycleStore.contextFor(c, x.employeeId, x.today);
	if (!c || !m || !ctx) return 'This MDP can’t be filled any more';
	const bad = validateMdp(m, ctx, false);
	let lines: MdpLine[] = m.lines.filter((l) => !bad[`line.${l.id}`]);
	for (const k of TNA_CATEGORIES) {
		if (k === 'Additional') continue;
		while (lines.filter((l) => l.category === k && l.status !== 'Rejected').length < minimumFor(c, ctx.who, ctx.done, { lines }, k)) {
			const o = choosable(c, ctx.who, ctx.done, { lines }, k).find((y) => !lines.some((l) => l.offeringId === y.id));
			if (!o) break;
			lines = [...lines, { id: `guide-${o.id}`, category: k, offeringId: o.id, source: 'Self', status: 'Proposed' }];
		}
	}
	const contact = { email: m.contact.email || `${x.employeeId.toLowerCase()}@company.example`, mobile: m.contact.mobile || '+8801700000000', qualification: m.contact.qualification || 'Graduate' };
	return first(cycleStore.saveDraft(m.id, { lines, contact }, x.today));
}

/** 1. The MDP filled, confirmed and submitted */
export const submitMdp = (x: GuideCtx): string | void => fillMdp(x) ?? first(cycleStore.submit(x.mdpId, x.employeeId, x.today, true));

/** 2. The supervisor approves every training and sends the MDP to HR */
export function approveAndSend(x: GuideCtx): string | void {
	if (!cycleStore.bulkApproveAndSend([x.mdpId], x.supervisorId, x.today)) return 'This MDP isn’t waiting for the supervisor';
}

/** 3. HR approves each training (an Additional one is kept as a new course), then the MDP */
export function hrApproveMdp(x: GuideCtx): string | void {
	const m = mdpOf(x);
	if (!m) return 'This MDP no longer exists';
	for (const l of m.lines.filter((y) => y.status === 'Supervisor Approved')) {
		const r = l.category === 'Additional' ? cycleStore.keepAsNewCourse(m.id, l.id) : cycleStore.hrDecideLine(m.id, l.id, 'approve');
		if (r) return r;
	}
	return cycleStore.hrApprove(m.id) ?? undefined;
}

/** The close date moves to today, so the cycle can be closed */
export const closeToday = (x: GuideCtx): string | void => first(cycleStore.updateCycle(x.cycleId, { closes: x.today }, x.today));

/** 4. The close date moves to today, then the cycle closes */
export const closeCycle = (x: GuideCtx): string | void => closeToday(x) ?? cycleStore.closeCycle(x.cycleId, x.today) ?? undefined;

/** The guide's batch for the employee's first approved catalogue course: big enough for everyone waiting, on the two days before
 *  today when the year allows (so attendance can be marked), with a trainer and venue */
function batchFor(x: GuideCtx) {
	const c = cycleOf(x);
	const line = mdpOf(x)?.lines.find((l) => l.status === 'HR Approved' && l.category !== 'Additional');
	if (!c || !line) return null;
	const key = courseKeyOf(c, line);
	let [startDate, endDate] = [addCalendarDays(x.today, -2), addCalendarDays(x.today, -1)];
	// Before today when the training period allows, so attendance can be marked; else its first two days
	if (dateError(c, startDate, endDate)) [startDate, endDate] = [trainingOf(c).from, addCalendarDays(trainingOf(c).from, 1)];
	const trainer = peopleFor('trainer')[0];
	return {
		c,
		key,
		title: lineKey(c, line).title,
		fields: {
			audience: { levels: [], clusters: [], locations: [], businesses: [] },
			startDate,
			endDate,
			delivery: 'in-person' as const,
			capacity: Math.max(1, pool(c, cycleStore.mdps, key).length),
			expenses: [courseFeeLine(`exp-${key}`, trainingStore.courses.find((k) => k.id === key)?.costPerHead ?? 1500)],
			// Who teaches it and where (ld-tna-admin-notices)
			trainer: trainer ? { source: 'internal' as const, id: trainer } : undefined,
			venue: 'Training Room 2'
		} satisfies Omit<Batch, 'id' | 'cycleId' | 'courseKey' | 'title' | 'placed' | 'waitlist'>
	};
}

/** What the add-batch form starts from while the guide asks the user to add the batch (ld-demo-guide-practice) */
export const prefill: { batch?: { courseKey: string; fields: NonNullable<ReturnType<typeof batchFor>>['fields'] } } = {};
export function prefillBatch(x: GuideCtx): string | void {
	const b = batchFor(x);
	if (!b) return 'No approved training to plan';
	prefill.batch = { courseKey: b.key, fields: b.fields };
}

/** 5. The guide's batch, added */
export function addBatch(x: GuideCtx): string | void {
	const b = batchFor(x);
	if (!b) return 'No approved training to plan';
	const r = cycleStore.addBatch(b.c.id, b.key, { title: b.title, ...b.fields });
	if (typeof r === 'object') return r.error;
	x.courseKey = b.key;
	x.batchId = r;
}

/** 6. The batch's live training, published with the placed people (a copy of a sample live training), linked to the batch */
export function createTraining(x: GuideCtx): string | void {
	const b = cycleStore.batches.find((y) => y.id === x.batchId);
	const tpl = trainingStore.trainings.find((t): t is IltTraining => t.kind === 'ilt' && t.status === 'published');
	if (!b || !tpl) return 'There is no batch or sample live training to start from';
	const o = cycleOf(x)?.offerings.find((y) => y.courseId === b.courseKey);
	const people = b.placed.map((ref) => cycleStore.mdps.find((m) => m.id === ref.split('/')[0])!.employeeId);
	const copy = JSON.parse(JSON.stringify(tpl)) as IltTraining;
	const id = trainingStore.create({
		...copy,
		code: nextCode('ilt', trainingStore.trainings),
		title: b.title,
		categoryId: o?.path.categoryId ?? copy.categoryId,
		subCategoryId: o?.path.subId ?? copy.subCategoryId,
		typeId: o?.typeId ?? copy.typeId,
		batchOf: undefined,
		sessionCount: 2,
		sessions: [b.startDate, b.endDate].map((date) => ({ ...copy.sessions[0], date })),
		recordings: [],
		audience: { chips: [{ kind: 'bulk', value: 'need', label: `Batch: ${b.title}`, ids: people }], excluded: [], startDate: b.startDate, endDate: b.endDate },
		participants: people,
		status: 'published'
	});
	cycleStore.linkTraining(b.id, id);
	cycleStore.syncBatch(id, people, true);
	x.trainingId = id;
}

/** 7. Everyone Present at every session; attendance completes them and their lines */
export function markPresent(x: GuideCtx): string | void {
	const t = x.trainingId ? trainingStore.byId(x.trainingId) : undefined;
	if (!t || t.kind !== 'ilt') return 'The batch has no live training yet';
	for (let i = 0; i < t.sessions.length; i++) attendanceStore.allPresent(t.id, i);
	cycleStore.refreshDelivery(x.today);
}

// --- Practice tasks (ld-demo-guide-practice): what each task's step prepares, does on Show me, and checks for done ---

const liveLines = (x: GuideCtx, k: string) => mdpOf(x)?.lines.filter((l) => l.category === k && l.status !== 'Rejected') ?? [];

/** The employee starts the Soft Skills task with none chosen */
export function clearSoftSkills(x: GuideCtx): string | void {
	const m = mdpOf(x);
	if (!m) return 'This MDP no longer exists';
	return first(cycleStore.saveDraft(m.id, { lines: m.lines.filter((l) => l.category !== 'Soft Skills') }, x.today));
}
export function addSoftSkills(x: GuideCtx): string | void {
	const c = cycleOf(x);
	const m = mdpOf(x);
	const ctx = c && cycleStore.contextFor(c, x.employeeId, x.today);
	if (!c || !m || !ctx) return 'This MDP can’t be filled any more';
	const o = choosable(c, ctx.who, ctx.done, m, 'Soft Skills')[0];
	if (!o) return 'No Soft Skills training is open to this employee';
	return first(cycleStore.saveDraft(m.id, { lines: [...m.lines, { id: `guide-${o.id}`, category: 'Soft Skills', offeringId: o.id, source: 'Self', status: 'Proposed' }] }, x.today));
}
export const softAdded = (x: GuideCtx) => liveLines(x, 'Soft Skills').length > 0;

/** The employee starts the course task with no course chosen */
export const clearCourses = (x: GuideCtx): string | void => first(cycleStore.saveDraft(x.mdpId, { courses: [] }, x.today));
export function addCourse(x: GuideCtx): string | void {
	const c = cycleOf(x);
	const who = c && cycleStore.contextFor(c, x.employeeId, x.today)?.who;
	const t = who && TNA_CATEGORIES.flatMap((k) => courseOptions(trainingStore.trainings, who, k).map((o) => ({ k, o }))).find(({ o }) => !o.participants.includes(x.employeeId));
	if (!t) return 'No e-learning course is open to this employee';
	return first(cycleStore.saveDraft(x.mdpId, { courses: [{ id: `guide-${t.o.id}`, category: t.k, trainingId: t.o.id }] }, x.today));
}
export const courseAdded = (x: GuideCtx) => !!mdpOf(x)?.courses?.length;

export const clustersOpen = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('view') === 'cluster';
export const submitted = (x: GuideCtx) => !!mdpOf(x) && mdpOf(x)!.status !== 'draft' && mdpOf(x)!.status !== 'returned';
export const sentToHr = (x: GuideCtx) => ['pending-hr', 'approved'].includes(mdpOf(x)?.status ?? '');
export const hrApproved = (x: GuideCtx) => mdpOf(x)?.status === 'approved';
export const cycleClosed = (x: GuideCtx) => cycleOf(x)?.status === 'closed';

/** The batch is done once the employee's course has one; the following steps use it */
export function batched(x: GuideCtx) {
	const key = prefill.batch?.courseKey ?? x.courseKey;
	const b = key ? cycleStore.batches.find((y) => y.cycleId === x.cycleId && y.courseKey === key) : undefined;
	if (!b) return false;
	if (x.batchId !== b.id) Object.assign(x, { courseKey: b.courseKey, batchId: b.id });
	return true;
}

/** The employee attended every session of the batch's training */
export function present(x: GuideCtx) {
	const t = x.trainingId ? trainingStore.byId(x.trainingId) : undefined;
	if (!t || t.kind !== 'ilt' || !t.sessions.length) return false;
	return attendedSessions(t, attendanceStore.sheets[t.id], x.employeeId).length === t.sessions.length;
}

// --- The journey's course: made from blank for one person, built by the trainer, taken lesson by lesson (ld-journey-guide-course-build)

const courseOf = (x: GuideCtx) => (x.courseId ? trainingStore.byId(x.courseId) : undefined) as ElearningCourse | undefined;
const cheapestGift = () => engagementStore.gifts.filter((g) => g.active && g.stock > 0).sort((a, b) => a.points - b.points)[0];

/** What the journey needs and the sample might lack, checked at the start: a trainer, a category to file the course in, and a reward */
export function ensureJourney(x: GuideCtx): string | void {
	engagementStore.load();
	assignmentStore.ensure();
	certificateStore.ensure();
	if (!x.trainerId) return 'The sample has no trainer';
	if (!trainingStore.trainings.some((t) => t.kind === 'elearning')) return 'The sample has no e-learning course to file the new one beside';
	if (!cheapestGift()) engagementStore.upsert('gifts', { id: '', name: 'Coffee voucher', description: 'One coffee on the house.', points: 50, stock: 10, active: true });
	x.giftId = cheapestGift()?.id;
}

/** The lessons the trainer adds, by fixed id so every step can find them */
export const LESSON = { video: 'gj-video', text: 'gj-text', quiz: 'gj-quiz', assignment: 'gj-assign' } as const;
const QUIZ_PASS = 60;

/** Admin: a new e-learning course from the editor's blank draft, offered to the demo employee alone (outside MDP and TNA), taught by
 *  the demo trainer, certificates after review, a final test, and enough points for the reward; saved as a Draft with no content */
export function courseShell(x: GuideCtx): string | void {
	if (courseOf(x)) return;
	const like = trainingStore.trainings.find((t) => t.kind === 'elearning' && t.status === 'published');
	if (!like) return 'There is no e-learning category to file the course in';
	const gift = x.giftId ? engagementStore.giftById(x.giftId) : undefined;
	const d = blankDraft();
	const e = employeeById(x.employeeId);
	Object.assign(d, {
		kind: 'elearning',
		code: nextCode('elearning', trainingStore.trainings),
		title: 'Pivot Tables in Practice',
		categoryId: like.categoryId,
		subCategoryId: like.subCategoryId,
		typeId: '',
		trainer: { source: 'internal', id: x.trainerId },
		audience: { chips: [{ kind: 'employee', value: x.employeeId, label: e?.name ?? x.employeeId }], excluded: [], startDate: x.today, endDate: addCalendarDays(x.today, 30) },
		certificateIssue: 'review',
		shortDesc: 'Build a month-end summary with a pivot table in ten minutes.',
		durationHours: 1,
		flags: { certificate: true, feedback: false, preAssessment: false, finalAssessment: true },
		assessment: { type: 'all-lessons', questions: 3, fullMark: 100, passPct: 60, minutes: 15, maxAttempts: 3, extraAttempts: true, showAnswers: false, verifyResults: false },
		points: (gift?.points ?? 0) + 50
	});
	const at = new Date().toISOString();
	x.courseId = trainingStore.create(fromDraft(d, { id: '', status: 'draft', history: [], updatedBy: '', updatedAt: at, participants: [] }));
}
export const shellMade = (x: GuideCtx) => !!courseOf(x);

const q = (id: string, text: string, options: string[], right = 0) => ({ id, type: 'single' as const, text, options: options.map((o, i) => ({ id: `${id}-${i}`, text: o })), correct: [`${id}-${right}`], marks: 1 });

/** Trainer: one module with a video, a text lesson, a quiz lesson still without questions (the user adds one), and an assignment
 *  with a document attached; then a three-question final-test bank */
export function fillContent(x: GuideCtx): string | void {
	const c = courseOf(x);
	if (!c) return 'The course has not been made yet';
	if (c.content.modules.length) return;
	trainingStore.editContent(
		c.id,
		(k) => {
			k.modules.push({
				id: 'gj-m1',
				title: 'Pivot tables',
				description: 'From raw rows to a summary that updates itself.',
				lessons: [
					{ id: LESSON.video, title: 'Watch: your first pivot table', details: 'Five minutes from a raw sheet to a summary.', video: { kind: 'link', url: '/ld-samples/flower.mp4' } },
					{ id: LESSON.text, title: 'Read: rows, columns and values', details: '', video: null, kind: 'text', body: 'A pivot table has three parts.\n\nRows: what you group by, such as region.\nColumns: what you compare, such as month.\nValues: what you add up, such as sales.\n\nChange the source data and press Refresh: the summary follows.' },
					{ id: LESSON.quiz, title: 'Check: pivot tables', details: '', video: null, kind: 'quiz', mustPass: false, quiz: { passPct: QUIZ_PASS, questions: [] } },
					{
						id: LESSON.assignment,
						title: 'Do it: your month-end summary',
						details: '',
						video: null,
						kind: 'assignment',
						mustPass: true,
						assignment: { instructions: 'Build a pivot table from your own month-end data using the cheat sheet, and describe what it showed you.\n\nWrite a short answer or upload a document.', answer: 'both', marks: 10, passMarks: 6 },
						attachments: [{ id: 'gj-doc', kind: 'link', name: 'Pivot table cheat sheet', url: '/ld-samples/excel-cheat-sheet.txt' }]
					}
				]
			});
			k.finalBank = [
				q('gj-f1', 'Which part of a pivot table holds what you add up?', ['Values', 'Rows', 'Filters']),
				q('gj-f2', 'The source data changed. What updates the pivot table?', ['Refresh', 'Undo', 'Freeze panes']),
				q('gj-f3', 'You want one row per region. Where does Region go?', ['Rows', 'Values', 'Columns'])
			];
		},
		'Module, four lessons and the final-test bank (guide)'
	);
}
export const contentFilled = (x: GuideCtx) => !!courseOf(x)?.content.modules.length;

const quizLesson = (x: GuideCtx) => courseOf(x)?.content.modules.flatMap((m) => m.lessons).find((l) => l.id === LESSON.quiz);
/** Trainer's turn: the quiz lesson has a question */
export const quizHasQuestion = (x: GuideCtx) => !!quizLesson(x)?.quiz?.questions.length;
export function addQuizQuestion(x: GuideCtx): string | void {
	const c = courseOf(x);
	if (!c || !quizLesson(x)) return 'The quiz lesson is not there yet';
	if (quizHasQuestion(x)) return;
	trainingStore.editContent(c.id, (k) => k.modules.flatMap((m) => m.lessons).find((l) => l.id === LESSON.quiz)!.quiz!.questions.push(q('gj-q1', 'Where do you drag a field to total it?', ['Values', 'Filters', 'Columns'])), 'Quiz question (guide)');
}

/** Trainer: sent to L&D for review (a trainer cannot publish) */
export const submitForReview = (x: GuideCtx): string | void => (courseOf(x) ? void trainingStore.setStatus(x.courseId!, 'pending') : 'The course has not been made yet');
export const inReview = (x: GuideCtx) => ['pending', 'published'].includes(courseOf(x)?.status ?? '');

/** Admin: published and launched; the single chip becomes the one participant and the invitation goes out */
export const publishLaunch = (x: GuideCtx): string | void => (courseOf(x) ? void trainingStore.setStatus(x.courseId!, 'published') : 'The course has not been made yet');
export const launched = (x: GuideCtx) => courseOf(x)?.status === 'published' && courseOf(x)!.participants.includes(x.employeeId);

/** Employee: a lesson watched or read */
export const watchVideo = (x: GuideCtx): string | void => void (x.courseId && progressStore.markLesson(x.courseId, x.employeeId, LESSON.video));
export const readText = (x: GuideCtx): string | void => void (x.courseId && progressStore.markLesson(x.courseId, x.employeeId, LESSON.text));
/** Employee's turn: the quiz taken (Show me answers it right) */
export const quizTaken = (x: GuideCtx) => !!x.courseId && !!progressStore.get(x.courseId, x.employeeId).checks?.[LESSON.quiz]?.taken;
export const takeQuiz = (x: GuideCtx): string | void => void (x.courseId && !quizTaken(x) && progressStore.recordCheck(x.courseId, x.employeeId, LESSON.quiz, 100, QUIZ_PASS));

/** The employee's e-learning course with the most ranked learners, for a leaderboard with a podium */
export function busiestBoard(x: GuideCtx) {
	const data = { trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today: x.today };
	return myEnrollments(data, x.employeeId)
		.filter((e) => e.t.kind === 'elearning')
		.map((e) => ({ id: e.t.id, n: leaderboard(data, e.t.id).length }))
		.sort((a, b) => b.n - a.n)[0]?.id ?? '';
}

/** The assignment the employee hands in */
export function assignmentOf(x: GuideCtx) {
	const l = courseOf(x)?.content.modules.flatMap((m) => m.lessons).find((y) => y.id === LESSON.assignment);
	return l && { lesson: l, key: l.id, marks: l.assignment?.marks };
}

const mySub = (x: GuideCtx) => {
	const a = assignmentOf(x);
	return a && x.courseId ? assignmentStore.latest(x.courseId, a.key, x.employeeId) : undefined;
};
/** Employee: the guide's assignment handed in */
export function submitAssignment(x: GuideCtx): string | void {
	const a = assignmentOf(x);
	if (!a || !x.courseId) return 'The course is not published yet';
	if (!mySub(x)) assignmentStore.submit(x.courseId, a.key, x.employeeId, 'I used a pivot table to build this month’s summary in ten minutes instead of an hour.', []);
}
export const assignmentSubmitted = (x: GuideCtx) => !!mySub(x);

/** Trainer: the assignment graded as passed */
export function gradeAssignment(x: GuideCtx): string | void {
	const s = mySub(x);
	if (!s) return 'Nothing handed in to grade';
	if (s.status === 'submitted') assignmentStore.grade(s.id, 'passed', assignmentOf(x)?.marks, 'Clear and practical. Passed.', x.trainerId);
}
export const assignmentGraded = (x: GuideCtx) => mySub(x)?.status === 'passed';
/** The submission the trainer opens */
export const submissionId = (x: GuideCtx) => mySub(x)?.id ?? '';
/** The player address of the assignment the employee hands in */
export const assignmentQuery = (x: GuideCtx) => `?lesson=${LESSON.assignment}`;

/** Employee: the final test taken with every answer right; completion puts the certificate in the review queue */
export function passFinal(x: GuideCtx): string | void {
	const c = courseOf(x);
	if (!c) return 'The course is not published yet';
	if (!progressStore.get(c.id, x.employeeId).attempts.some((a) => a.kind === 'final' && a.passed)) {
		const open = progressStore.startTest(c.id, x.employeeId, 'final');
		if (!open) return 'The final test is not open yet';
		progressStore.saveAnswers(c.id, x.employeeId, Object.fromEntries(open.qids.map((q) => [q, c.content.finalBank.find((b) => b.id === q)?.correct ?? []])));
		progressStore.submitTest(c.id, x.employeeId);
	}
	certificateStore.ensure();
}
export const courseCompleted = (x: GuideCtx) => !!x.courseId && progressStore.get(x.courseId, x.employeeId).status === 'completed';

const certOf = (x: GuideCtx) => certificateStore.certs.find((c) => c.trainingId === x.courseId && c.employeeId === x.employeeId);
/** Admin: the certificate released from the review queue */
export function releaseCert(x: GuideCtx): string | void {
	certificateStore.ensure();
	const c = certOf(x);
	if (!c) return 'No certificate is waiting yet';
	if (c.status === 'pending') certificateStore.release(c.id);
}
export const certIssued = (x: GuideCtx) => certOf(x)?.status === 'issued';

const myRedemption = (x: GuideCtx) => engagementStore.redemptions.find((r) => r.employeeId === x.employeeId && r.giftId === x.giftId);
/** Employee: the reward asked for with the points the course gave */
export function redeemGift(x: GuideCtx): string | void {
	engagementStore.load();
	if (myRedemption(x)) return;
	const data = { trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today: x.today };
	const available = balance(pointsEarned(myEnrollments(data, x.employeeId)), engagementStore.redemptions, x.employeeId).available;
	if (!x.giftId || !engagementStore.requestRedeem(x.employeeId, x.giftId, available)) return 'Not enough points for the reward yet';
}
export const giftRequested = (x: GuideCtx) => !!myRedemption(x);

/** Admin: the request approved; the points are spent and one is taken from stock */
export function approveGift(x: GuideCtx): string | void {
	const r = myRedemption(x);
	if (!r) return 'No request to approve';
	if (r.status === 'pending') return engagementStore.approve(r.id) || undefined;
}
export const giftApproved = (x: GuideCtx) => ['approved', 'fulfilled'].includes(myRedemption(x)?.status ?? '');
