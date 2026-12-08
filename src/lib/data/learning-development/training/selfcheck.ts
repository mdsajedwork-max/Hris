// Assert-based check of the pure training helpers. Run through Vite's SSR loader (see tasks.md).
import { attentionItems } from './attention';
import { codeTaken, nextCode } from './code';
import { applyAllDelivery, applyRowDelivery, blankDraft, fromDraft, resizeSessions, toDraft } from './draft';
import { batchCopy, batchesOf, canMove, timing } from './lifecycle';
import { myTrainings, scopeData, teachingRows } from '../teach/scope';
import { seedCatalogue, seedCategories, seedTrainings, titleSlug } from './seed';
import { placeErrors, recordingErrors, validatePublish, validateStep, validateSubmit } from './validation';
import { canAddRecording, canDeleteRecording, sessionEnded } from '../recordings/rules';
import { addCalendarDays, todayIso } from '../../offboardingDates';
import { advanceWeek, initialProgress, needsFinal } from '../progress/simulate';
import { canOpen, ldMenu } from '../menu';
import { attention, courseAnalytics, delta, monthly, enrolledFigures, enrollments, learnerProfile, personProfile, heroFigures, NO_FILTERS, peopleRows, statusSnapshot, toCsv } from '../progress/metrics';
import { progressKey, type Progress } from '../progress/types';
import { BATCH_QUERY, backfillBatches, batchRows, listBatches, outboxAttention, outboxFigures, recipientRows, renderEmail } from '../invitations';
import type { Session, SessionMode, Training } from './types';
import { certCode, certNumber, designFor, givesCertificate, issue, syncCertificates, verifyCertificate } from '../certificates/rules';
import { attachmentLabel, fileError, imageError, inAudience, isEveryone, itemErrors, libraryAttention, reach } from '../library/rules';
import { seedLibraryCategories, seedLibraryItems } from '../library/seed';
import { emptyAudience } from '../library/types';
import { cycle, held, trainingFigures, monthRows, parseAttendanceCsv, personRows, progressFromAttendance, templateCsv } from '../attendance/rules';
import type { AttendanceSheet } from '../attendance/types';
import { notStarted } from '../progress/types';
import { seedRequests, weekRequests } from '../requests/simulate';
import { breakdown, facetOf, filterPeople, monthOf, NO_FILTER, pageNumbers, pageOf, participantsOf, pickTree, sortPeople, typeRows, typesIn, uniquePeople, type Asker, type DemandLine } from '../requests/needs';
import type { InboxItem } from '../requests/types';
import { isOverdue } from '../progress/metrics';
import { blankQuestion, contentErrors, formatSeconds, questionErrors, retype, youtubeEmbed } from './content';
import { assign, assignLevels, designationRows, emptyRule, members, nameError, newGroupId, seedClusters, seedDesignations, seedLevels, type GroupRule } from '../tna/groups';
import { BUSINESSES, EMPLOYEES, LOCATIONS, SEED_ROSTER, employeeById, parseIds, resolveAudience, suggestChips, type Chip, type Employee } from '../employees';
import { attemptQuestions, attemptsLeft, drawQuestions, isCorrect, rulesOf, scoreAnswers, scoreAttempt, secondsLeft, testState } from '../progress/test';
import { balance, circularsFor, giftErrors, quoteOfDay, redeemBlock } from '../engagement/rules';
import { seedCirculars, seedQuotes } from '../engagement/seed';
import { leaderboard, learningKpi, pointsEarned, pointsLeaderboard } from '../progress/points';
import { findPending } from '../requests/types';
import { joinState, myTrainings as learnerTrainings, pastTrainings, trainingHistory, watchable } from '../progress/learner';
import { categoryOfSubject, defaultOf, fromLegacySession, placeOf, pointsOf, QUIZ_POINTS, TEST_POINTS } from './types';
import { actionCenter, browsable, courseRating, leftText, continueLearning, goLive, learnerFigures, learnerProgress, nextLesson } from '../progress/learner';
import type { ElearningCourse } from './types';
import { allows, canSee, reach as folderReach, removedIds, summary, whoOf } from './seenBy';
import type { Category } from './types';
import { catalogueCsv, changes, checks, kindCount, parseCatalogueCsv } from './catalogueDraft';
import { TrainingStore, trainingStore } from './store.svelte';
import { attendanceStore } from '../attendance/store.svelte';
import { progressStore } from '../progress/store.svelte';
import { cycleStore } from '../tna/cycles.svelte';
import { accessStore } from '../tna/access.svelte';
import { scopedEmployees, scopedMdps } from '../tna/scope';
import { resetLdSample } from '../sample';
import { addBatch as gAddBatch, addCourse as gAddCourse, addSoftSkills, approveAndSend, batched, clearCourses, clearSoftSkills, closeCycle as gCloseCycle, closeToday, courseAdded, createTraining, cycleClosed, demoContext, ensureJourney, courseShell, shellMade, fillContent, contentFilled, addQuizQuestion, quizHasQuestion, submitForReview, inReview, publishLaunch, launched, watchVideo, readText, takeQuiz, quizTaken, busiestBoard, submitAssignment, assignmentSubmitted, gradeAssignment, assignmentGraded, passFinal, courseCompleted, releaseCert, certIssued, redeemGift, giftRequested, approveGift, giftApproved, fillMdp, hrApproved as gHrApproved, hrApproveMdp, markPresent, prefill, prefillBatch, present, sentToHr, softAdded, submitMdp, submitted } from '../guide/actions';
import { requestStore } from '../requests/store.svelte';
import { TrainingForm } from './form.svelte';
import { peopleFor } from '../role.svelte';
import { eligible, eligibleFor, history, offeringFolders, offeringsOf } from '../tna/offerings';
import { defaultDates, defaultPeriod, defaultRules, isOpen, precheck, validateCycle, validSupervisor } from '../tna/cycle';
import { choosable, courseErrors, courseSkill, demandLines, snapshotFor, validateMdp, type MdpContext } from '../tna/mdp';
import type { Batch, Cycle, Mdp, MdpLine, TnaCategory } from '../tna/types';
import { actorRole, addBySupervisor, canHrApprove, canSend, decide, hodOf, hrQueue, isSupervisor, replace, resubmitReset, slaOf, teamOf, undo, waitingFor } from '../tna/approvals';
import { POPULAR as TNA_POPULAR, seedCycle, seedMdps } from '../tna/seed';
import { CycleStore } from '../tna/cycles.svelte';
import { ACTS, AS_LABEL, CARD, MAP_ACTS, MAP_STEPS, STEPS, textOf } from '../guide/steps';
import { digits, scoreLine, stepOf, UI } from '../guide/i18n';
import { certificateStore } from '../certificates/store.svelte';
import { defaultCycle, landing, legacyCycles, legacyNeeds, resolve, stageOf, stageOpen } from '../tna/workspace';
import { actualOf, budgetError, budgetLines, calendar, costPerHead, courseDemand, courseFeeLine, overAverage, overTotal, plannedOf, spend, warnings } from '../tna/budget';
import { addMonths, defaultTraining, trainingOf } from '../tna/cycle';
import { normaliseBatch, normaliseCycle } from '../tna/cycles.svelte';
import { acknowledgments, printedLines } from '../tna/mdp';
import { cycleBanner, decisionNotices, deferredFromLast } from '../tna/notices';
import { applySheet, diffSheet, parseTab, sampleSheet, type ParsedTab } from '../tna/masterSheet';
import { seedCatalogue as seedCatalogueMS } from './seed';
import { deliveryCsv, deliveryReminders, deliveryReport, outcomeOf, reviewsDue } from '../tna/delivery';
import { batchPrefill, belowMinimum, courseSummary, dateError, fill, pool, priority, type PoolLine } from '../tna/batches';
import { courseOptions, demandReport, export1, export2, filterRoster, heatmap, lineKey, NO_ADMIN_FILTER, pastSla, reportCsv, roster as rosterOf, tracker, type AdminFilter } from '../tna/admin';
import { groupStore } from '../tna/groups.svelte';
import { blockedAt, checkOf, leftBeforeFinal, myEnrollments, nothingLeft, satisfied, stepsOf } from '../progress/learner';

function assert(ok: unknown, msg: string) {
	if (!ok) throw new Error(`selfcheck: ${msg}`);
}

export function demo() {
	const trainings = seedTrainings();
	const categories = seedCategories();
	const ctx = { trainings, categories, today: '2026-10-08' };
	const y = new Date().getFullYear();
	const meta = { id: 'n', status: 'draft' as const, history: [], updatedBy: '', updatedAt: '', participants: [] };

	// Lifecycle
	assert(canMove('draft', 'pending') && !canMove('draft', 'published') && !canMove('draft', 'archived'), 'draft transitions');
	assert(canMove('pending', 'published') && canMove('pending', 'draft'), 'pending transitions');
	assert(canMove('published', 'archived') && canMove('archived', 'draft') && !canMove('published', 'draft'), 'published/archived transitions');

	// Codes
	assert(nextCode('elearning', trainings, y) === `CRS-${y}-042`, 'next course code');
	assert(nextCode('ilt', [], y) === `ILT-${y}-001`, 'first ILT code');
	assert(codeTaken(`crs-${y}-001`, trainings) && !codeTaken(`CRS-${y}-001`, trainings, 't-1'), 'code uniqueness');

	// Course step: basics, details and rules together
	const d = { ...blankDraft(), kind: 'elearning' as const, title: 'X', code: `CRS-${y}-001`, categoryId: 'cat-functional', subCategoryId: 'sub-fn-factory', typeId: 'type-fn-factory-5s-for-productivity-improvement' };
	assert(validateStep(d, 'course', ctx).code === 'Code already in use', 'duplicate code rejected');
	assert(validateStep({ ...d, subCategoryId: 'sub-it' }, 'course', ctx).subCategoryId, 'sub-category must belong to category');
	// Type (course-lister-type-required): required, and of the chosen sub-category
	assert(validateStep({ ...d, typeId: '' }, 'course', ctx).typeId === 'Choose a type of this sub-category', 'a missing type is rejected');
	assert(validateStep({ ...d, typeId: 'type-it-excel-essentials-basic-level' }, 'course', ctx).typeId, 'a type of another sub-category is rejected');
	assert(!validateStep(d, 'course', ctx).typeId, 'a type of the sub-category passes');
	assert(fromDraft(toDraft({ ...trainings[0], typeId: 'type-fn-factory-5s-for-productivity-improvement' }), meta).typeId === 'type-fn-factory-5s-for-productivity-improvement' && !('typeId' in fromDraft({ ...toDraft(trainings[0]), typeId: '' }, meta)), 'the type survives the form and an empty one is left out');
	const withExam = { ...d, flags: { ...d.flags, finalAssessment: true }, assessment: { ...d.assessment, passPct: 120 } };
	assert(validateStep(withExam, 'course', ctx)['assessment.passPct'], 'pass mark > 100 rejected');
	assert(validateStep({ ...withExam, assessment: { ...withExam.assessment, passPct: 0.5 } }, 'course', ctx)['assessment.passPct'], 'pass mark < 1 rejected');
	assert(!validateStep({ ...withExam, flags: d.flags }, 'course', ctx)['assessment.passPct'], 'no rules without assessment');
	assert(!('assessment' in fromDraft({ ...withExam, flags: d.flags }, meta)), 'assessment not stored when off');
	assert(validateStep({ ...d, visibility: { mode: 'selected', orgIds: [] } }, 'course', ctx).visibility, 'selected needs an org');
	assert(validateStep({ ...d, visibility: { mode: 'private', orgIds: ['a', 'b'] } }, 'course', ctx).visibility, 'private needs exactly one org');

	// Session rows
	const rows: Session[] = [{ date: '2026-01-01', start: '09:00', delivery: { mode: 'in-person' as const, venue: 'A' } }];
	const grown = resizeSessions(rows, 3);
	assert(grown.length === 3 && grown[0] === rows[0] && grown[2].date === '', 'resize grows and keeps rows');
	assert(resizeSessions(grown, 1)[0] === rows[0] && resizeSessions(grown, 1).length === 1, 'resize shrinks');
	const ilt = toDraft(trainings.find((t) => t.id === 't-8')!);
	assert(validateSubmit(ilt, { ...ctx, editingId: 't-8' })['sessions.1.date'], 'live training needs a date per session');

	// Trainer
	assert(validateStep(d, 'trainer', ctx).trainer === 'Choose a trainer', 'trainer required');
	assert(!validateStep({ ...d, trainer: { source: 'internal', id: 'E1001' } }, 'trainer', ctx).trainer, 'trainer chosen');

	// People: union without duplicates, unticked stay out, unknown IDs reported
	const sales: Chip = { kind: 'department', value: 'Sales', label: 'Sales' };
	const salesCount = EMPLOYEES.filter((e) => e.department === 'Sales').length;
	assert(resolveAudience([sales, { kind: 'employee', value: 'E1003', label: 'Rahim' }], []).length === salesCount, 'person in group not counted twice');
	assert(resolveAudience([sales], ['E1003']).length === salesCount - 1, 'unticked person left out');
	assert(!resolveAudience([sales, { kind: 'employee', value: 'E1003', label: 'Rahim' }], ['E1003']).includes('E1003'), 'unticked stays out despite own chip');
	const parsed = parseIds('EmployeeID\nE1001, E1002;e1003\nX9999 E1001');
	assert(parsed.found.join() === 'E1001,E1002,E1003' && parsed.unknown.join() === 'X9999', 'parse IDs, dedupe, skip header, report unknown');
	assert(suggestChips('sal').some((c) => c.kind === 'department' && c.value === 'Sales'), 'suggest a department');
	assert(suggestChips('E1001')[0]?.value === 'E1001', 'suggest a person by ID');

	// Start and finish dates, and mandatory with nobody
	const win = (startDate: string, endDate: string, chips: Chip[] = []) => ({ ...d, audience: { chips, excluded: [], startDate, endDate } });
	assert(validateStep(win('2026-01-01', '2026-01-05'), 'people', ctx).endDate, 'past finish date rejected');
	assert(validateStep(win('2026-11-10', '2026-11-01'), 'people', ctx).endDate, 'finish before start rejected');
	const noDates = validateStep(win('', '', [sales]), 'people', ctx);
	assert(noDates.startDate && noDates.endDate, 'people need start and finish dates');
	assert(!Object.keys(validateStep(win('2026-11-01', '2026-11-30', [sales]), 'people', ctx)).length, 'valid window');
	const lesson = { id: 'l', title: 'L', details: '', video: { kind: 'link' as const, url: 'https://x.test/v.mp4' } };
	const content = { modules: [{ id: 'm', title: 'M', description: '', lessons: [lesson] }], finalBank: [] };
	const ready = { ...d, code: 'NEW-1', trainer: { source: 'internal' as const, id: 'E1001' }, shortDesc: 'x', content };
	assert(validatePublish({ ...ready, mandatory: true }, ctx).people, 'mandatory needs people');
	assert(!Object.keys(validatePublish({ ...ready, mandatory: false }, ctx)).length, 'optional may publish with nobody');

	// Attention: pending, incomplete drafts, and a live mandatory training with nobody
	const att = attentionItems([...trainings, { ...trainings[0], id: 'x', participants: [] }], ctx);
	assert(att.filter((a) => a.kind === 'pending').length === 1, 'pending attention');
	assert(att.some((a) => a.kind === 'incomplete' && a.trainingId === 't-4'), 'incomplete draft attention');
	assert(att.some((a) => a.kind === 'nopeople' && a.trainingId === 'x') && !att.some((a) => a.kind === 'nopeople' && a.trainingId === 't-1'), 'nobody-assigned attention');

	// Course content: question rules, the publish rule, YouTube links
	const q = blankQuestion('single');
	assert(questionErrors(q).text && questionErrors(q).correct === 'Mark the correct answer', 'blank single question errors');
	q.text = 'Q';
	q.options.forEach((o, i) => (o.text = `O${i}`));
	q.correct = [q.options[0].id];
	assert(!Object.keys(questionErrors(q)).length, 'valid single question');
	assert(questionErrors({ ...q, correct: q.options.map((o) => o.id) }).correct, 'single allows one answer only');
	assert(!questionErrors({ ...q, type: 'multi', correct: q.options.map((o) => o.id) }).correct, 'multi allows several');
	const tfq = retype(q, 'truefalse');
	assert(tfq.options.map((o) => o.text).join() === 'True,False' && !tfq.correct.length, 'true/false resets options');
	assert(validatePublish({ ...ready, mandatory: false, content: undefined }, ctx).content, 'publish blocked without content');
	const exam = { flags: { ...d.flags, finalAssessment: true }, assessment: { ...d.assessment, questions: 20 } };
	assert(contentErrors({ ...exam, content: { ...content, finalBank: [q] } }).some((m) => m.includes('1 of 20')), 'short final bank blocks');
	assert(!contentErrors({ ...exam, content: { ...content, finalBank: Array(20).fill(q) } }).length, 'full bank passes');
	assert(!contentErrors(trainings[0] as Parameters<typeof contentErrors>[0]).length, 'seeded course is ready');
	assert(youtubeEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1') === 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', 'youtube watch link');
	assert(youtubeEmbed('https://youtu.be/dQw4w9WgXcQ')?.endsWith('dQw4w9WgXcQ') && !youtubeEmbed('https://x.test/v.mp4'), 'youtu.be link, plain link');
	assert(formatSeconds(180) === '3:00' && formatSeconds(3725) === '1:02:05', 'durations');

	// Learning Overview: simulated progress and metrics
	const today = todayIso();
	const sim = () => {
		const records: Record<string, Progress> = {};
		for (const t of trainings.filter((x) => x.status === 'published' || x.status === 'archived')) for (const e of t.participants) records[progressKey(t.id, e)] = initialProgress(t, e, today);
		return records;
	};
	const records = sim();
	assert(JSON.stringify(records) === JSON.stringify(sim()), 'progress is deterministic');
	const data = { trainings, records, employees: EMPLOYEES, today };
	const all = enrollments(data);
	assert(all.length === trainings.reduce((n, t) => n + (t.status === 'published' || t.status === 'archived' ? t.participants.length : 0), 0), 'one enrollment per participant');
	assert(all.every((x) => x.p.status !== 'completed' || (x.p.pct === 100 && (!needsFinal(x.t) || x.p.attempts.some((a) => a.kind === 'final' && a.passed)))), 'completed = 100% with a passing final');
	assert(all.every((x) => x.p.status !== 'not-started' || x.p.pct === 0), 'not started = 0%');
	const course1 = trainings[0];
	const late = { trainings: trainings.map((t) => (t.id === course1.id ? { ...t, audience: { ...t.audience, endDate: '2000-01-01' } } : t)), records, employees: EMPLOYEES, today };
	const lateCount = enrollments(late).filter((x) => x.t.id === course1.id && x.p.status !== 'completed').length;
	assert(heroFigures(late).overdue >= lateCount && (lateCount === 0 || attention(late).some((r) => r.kind === 'overdue' && r.trainingId === course1.id)), 'overdue counted and flagged');
	const h = heroFigures(data);
	// Monthly series (ld-overview-redesign): 12 months ending with today's, completion within 0-100, deltas
	{
		const ms = monthly(data);
		assert(ms.length === 12 && ms[11].month === data.today.slice(0, 7) && ms.every((x) => x.completionPct >= 0 && x.completionPct <= 100), 'monthly: 12 months up to today');
		assert(ms[11].enrolled === new Set(enrollments(data).filter((x) => (x.t.audience.startDate || x.p.startedAt || data.today) <= data.today).map((x) => x.e.id)).size, 'monthly: enrolled this month');
		assert(delta([1, 3]) === 2 && delta([null, 3]) === null && delta([5]) === null, 'delta of the last two months');
	}
	const finalsAll = all.flatMap((x) => x.p.attempts.filter((a) => a.kind === 'final'));
	assert(h.passRate === null ? !finalsAll.length : Math.abs(h.passRate - (finalsAll.filter((a) => a.passed).length / finalsAll.length) * 100) < 1e-9, 'pass rate');
	const ca = courseAnalytics(data, course1.id);
	assert(ca?.exam && ca.exam.passed + ca.exam.failed === ca.exam.attempts && ca.exam.bands.reduce((a, b) => a + b, 0) === ca.exam.attempts, 'course analytics add up');
	assert(!ca?.exam?.hardest.length || ca.exam.hardest.every((r, i, xs) => i === 0 || xs[i - 1].rate <= r.rate), 'hardest sorted ascending');
	const salesRows = peopleRows(data, { ...NO_FILTERS, department: 'Sales' });
	assert(salesRows.every((r) => r.e.department === 'Sales' && r.enrolled > 0), 'people filter by department');
	assert(peopleRows(data, { ...NO_FILTERS, department: 'Sales', status: 'completed' }).every((r) => r.completed > 0), 'filters combine');
	assert(toCsv(['a', 'b'], [['x,y', 'say "hi"'], [1, null]]) === 'a,b\r\n"x,y","say ""hi"""\r\n1,', 'csv quoting');
	let week = { ...records };
	for (let w = 1; w <= 4; w++) {
		const next: Record<string, Progress> = {};
		for (const [k, p] of Object.entries(week)) next[k] = advanceWeek(trainings.find((t) => t.id === p.trainingId)!, p, w, today);
		assert(Object.entries(next).every(([k, p]) => p.pct >= week[k].pct && (week[k].status !== 'completed' || p.status === 'completed')), 'a week never goes backwards');
		week = next;
	}
	assert(statusSnapshot({ ...data, records: week }).completed >= statusSnapshot(data).completed, 'completion does not drop');

	// Invitations: rendering, backfill, outbox figures, attention
	const ilt8 = { ...trainings.find((t) => t.id === 't-6')! } as Training;
	const rendered = renderEmail('Hi {{name}}, {{course}} {{start}}-{{due}}\n{{sessions}} {{unknown}}', ilt8, { name: 'Mitu Das' });
	assert(rendered.startsWith('Hi Mitu Das, Factory Administration') && rendered.includes('{{unknown}}'), 'placeholders filled, unknown kept');
	assert(rendered.split('\n').filter((l) => l.startsWith('•')).length === (ilt8.kind === 'ilt' ? ilt8.sessions.length : 0), 'one line per session');
	assert(!renderEmail('{{sessions}}', trainings[0]).length, 'no sessions line for e-learning');
	const batches = backfillBatches(trainings);
	assert(batches.length === trainings.filter((t) => (t.status === 'published' || t.status === 'archived') && t.participants.length).length, 'one backfilled batch per launched training with people');
	const snap = batches[0];
	const edited = trainings.map((t) => (t.id === snap.trainingId ? { ...t, email: { subject: 'Changed', body: 'x' } } : t));
	assert(snap.email.subject !== 'Changed' && backfillBatches(edited)[0].email.subject === 'Changed', 'batch keeps its own email snapshot');
	const brows = batchRows(batches, trainings, records, today);
	const figs = outboxFigures(brows);
	assert(figs.sent === figs.mandatory + figs.optional && figs.notStarted === brows.reduce((n, r) => n + r.notStarted.length, 0), 'outbox figures add up');
	assert(brows.every((r) => r.notStarted.every((id) => (records[progressKey(r.b.trainingId, id)]?.status ?? 'not-started') === 'not-started')), 'not started means no progress yet');
	const old = brows.find((r) => r.notStarted.length);
	if (old) assert(outboxAttention([{ ...old, ageDays: 20 }], today).some((a) => a.title === `${old.notStarted.length} not started after 20 days`), 'slow starters flagged');
	assert(!outboxAttention(brows.map((r) => ({ ...r, notStarted: [] })), today).length, 'nothing flagged when everyone started');
	const remindedBatch = { ...snap, reminders: [{ at: today, recipients: snap.recipients.slice(0, 1) }] };
	const rr = recipientRows(remindedBatch, records, EMPLOYEES);
	assert(rr[0].reminders === 1 && rr.slice(1).every((x) => x.reminders === 0), 'reminder counts per recipient');

	// Invitations list: send numbering, tabs, filters, search by person, sort
	const resend = { ...snap, id: 'inv-resend', sentAt: '2099-01-01T00:00:00Z' };
	const two = batchRows([snap, resend], trainings, records, today);
	assert(two.find((r) => r.b.id === snap.id)!.sendIndex === 1 && two.find((r) => r.b.id === 'inv-resend')!.sendIndex === 2 && two.every((r) => r.sendCount === 2), 'send N of M by sent date');
	const lAll = listBatches(brows, BATCH_QUERY, EMPLOYEES);
	assert(lAll.rows.length === brows.length && lAll.counts.behind + lAll.counts.done === lAll.counts.all, 'behind and done split all');
	const lBehind = listBatches(brows, { ...BATCH_QUERY, tab: 'behind' }, EMPLOYEES);
	assert(lBehind.rows.every((r) => r.notStarted.length) && lBehind.counts.all === lAll.counts.all, 'behind tab; counts ignore the tab');
	assert(listBatches(brows, { ...BATCH_QUERY, kind: 'optional' }, EMPLOYEES).rows.every((r) => !r.b.mandatory), 'kind filter');
	assert(listBatches(brows.map((r, i) => ({ ...r, ageDays: i ? 40 : 5 })), { ...BATCH_QUERY, since: 30 }, EMPLOYEES).rows.length === 1, 'sent within 30 days');
	const person = employeeById(snap.recipients[0])!;
	const byPerson = listBatches(brows, { ...BATCH_QUERY, q: person.name.toUpperCase() }, EMPLOYEES).rows;
	assert(byPerson.length > 0 && byPerson.every((r) => r.b.recipients.includes(person.id) || r.t.title.toLowerCase().includes(person.name.toLowerCase())), 'search by recipient name');
	const byNs = listBatches(brows, { ...BATCH_QUERY, sort: 'notStarted' }, EMPLOYEES).rows;
	assert(byNs.every((r, i) => !i || byNs[i - 1].notStarted.length >= r.notStarted.length), 'sort by not started, most first');

	// Certificates: who gets one, numbering, codes, verification, designs
	const certTrainings = trainings.map((t) => (t.id === 't-1' ? { ...t, certificateIssue: 'auto' as const } : t.id === 't-6' ? { ...t, certificateIssue: 'review' as const } : t));
	const s1 = syncCertificates(certTrainings, categories, records, [], 0, 'L&D Admin');
	const completedCert = enrollments({ ...data, trainings: certTrainings }).filter((x) => givesCertificate(x.t) && x.p.status === 'completed');
	assert(s1.added.length === completedCert.length, 'one certificate per completed enrollment on a certificate training');
	assert(s1.added.every((c) => (certTrainings.find((t) => t.id === c.trainingId)!.certificateIssue === 'auto' ? c.status === 'issued' && !!c.code && c.number.startsWith('CERT-') : c.status === 'pending' && !c.number)), 'auto issues, review waits');
	assert(!syncCertificates(certTrainings, categories, records, s1.added, s1.seq, 'x').added.length, 'no duplicates on a second sync');
	const issuedOne = s1.added.find((c) => c.status === 'issued');
	assert(issuedOne && s1.added.some((c) => c.status === 'pending'), 'sample data has both issued and pending certificates');
	if (issuedOne) {
		assert(certCode(issuedOne) === issuedOne.code && verifyCertificate(issuedOne.number, s1.added).kind === 'valid', 'valid by number');
		assert(verifyCertificate(issuedOne.code!.toLowerCase(), s1.added).kind === 'valid', 'valid by code');
		assert(verifyCertificate(issuedOne.number, [{ ...issuedOne, employeeId: 'E9999' }]).kind === 'altered', 'altered record detected');
		const re = issue({ ...issuedOne, replaced: [issuedOne.number] }, 999, today);
		const v = verifyCertificate(issuedOne.number, [re]);
		assert(v.kind === 'replaced' && v.by === re.number, 'old number verifies as replaced');
		assert(verifyCertificate(issuedOne.number, [{ ...issuedOne, status: 'revoked' }]).kind === 'revoked', 'revoked reported');
	}
	assert(verifyCertificate('CERT-0000-00000', s1.added).kind === 'notfound', 'not found');
	const pend = s1.added.find((c) => c.status === 'pending');
	if (pend) assert(verifyCertificate(pend.id, s1.added).kind === 'notfound', 'pending is not verifiable');
	const lead = { ...certTrainings[0], categoryId: 'cat-common' };
	assert(designFor(lead, categories) === 'modern' && designFor({ ...lead, certificateDesign: 'minimal' }, categories) === 'minimal', 'training design overrides category');
	assert(certNumber(7, '2026-10-08') === 'CERT-2026-00007', 'number format');

	// Knowledge Library: audience union, reach, uploads, required fields, attention
	const salesAud = { departments: ['Sales'], categories: [], designations: [] };
	assert(inAudience({ department: 'Sales', category: 'Worker', designation: 'Operator' }, salesAud) && !inAudience({ department: 'IT', category: 'Worker', designation: 'Operator' }, salesAud), 'department match');
	assert(inAudience({ department: 'IT', category: 'Worker', designation: 'Manager' }, { ...salesAud, designations: ['Manager'] }), 'union across kinds');
	assert(reach(emptyAudience(), EMPLOYEES) === EMPLOYEES.length && isEveryone(emptyAudience()), 'empty means everyone');
	const union = { departments: ['Sales'], categories: [], designations: ['Manager'] };
	assert(reach(union, EMPLOYEES) === EMPLOYEES.filter((e) => e.department === 'Sales' || e.designation === 'Manager').length, 'reach counts each person once');
	assert(fileError({ name: 'a.zip', type: 'application/zip', size: 10 }) === 'PDF, Word or PowerPoint only', 'zip rejected');
	assert(fileError({ name: 'a.pdf', type: 'application/pdf', size: 40 * 1024 * 1024 }) === 'Files up to 25 MB', 'large file rejected');
	assert(!fileError({ name: 'deck.pptx', type: '', size: 1000 }), 'pptx accepted by extension');
	assert(imageError({ type: 'image/gif', size: 1 }) && !imageError({ type: 'image/png', size: 1 }), 'image type check');
	const libCats = seedLibraryCategories();
	const blankItem = { title: '', shortDesc: '', description: '', categoryId: '', audience: emptyAudience(), attachMode: 'link' as const, linkUrl: 'nope' };
	const ie = itemErrors(blankItem, libCats, false);
	assert(ie.title && ie.shortDesc && ie.categoryId && ie.attachment, 'required fields and link checked');
	assert(!Object.keys(itemErrors({ ...blankItem, title: 'T', shortDesc: 'S', categoryId: libCats[0].id, attachMode: 'none' }, libCats, false)).length, 'valid item without attachment');
	assert(itemErrors({ ...blankItem, title: 'T', shortDesc: 'S', categoryId: libCats[0].id, attachMode: 'file' }, libCats, false).attachment === 'Choose a file', 'file mode needs a file');
	const libAtt = libraryAttention(seedLibraryItems());
	assert(libAtt.filter((a) => a.kind === 'draft').length === 2 && libAtt.some((a) => a.kind === 'noattachment' && a.itemId === 'li-5'), 'drafts and missing attachment flagged');
	assert(libAtt.filter((a) => a.kind === 'everyone').every((a) => seedLibraryItems().find((i) => i.id === a.itemId)!.status === 'published'), 'everyone flag only when published');
	assert(attachmentLabel(null) === 'None' && attachmentLabel({ kind: 'link', url: 'x' }) === 'Link' && attachmentLabel({ kind: 'file', fileId: 'f', name: 'a.pdf', size: 1, mime: 'application/pdf' }) === 'PDF', 'attachment labels');

	// Attendance: held sessions, cycle, progress from attendance, CSV upload, hours report
	const iltBase = trainings.find((t) => t.kind === 'ilt' && t.status === 'published')! as Extract<Training, { kind: 'ilt' }>;
	const live2: Extract<Training, { kind: 'ilt' }> = {
		...iltBase,
		id: 'att-1',
		participants: ['E1004', 'E1005', 'E1006'],
		sessionCount: 2,
		sessionHours: 3,
		trainer: { source: 'external', id: 'fac-3' },
		sessions: [
			{ date: '2026-10-01', start: '09:00', delivery: { mode: 'in-person' as const, venue: 'Hall' } },
			{ date: '2026-10-05', start: '09:00', delivery: { mode: 'in-person' as const, venue: 'Hall' } },
			{ date: '2099-01-01', start: '09:00', delivery: { mode: 'in-person' as const, venue: 'Hall' } }
		]
	};
	const day = '2026-10-08';
	assert(held(live2, day).join() === '0,1', 'only past sessions are held');
	assert(cycle(undefined) === 'present' && cycle('present') === 'late' && cycle('late') === 'absent' && cycle('absent') === null, 'cell cycle');
	const sheet: AttendanceSheet = { trainingId: 'att-1', marks: { '0': { E1004: 'present', E1005: 'late', E1006: 'absent' }, '1': { E1004: 'late' } } };
	const base0 = notStarted('att-1', 'E1004');
	const p4 = progressFromAttendance(live2, sheet, 'E1004', base0);
	assert(p4.attended === 2 && p4.status === 'completed' && p4.pct === 100 && p4.completedAt === '2026-10-05', 'present and late count; completed at last session');
	const p5 = progressFromAttendance(live2, sheet, 'E1005', notStarted('att-1', 'E1005'));
	assert(p5.attended === 1 && p5.status === 'in-progress' && p5.pct === 50, 'one of two sessions');
	assert(progressFromAttendance(live2, sheet, 'E1006', notStarted('att-1', 'E1006')).status === 'not-started', 'absent does not count');
	const assessedT = { ...live2, assessed: true };
	const noResult = progressFromAttendance(assessedT, sheet, 'E1004', base0);
	assert(noResult.status === 'in-progress' && noResult.pct === 100 && progressFromAttendance(assessedT, { ...sheet, results: { E1004: 'fail' } }, 'E1004', base0).status === 'in-progress', 'assessed: full attendance without a Pass stays in progress');
	assert(progressFromAttendance(assessedT, { ...sheet, results: { E1004: 'pass' } }, 'E1004', base0).status === 'completed', 'assessed: a Pass completes it');
	const csv = parseAttendanceCsv('Employee ID,Session,Status\nE1004,1,present\ne1005,2,L\nE9999,1,present\nE1006,3,present\nE1006,1,maybe\nE1006,9,present', live2, day);
	assert(csv.rows.length === 2 && csv.rows[1].empId === 'E1005' && csv.rows[1].mark === 'late', 'valid rows parsed');
	assert(csv.problems.map((p) => p.reason.split(' (')[0]).join('|') === 'Not a participant|Session not held yet|Unknown status|No such session', 'problems reported');
	assert(templateCsv(live2, day).split('\r\n').length === 1 + 2 * 3, 'template: participants x held sessions');
	const months = monthRows([live2], { 'att-1': sheet }, day);
	assert(months.length === 1 && months[0].sessions === 2 && months[0].attendees === 2 && months[0].externalHours === 3 * 3 && months[0].internalHours === 0, 'hours by month, external trainer');
	const ppl = personRows([live2], { 'att-1': sheet }, EMPLOYEES);
	assert(ppl[0].e.id === 'E1004' && ppl[0].hours === 6 && ppl.length === 2, 'hours by person');

	// Responses: deterministic seed, no mandatory declines, personal finish dates
	const seedA = seedRequests(trainings, records, EMPLOYEES, today);
	assert(JSON.stringify(seedA) === JSON.stringify(seedRequests(trainings, records, EMPLOYEES, today)), 'requests seed is deterministic');
	assert(Object.keys(seedA).join() === 'items' && seedA.items.some((i) => i.kind === 'rsvp') && seedA.items.some((i) => i.kind === 'enrol'), 'seed has inbox items only: RSVPs and enrollment requests');
	const weekA = weekRequests(1, trainings, records, EMPLOYEES, seedA, today);
	assert(Object.keys(weekA).join() === 'items' && JSON.stringify(weekA) === JSON.stringify(weekRequests(1, trainings, records, EMPLOYEES, seedA, today)), 'a simulated week is deterministic and brings inbox items only');
	const allRsvps = [...seedA.items, ...weekRequests(1, trainings, records, EMPLOYEES, seedA, today).items].filter((i) => i.kind === 'rsvp');
	assert(allRsvps.every((i) => i.rsvp?.answer !== 'decline' || !trainings.find((t) => t.id === i.trainingId)!.mandatory), 'no decline on a mandatory training');
	assert(seedA.items.filter((i) => i.kind === 'enrol').every((i) => !trainings.find((t) => t.id === i.trainingId)!.participants.includes(i.employeeId)), 'enrollment requests come from non-participants');
	const fromNeed = new TrainingForm(undefined, false, 'elearning', { title: 'Excel', objective: 'o', people: { label: 'Requested: Excel', ids: ['E1004', 'E1005'] } });
	assert(fromNeed.draft.audience.chips.length === 1 && fromNeed.draft.audience.chips[0].kind === 'bulk' && fromNeed.draft.audience.chips[0].ids?.join() === 'E1004,E1005', 'a need pre-picks its requesters as one bulk pick');
	const fromType = new TrainingForm(undefined, false, 'elearning', { title: 'Advanced Excel', objective: '', place: { categoryId: 'cat-common', subCategoryId: 'sub-it', typeId: 'type-it-microsoft-excel-advance-level' } });
	assert(fromType.draft.categoryId === 'cat-common' && fromType.draft.subCategoryId === 'sub-it' && fromType.draft.typeId === 'type-it-microsoft-excel-advance-level' && fromType.draft.title === 'Advanced Excel', 'planning from a Type starts the training in its folder');
	const fromSlot = new TrainingForm(undefined, false, 'ilt', { title: 'Advanced Excel', objective: '', window: { startDate: '2027-03-01', endDate: '2027-03-31' } });
	assert(fromSlot.draft.kind === 'ilt' && fromSlot.draft.audience.startDate === '2027-03-01' && fromSlot.draft.audience.endDate === '2027-03-31' && !fromSlot.dirty, "a slot's dates start the form, which is not dirty");
	// Demand (ld-tna-cycle-mdp): folder tree, roll-ups, filters, breakdowns, sorting, pages, and 5,000 people / 25,000 lines
	{
		const cats = seedCategories();
		const emp = (id: string) => EMPLOYEES.find((x) => x.id === id)!;
		const line = (typeId: string, employeeId: string, at = '2026-10-01', e = emp(employeeId), note?: string): DemandLine => ({ employeeId, typeId, at, e, ...(note ? { note } : {}) });
		const tree = pickTree([line('type-it-microsoft-excel-advance-level', 'E1004', '2026-09-02', { ...emp('E1004'), department: 'Moved' }, 'first'), line('type-it-excel-essentials-basic-level', 'E1004', '2026-09-10'), line('type-it-microsoft-excel-advance-level', 'E1005'), line('type-it-microsoft-excel-advance-level', 'E1004', '2026-09-20'), line('type-gone', 'E1007')], cats);
		const all = { q: '', dept: '', min: 0 };
		assert(tree.length === 1 && tree[0].id === 'cat-common' && tree[0].subs.length === 1 && tree[0].subs[0].types.length === 2, 'lines on Types outside the folders are left out; only folders with lines');
		const adv = tree[0].subs[0].types.find((t) => t.id === 'type-it-microsoft-excel-advance-level')!;
		const e1004 = adv.people.find((p) => p.e.id === 'E1004')!;
		assert(adv.people.length === 2 && e1004.at === '2026-09-02' && e1004.e.department === 'Moved' && e1004.note === 'first', 'each person once per Type, from their earliest line, as recorded on the MDP');
		const inSub = uniquePeople(typeRows(typesIn(tree[0].subs[0]), all));
		assert(inSub.length === 2 && inSub.find((p) => p.e.id === 'E1004')?.at === '2026-09-02' && uniquePeople(typeRows(typesIn(tree[0]), all)).length === 2, 'someone who chose two Types counts once in the Subject and the Category');
		assert(typeRows(typesIn(tree[0]), { ...all, min: 2 }).map((t) => t.id).join() === 'type-it-microsoft-excel-advance-level', 'the people filter keeps Types with enough people');
		assert(typeRows(typesIn(tree[0]), { ...all, q: 'excel' }).length === 2 && typeRows(typesIn(tree[0]), { ...all, q: 'E1005' }).every((t) => t.shown.every((p) => p.e.id === 'E1005')), 'search matches the path, or a person by ID');

		const mk = (id: string, name: string, department: string, at: string): Asker => ({ e: { ...EMPLOYEES[0], id, name, department }, at });
		const folks = [mk('A1', 'Ann', 'Sales', '2026-08-03'), mk('B2', 'Bob', 'Finance', '2026-09-01'), mk('C3', 'Cy', 'Sales', '2026-08-20'), mk('D4', 'Di', 'IT', '2026-09-09')];
		const who = (id: string) => ({ level: id === 'A1' || id === 'B2' ? 'mid' : null, cluster: 'sales' });
		const f = { ...NO_FILTER, dept: 'Sales', level: 'mid' };
		assert(filterPeople(folks, f, who).map((p) => p.e.id).join() === 'A1', 'facets combine');
		const placed = folks.map((p, i) => ({ ...p, e: { ...p.e, business: i % 2 ? 'Foods' : 'Beverages', location: 'Plant A' } }));
		assert(filterPeople(placed, { ...NO_FILTER, business: 'Foods' }, who).every((p) => p.e.business === 'Foods') && filterPeople(placed, { ...NO_FILTER, business: 'Foods' }, who).length === 2 && breakdown(placed, (p) => facetOf(p, 'location', who)).map((x) => x.key).join() === 'Plant A', 'business and location filter and break down');
		assert(filterPeople(folks, f, who, 'dept').map((p) => p.e.id).join() === 'A1,B2', 'a breakdown counts against the other filters only');
		assert(breakdown(folks, (p) => facetOf(p, 'level', who)).map((x) => `${x.key}:${x.count}`).join() === '-:2,mid:2' && breakdown(folks, monthOf, 'key').map((x) => x.key).join() === '2026-08,2026-09', 'breakdowns by count; months ticked in date order');
		assert(sortPeople(folks, 'date')[0].e.id === 'A1' && sortPeople(folks, 'name').map((p) => p.e.name).join() === 'Ann,Bob,Cy,Di' && sortPeople(folks, 'dept')[0].e.department === 'Finance', 'sort by date ticked, name and department');
		const pg = pageOf(Array.from({ length: 912 }, (_, i) => i), 2);
		assert(pg.items.length === 25 && pg.from === 26 && pg.to === 50 && pg.pages === 37 && pageOf([], 3).from === 0 && pageOf([1, 2], 9).page === 1, 'pages of 25, clamped');
		assert(pageNumbers(5, 37).join() === '1,…,4,5,6,…,37' && pageNumbers(1, 3).join() === '1,2,3', 'compact page numbers');

		const staff: Employee[] = Array.from({ length: 5000 }, (_, i) => ({ ...EMPLOYEES[0], id: `S${i}`, name: `Person ${i}`, department: `Dept ${i % 12}` }));
		const bigCats: Category[] = Array.from({ length: 12 }, (_, c) => ({
			id: `C${c}`,
			name: `Cat ${c}`,
			active: true,
			certificateDesign: 'classic' as const,
			subs: Array.from({ length: 5 }, (_, s) => ({ id: `C${c}S${s}`, name: `Sub ${c}.${s}`, active: true, types: Array.from({ length: 5 }, (_, t) => ({ id: `C${c}S${s}T${t}`, name: `Type ${c}.${s}.${t}`, active: true, courseId: `K${c}S${s}T${t}` })) }))
		}));
		const typeIds = bigCats.flatMap((c) => c.subs.flatMap((s) => s.types.map((t) => t.id)));
		const ticks: DemandLine[] = Array.from({ length: 25000 }, (_, i) => {
			const who = staff[(i * 7919) % 5000];
			return { employeeId: who.id, typeId: typeIds[i % 300], at: `2026-${String(8 + (i % 3)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`, e: who };
		});
		const big = pickTree(ticks, bigCats);
		const bigTypes = big.flatMap((c) => typesIn(c));
		const pairs = new Set(ticks.map((t) => `${t.typeId}|${t.employeeId}`)).size;
		assert(bigTypes.length === 300 && bigTypes.reduce((n, t) => n + t.people.length, 0) === pairs, 'at size: every Type counted, each person once per Type');
		const expect = new Map<string, Set<string>>();
		for (const t of ticks) for (const k of [t.typeId.split('S')[0], t.typeId.split('T')[0]]) expect.set(k, (expect.get(k) ?? new Set()).add(t.employeeId));
		assert(big.every((c) => uniquePeople(typeRows(typesIn(c), all)).length === expect.get(c.id)!.size && c.subs.every((s) => uniquePeople(typeRows(s.types, all)).length === expect.get(s.id)!.size)), 'at size: each Subject and Category counts each person once');
		const top = typeRows(bigTypes, all)[0];
		assert(breakdown(top.people, (p) => p.e.department).reduce((n, x) => n + x.count, 0) === top.people.length && pageOf(top.people, 3).items.length <= 25, 'at size: breakdowns add up, pages stay bounded');
		assert(typeRows(bigTypes, { ...all, dept: 'Dept 3' }).every((t) => t.shown.every((p) => p.e.department === 'Dept 3')) && typeRows(bigTypes, { ...all, min: 10000 }).length === 0, 'at size: department recounts, the people filter hides small Types');
	}
	const lateOne = enrollments(late).find((x) => x.t.id === course1.id && x.p.status !== 'completed');
	if (lateOne) assert(isOverdue(lateOne, today) && !isOverdue({ ...lateOne, p: { ...lateOne.p, endDate: '2999-01-01' } }, today), 'a personal finish date clears overdue');

	// Learner progress (D4): pct with and without a final, completion gates, going live, actions by due date
	const c1 = trainings.find((t) => t.id === 't-1') as ElearningCourse;
	const ls = c1.content.modules.flatMap((m) => m.lessons);
	const m1 = c1.content.modules[0];
	const now = '2026-10-11T09:00:00.000Z';
	const fresh = notStarted(c1.id, 'E1004');
	assert(learnerProgress(c1, fresh, now).status === 'not-started' && learnerProgress(c1, fresh, now).pct === 0, 'nothing done: not started');
	const oneDone = learnerProgress(c1, { ...fresh, done: { [ls[0].id]: now } }, now);
	assert(oneDone.status === 'in-progress' && oneDone.pct === Math.round((90 * 1) / ls.length) && oneDone.startedAt === now, 'lessons are 90% with a final');
	const noFinal = { ...c1, flags: { ...c1.flags, finalAssessment: false, feedback: false } };
	assert(learnerProgress(noFinal, { ...fresh, done: { [ls[0].id]: now } }, now).pct === Math.round(100 / ls.length), 'lessons are 100% without a final');
	const allDone = Object.fromEntries(ls.map((l) => [l.id, now]));
	const passAttempt = { kind: 'final' as const, at: now, marks: 18, total: 20, passed: true, answers: {} };
	assert(learnerProgress(c1, { ...fresh, done: allDone, attempts: [passAttempt], feedback: { rating: 5, comment: '', at: now } }, now).status === 'in-progress', 'blocked by the module quiz');
	const quizOk = { [m1.id]: { best: 100, passed: true } };
	assert(learnerProgress(c1, { ...fresh, done: allDone, quizzes: quizOk, feedback: { rating: 5, comment: '', at: now } }, now).pct === 90, 'blocked by the final test, lessons at 90%');
	const noFb = learnerProgress(c1, { ...fresh, done: allDone, quizzes: quizOk, attempts: [passAttempt] }, now);
	assert(noFb.status === 'in-progress' && noFb.pct === 99, 'blocked by mandatory feedback');
	const full = learnerProgress(c1, { ...fresh, done: allDone, quizzes: quizOk, attempts: [passAttempt], feedback: { rating: 4, comment: 'ok', at: now } }, now);
	assert(full.status === 'completed' && full.pct === 100 && full.completedAt === now && full.lessonsDone === ls.length, 'completed when everything is done');
	const sim1 = { ...fresh, status: 'in-progress' as const, pct: 50, lessonsDone: 1, startedAt: '2026-10-01' };
	const lived = goLive(c1, sim1, now);
	assert(lived.live && Object.keys(lived.done).join() === ls[0].id && nextLesson(c1, lived)?.l.id === ls[1].id, 'going live keeps the simulated lessons in order');
	assert(nextLesson(c1, { ...lived, last: { lessonId: ls[1].id, seconds: 130, at: now } })?.seconds === 130, 'resume where left off');

	// Lesson checks (ld-lesson-types-followups): Must pass vs taking it is enough, assignments submitted vs graded, gating
	{
		const q = { passPct: 70, questions: [{ id: 'q', type: 'truefalse' as const, text: 'x', options: [], correct: [], marks: 1 }] };
		const brief = { instructions: 'Do it', answer: 'text' as const, marks: 10, passMarks: 6 };
		const L = (id: string, extra: object) => ({ id, title: id, details: '', video: null, ...extra });
		const lessons = [L('a', { followUp: { kind: 'quiz', mustPass: true, quiz: q } }), L('b', { kind: 'text', body: 'Read' }), L('c', { kind: 'assignment', mustPass: true, assignment: brief })];
		const cc = { ...noFinal, content: { modules: [{ id: 'm', title: 'M', description: '', lessons }], finalBank: [] } } as ElearningCourse;
		const base = { ...fresh, checks: {} };
		const r = (taken: boolean, passed: boolean) => ({ taken, passed, at: now });
		assert(blockedAt(cc, base) === 0, 'a lesson with an untaken follow-up blocks what follows');
		const watched = { ...base, done: { a: now } };
		assert(blockedAt(cc, watched) === 0 && !satisfied(checkOf(lessons[0])!, watched), 'watching alone does not unlock: the follow-up must be taken');
		assert(blockedAt(cc, { ...watched, checks: { 'a:f': r(true, false) } }) === 0, 'Must pass: a failed try keeps it blocked');
		const passedA = { ...watched, checks: { 'a:f': r(true, true) } };
		assert(blockedAt(cc, passedA) === 2, 'passed: next lessons open up to the assignment lesson');
		const optional = { ...cc, content: { ...cc.content, modules: [{ ...cc.content.modules[0], lessons: [L('a', { followUp: { kind: 'quiz', mustPass: false, quiz: q } }), lessons[1]] }] } } as ElearningCourse;
		assert(blockedAt(optional, { ...watched, checks: { 'a:f': r(true, false) } }) === -1, 'Taking it is enough: a failed try unlocks Next');
		const submitted = { ...passedA, done: { a: now, b: now }, checks: { ...passedA.checks, c: r(true, false) } };
		assert(blockedAt(cc, submitted) === -1, 'a submitted assignment unlocks Next while it waits to be graded');
		const sp = learnerProgress(cc, submitted, now);
		assert(sp.status === 'in-progress' && sp.pct < 100 && !nothingLeft(leftBeforeFinal(cc, submitted)), 'a Must-pass assignment counts only once graded as passed');
		assert(learnerProgress(cc, { ...submitted, checks: { ...submitted.checks, c: r(true, true) } }, now).status === 'completed', 'graded as passed: the course completes');
		assert(stepsOf(cc, base).length === 4, 'steps: each lesson plus the follow-up');
	}
	const mine = [
		{ t: { ...c1, id: 'a' }, e: EMPLOYEES[3], p: { ...fresh, trainingId: 'a', endDate: '2026-12-01' } },
		{ t: { ...c1, id: 'b' }, e: EMPLOYEES[3], p: { ...lived, trainingId: 'b', endDate: '2026-10-20', last: { lessonId: ls[1].id, seconds: 5, at: now } } },
		{ t: { ...c1, id: 'c' }, e: EMPLOYEES[3], p: { ...full, trainingId: 'c' } }
	];
	const acts = actionCenter(mine, '2026-10-11');
	assert(acts.map((a) => a.trainingId).join() === 'b,a' && acts[0].kind === 'resume' && acts[1].kind === 'start', 'actions by due date, completed left out');
	assert(continueLearning(mine)?.t.id === 'b', 'continue the course in progress');
	const lfigs = learnerFigures(mine, [], acts.length);
	assert(lfigs.assigned === 3 && lfigs.completed === 1 && lfigs.ongoing === 1 && lfigs.notStarted === 1 && lfigs.passed === 1 && lfigs.pending === 2, 'learner figures');

	// Scoring (D5, D6): exact match on multi-choice, skipped when unanswered, marks weighted
	const qs = [
		{ ...blankQuestion('single'), id: 'q1', marks: 1, options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], correct: ['a'] },
		{ ...blankQuestion('multi'), id: 'q2', marks: 2, options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }, { id: 'c', text: 'C' }], correct: ['a', 'c'] },
		{ ...blankQuestion('truefalse'), id: 'q3', marks: 1 }
	];
	assert(isCorrect(qs[1], ['c', 'a']) && !isCorrect(qs[1], ['a']) && !isCorrect(qs[1], ['a', 'b', 'c']), 'multi-choice needs exactly the correct set');
	const sc = scoreAnswers(qs, { q1: ['a'], q2: ['a'] });
	assert(sc.marks === 1 && sc.total === 4 && sc.pct === 25 && sc.outcomes.q2 === 'wrong' && sc.outcomes.q3 === 'skipped', 'marks, % and outcomes');
	assert(leftText({ lessons: 2, quizzes: 1 }) === '2 lessons and 1 quiz left' && leftText({ lessons: 0, quizzes: 2 }) === '2 quizzes left', 'what is left before the final');
	const rated = { a: { ...fresh, feedback: { rating: 4, comment: '', at: now } }, b: { ...fresh, employeeId: 'E1005', feedback: { rating: 5, comment: '', at: now } } };
	assert(courseRating(rated, c1.id)?.avg === 4.5 && courseRating(rated, c1.id)?.n === 2 && courseRating(rated, 'none') === null, 'average rating');

	// Test engine (D6): seeded draw, shuffled options, scaled marks, attempts and extra attempts, states, clock
	const tc = { ...c1, assessment: { ...c1.assessment!, questions: 5, fullMark: 50, passPct: 60, minutes: 10, maxAttempts: 2, extraAttempts: true, showAnswers: true } };
	const d1 = drawQuestions(tc, 'E1004', 'final', 1);
	assert(d1.length === 5 && new Set(d1).size === 5 && d1.join() === drawQuestions(tc, 'E1004', 'final', 1).join(), 'draw is the configured count, no repeats, repeatable');
	assert(d1.join() !== drawQuestions(tc, 'E1004', 'final', 2).join(), 'next attempt draws differently');
	const aq = attemptQuestions(tc, 'E1004', 'final', 1, d1);
	assert(aq.length === 5 && aq.every((q) => q.options.length === tc.content.finalBank.find((b) => b.id === q.id)!.options.length), 'options shuffled, none lost');
	const rightAll = Object.fromEntries(aq.map((q) => [q.id, q.correct]));
	const fAtt = scoreAttempt(tc, 'final', d1, rightAll, now);
	assert(fAtt.total === 50 && fAtt.marks === 50 && fAtt.passed && Object.values(fAtt.answers).every((o) => o === 'correct') && fAtt.picked === rightAll, 'all right: full mark, passed, picks kept');
	const fAtt0 = scoreAttempt(tc, 'final', d1, {}, now);
	assert(fAtt0.marks === 0 && !fAtt0.passed && Object.values(fAtt0.answers).every((o) => o === 'skipped'), 'nothing answered: skipped, failed');
	const fReady = { ...fresh, done: allDone, quizzes: quizOk };
	assert(testState(tc, fresh, 'final').state === 'locked' && testState(tc, fReady, 'final').state === 'available', 'final locked until lessons and quizzes are done');
	const twoFails = { ...fReady, attempts: [fAtt0, fAtt0] };
	assert(attemptsLeft(tc, twoFails, 'final') === 0 && testState(tc, twoFails, 'final').state === 'exhausted', 'no attempts left');
	assert(attemptsLeft(tc, { ...twoFails, extraAttempts: 1 }, 'final') === 1 && testState(tc, { ...twoFails, extraAttempts: 1 }, 'final').state === 'available', 'an approved request gives one more');
	assert(testState(tc, { ...fReady, attempts: [fAtt] }, 'final').state === 'passed', 'passed');
	assert(rulesOf({ ...tc, assessment: undefined }).maxAttempts === 1 && rulesOf({ ...tc, assessment: undefined }).questions === tc.content.finalBank.length, 'defaults without rules');
	const t0 = Date.parse(now);
	assert(secondsLeft(tc, { startedAt: now }, t0 + 4 * 60_000) === 360 && secondsLeft(tc, { startedAt: now }, t0 + 11 * 60_000) === 0, 'clock counts from the saved start');

	// Points, KPI and leaderboard (D7)
	const pc = { ...c1, points: 150 };
	const doneThisYear = { t: pc, e: EMPLOYEES[3], p: { ...full, live: true as const, completedAt: '2026-05-01' } };
	const doneLastYear = { t: { ...pc, id: 'old', points: undefined, audience: { ...pc.audience, startDate: '2025-02-01' } }, e: EMPLOYEES[3], p: { ...full, live: true as const, trainingId: 'old', startedAt: '2025-01-10', quizzes: { [m1.id]: { best: 100, passed: true, passedAt: '2024-12-20' } }, attempts: [{ ...passAttempt, at: '2025-02-01' }], completedAt: '2025-03-01' } };
	const halfway = { t: { ...pc, id: 'half', audience: { ...pc.audience, startDate: '2026-09-01' } }, e: EMPLOYEES[3], p: { ...fresh, live: true as const, trainingId: 'half', status: 'in-progress' as const, pct: 50, attempts: [{ ...passAttempt, kind: 'pre' as const }] } };
	assert(pointsEarned([doneThisYear]) === 10 + 50 + 150 && pointsEarned([halfway]) === 0, 'quiz + final + completion; a pre-assessment gives none');
	assert(pointsEarned([doneThisYear, doneLastYear, halfway]) === 370 && pointsEarned([doneLastYear], '2025') === 150 && pointsEarned([doneLastYear], '2024') === 10, 'points dated when earned, across a year boundary');
	const kpi = learningKpi([doneThisYear, doneLastYear, halfway], '2026-10-11');
	assert(kpi.yearPoints === 210 && kpi.allPoints === 370 && kpi.allPct === 83 && kpi.year === '2026', 'KPI: this year and all time');
	const q3 = { a: { best: 90, passed: true }, b: { best: 80, passed: true }, c: { best: 70, passed: true } };
	assert(pointsEarned([{ t: { ...c1, points: undefined }, e: EMPLOYEES[3], p: { ...full, live: true as const, quizzes: q3 } }]) === 180, '3 quizzes, final and a 100-point course: 180');
	const failAtt = { ...passAttempt, marks: 4, passed: false };
	assert(pointsEarned([{ t: c1, e: EMPLOYEES[3], p: { ...fresh, live: true as const, attempts: [failAtt, failAtt, passAttempt, passAttempt] } }]) === TEST_POINTS, 'a final pass counts once');
	assert(pointsEarned([{ t: c1, e: EMPLOYEES[3], p: { ...fresh, live: true as const, startedAt: '2026-02-01', quizzes: { [m1.id]: { best: 100, passed: true } } } }], '2026') === QUIZ_POINTS, 'a quiz without a date counts when the course started');
	const iltT = trainings.find((t) => t.kind === 'ilt')!;
	assert(pointsEarned([{ t: iltT, e: EMPLOYEES[3], p: { ...notStarted(iltT.id, 'E1004'), status: 'completed', pct: 100, attended: 3, completedAt: now } }]) === 0, 'live trainings give none');
	const quizCount = c1.content.modules.filter((m) => m.quiz?.questions.length).length;
	const simDone = { ...fresh, status: 'completed' as const, pct: 100, lessonsDone: ls.length, startedAt: '2026-01-05', completedAt: '2026-02-01' };
	assert(pointsEarned([{ t: c1, e: EMPLOYEES[3], p: simDone }]) === quizCount * QUIZ_POINTS + pointsOf(c1), 'a simulated record counts the quizzes of finished modules');
	const plData = { trainings: [{ ...pc, participants: ['E1004', 'E1005', 'E1006', 'E1007'], status: 'published' as const }], employees: EMPLOYEES, today, records: {
		[`${pc.id}:E1004`]: doneThisYear.p,
		[`${pc.id}:E1005`]: { ...fresh, live: true as const, employeeId: 'E1005', attempts: [passAttempt] },
		[`${pc.id}:E1006`]: { ...fresh, live: true as const, employeeId: 'E1006', attempts: [passAttempt] },
		[`${pc.id}:E1007`]: { ...fresh, live: true as const, employeeId: 'E1007' }
	} };
	const pl = pointsLeaderboard(plData);
	const tied = ['E1005', 'E1006'].sort((x, y) => employeeById(x, EMPLOYEES)!.name.localeCompare(employeeById(y, EMPLOYEES)!.name));
	assert(pl.map((r) => r.employeeId).join() === ['E1004', ...tied].join() && pl[0].points === 210 && pl[2].rank === 3, 'points leaderboard: highest first, ties by name, nobody with 0');
	const dept = employeeById('E1006', EMPLOYEES)!.department;
	const plDept = pointsLeaderboard(plData, { department: dept });
	assert(plDept[0]?.rank === 1 && plDept.every((r) => r.department === dept), 'department filter ranks from 1');
	assert(pointsLeaderboard(plData, { year: '2026' }).length === 3 && !pointsLeaderboard(plData, { year: '2025' }).length, 'by year');
	const lbData = { trainings: [{ ...pc, participants: ['E1004', 'E1005', 'E1006'], status: 'published' as const }], employees: EMPLOYEES, today, records: {
		[`${pc.id}:E1004`]: { ...fresh, attempts: [{ ...passAttempt, marks: 14 }], completedAt: '2026-10-02' },
		[`${pc.id}:E1005`]: { ...fresh, employeeId: 'E1005', attempts: [{ ...passAttempt, marks: 18 }, { ...passAttempt, marks: 12 }] },
		[`${pc.id}:E1006`]: { ...fresh, employeeId: 'E1006', attempts: [{ ...passAttempt, marks: 14 }], completedAt: '2026-10-01' }
	} };
	const lb = leaderboard(lbData, pc.id);
	assert(lb.map((r) => r.employeeId).join() === 'E1005,E1006,E1004' && lb[0].score === 90 && lb[2].rank === 3, 'leaderboard by best score, earlier completion on a tie');

	// Admin search and learner profile (ld-admin-people-profiles)
	const someone = peopleRows(data, NO_FILTERS)[0].e;
	const part = someone.name.slice(1, 4).toUpperCase();
	const byName = peopleRows(data, { ...NO_FILTERS, q: part });
	assert(byName.some((r) => r.e.id === someone.id) && byName.every((r) => r.e.name.toLowerCase().includes(part.toLowerCase()) || r.e.id.toLowerCase().includes(part.toLowerCase())), 'search by name, any case');
	const byId = peopleRows(data, { ...NO_FILTERS, q: 'e10', department: 'Sales' });
	assert(byId.length > 0 && byId.every((r) => r.e.department === 'Sales' && r.e.id.includes('E10')), 'search by ID with a filter');
	assert(!peopleRows(data, { ...NO_FILTERS, q: 'zzzz' }).length, 'no match');
	const lp = learnerProfile(plData, 'E1004')!;
	assert(lp.figures.enrolled === 1 && lp.figures.completed === 1 && lp.figures.yearPoints === 210 && lp.figures.rank === pl[0].rank && lp.rows[0].points === 210 && lp.figures.attendanceRate === null, 'profile figures and rank match the leaderboard');
	const lpNone = learnerProfile(plData, 'E1008')!;
	assert(lpNone.figures.enrolled === 0 && lpNone.figures.avgPct === null && lpNone.figures.passRate === null && lpNone.figures.rank === null && !lpNone.rows.length, 'nobody enrolled: zeros and dashes');
	assert(learnerProfile(plData, 'nobody') === null, 'unknown employee');
	assert(!canOpen('trainer', '/learning-development/people/E1001') && canOpen('admin', '/learning-development/people/E1001') && !canOpen('trainer', '/learning-development/people') && canOpen('trainer', '/learning-development/overview'), 'profiles are admin only');

	// Learner requests: one pending per course and kind; Browse shows optional, published, open courses the person is not in
	const req = (kind: InboxItem['kind'], decided = false, extraAttempt = false): InboxItem => ({ id: kind, kind, employeeId: 'E1004', trainingId: 't-1', at: now, ...(extraAttempt ? { extraAttempt: true as const } : {}), ...(decided ? { decision: { outcome: 'approved' as const, by: 'x', at: now } } : {}) });
	assert(!!findPending([req('extend-batch')], 'extend-batch', 't-1', 'E1004') && !findPending([req('extend-batch', true)], 'extend-batch', 't-1', 'E1004'), 'a decided request no longer blocks a new one');
	assert(!findPending([req('extend-assessment')], 'extend-assessment', 't-1', 'E1004', true) && !!findPending([req('extend-assessment', false, true)], 'extend-assessment', 't-1', 'E1004', true), 'attempt and date requests are separate');
	const opt = { ...c1, id: 'opt', mandatory: false, status: 'published' as const, participants: ['E1005'], audience: { ...c1.audience, endDate: '2026-12-31' } };
	const br = browsable([opt, { ...opt, id: 'mand', mandatory: true }, { ...opt, id: 'ended', audience: { ...opt.audience, endDate: '2026-01-01' } }, { ...opt, id: 'draft', status: 'draft' as const }], 'E1004', '2026-10-11');
	assert(br.map((t) => t.id).join() === 'opt' && !browsable([opt], 'E1005', '2026-10-11').length, 'browse: optional, published, open, not already in');
	assert(!browsable([opt], 'E1004', '2026-10-11', (t) => t.id !== 'opt').length, 'browse: a course its folders hide is left out');

	// Trainer scope (D8): only trainings this person teaches as an internal trainer; timing of a window
	const tA = { ...c1, id: 'tA', trainer: { source: 'internal' as const, id: 'E2001' } };
	const tB = { ...c1, id: 'tB', trainer: { source: 'internal' as const, id: 'E2002' } };
	const tX = { ...c1, id: 'tX', trainer: { source: 'external' as const, id: 'E2001' } };
	assert(myTrainings([tA, tB, tX], 'E2001').map((t) => t.id).join() === 'tA', 'only own internal trainings');
	assert(scopeData({ ...data, trainings: [tA, tB] }, 'E2002').trainings.map((t) => t.id).join() === 'tB', 'analytics data scoped');
	const tRows = teachingRows({ ...data, trainings: [{ ...tA, status: 'draft' as const }] }, 'E2001');
	assert(tRows.length === 1 && tRows[0].enrolled === 0 && tRows[0].avgScore === null, 'a draft is listed with no figures');
	const tWin = (startDate: string, endDate: string) => ({ ...c1, status: 'published' as const, audience: { ...c1.audience, startDate, endDate } });
	assert(timing(tWin('2026-11-01', '2026-12-01'), '2026-10-11') === 'upcoming' && timing(tWin('2026-10-01', '2026-10-31'), '2026-10-11') === 'running' && timing(tWin('2026-09-01', '2026-09-30'), '2026-10-11') === 'ended', 'timing by window');
	assert(timing({ ...tWin('2026-10-01', '2026-12-01'), status: 'archived' }, '2026-10-11') === 'ended', 'archived counts as ended');

	// New batch (D9): same content and rules, Batch n title, no people or dates, linked to the first course
	const orig = { ...c1, status: 'archived' as const, participants: ['E1004'], audience: { ...c1.audience, startDate: '2026-01-01', endDate: '2026-02-01' } };
	const b2 = batchCopy(orig, [orig], 'CRS-2026-099');
	assert(b2.title === `${c1.title} · Batch 2` && b2.code === 'CRS-2026-099' && b2.status === 'draft' && !b2.participants.length && !b2.audience.startDate && b2.batchOf === orig.id, 'batch copy rules');
	assert(b2.kind === 'elearning' && JSON.stringify(b2.content) === JSON.stringify(c1.content) && b2.trainer?.id === c1.trainer?.id, 'content and trainer kept');
	const b3 = batchCopy({ ...b2, id: 'b2' }, [orig, { ...b2, id: 'b2' }], 'CRS-2026-100');
	assert(b3.title === `${c1.title} · Batch 3` && b3.batchOf === orig.id && batchesOf(orig, [orig, { ...b2, id: 'b2' }]).length === 2, 'batches numbered from the first course');
	assert(orig.participants.length === 1 && orig.status === 'archived', 'original untouched');

	// Result verification (D11): a pending pass completes nothing until verified; the test waits
	const vc = { ...tc, assessment: { ...tc.assessment, verifyResults: true } };
	const pendingAtt = scoreAttempt(vc, 'final', d1, rightAll, now);
	assert(pendingAtt.verified === false && scoreAttempt(tc, 'final', d1, rightAll, now).verified === undefined && scoreAttempt(vc, 'pre', d1, rightAll, now).verified === undefined, 'only final attempts on verifying courses wait');
	const waiting = { ...fReady, attempts: [pendingAtt], feedback: { rating: 5, comment: '', at: now } };
	assert(learnerProgress(vc, waiting, now).status === 'in-progress' && testState(vc, waiting, 'final').state === 'pending', 'pending result: not complete, test waits');
	assert(learnerProgress(vc, { ...waiting, attempts: [{ ...pendingAtt, verified: true }] }, now).status === 'completed', 'verified: complete');

	// Engagement (D10): held and spent points, the redeem check, targeted circulars, the daily quote
	const reds = [
		{ id: 'r1', employeeId: 'E1004', giftId: 'g', points: 100, at: now, status: 'approved' as const },
		{ id: 'r2', employeeId: 'E1004', giftId: 'g', points: 50, at: now, status: 'pending' as const },
		{ id: 'r3', employeeId: 'E1004', giftId: 'g', points: 70, at: now, status: 'rejected' as const },
		{ id: 'r4', employeeId: 'E1005', giftId: 'g', points: 500, at: now, status: 'approved' as const }
	];
	const bal = balance(230, reds, 'E1004');
	assert(bal.redeemed === 100 && bal.held === 50 && bal.available === 80, 'spent and held points; rejected released; others not counted');
	const gift = { id: 'g', name: 'Mug', description: '', stock: 3, points: 150, active: true };
	assert(redeemBlock(gift, 80) === 'Needs 70 more points' && redeemBlock({ ...gift, stock: 0 }, 999) === 'Out of stock' && redeemBlock(gift, 150) === '' && redeemBlock({ ...gift, active: false }, 999) === 'Not available', 'redeem check');
	assert(Object.keys(giftErrors({ name: ' ', stock: -1, points: 0 })).length === 3 && !Object.keys(giftErrors({ name: 'x', stock: 0, points: 1 })).length, 'gift rules');
	const cirs = seedCirculars('2026-10-11');
	const salesE = EMPLOYEES.find((e) => e.department === 'Sales')!;
	const finE = EMPLOYEES.find((e) => e.department === 'Finance')!;
	assert(circularsFor(salesE, cirs).some((c) => c.id === 'cir-2') && !circularsFor(finE, cirs).some((c) => c.id === 'cir-2') && circularsFor(finE, cirs).some((c) => c.id === 'cir-1'), 'circulars by audience');
	assert(quoteOfDay(seedQuotes(), '2026-10-11')?.id === quoteOfDay(seedQuotes(), '2026-10-11')?.id && !quoteOfDay([], '2026-10-11'), 'one quote a day');

	// Delivery (ld-training-delivery): old sessions in person, online needs a link, join window, trainings by next session, email line
	assert(fromLegacySession({ date: '2026-10-12', start: '10:00', venue: 'Room 1' }).delivery.mode === 'in-person', 'old sessions read as in person');
	const stale = fromLegacySession({ date: '2026-10-12', start: '10:00', venue: 'Room 1', mode: 'online' as const, link: 'https://z.io/a' });
	assert(stale.delivery.mode === 'online' && stale.delivery.link === 'https://z.io/a' && !('venue' in stale.delivery), 'old online session keeps only its link');
	assert(placeOf(stale) === 'Online' && placeOf({ date: '', start: '', delivery: { mode: 'in-person' as const, venue: '' } }) === 'Venue to be confirmed', 'one place for every reader');
	assert(defaultOf([{ date: '', start: '', venue: '', mode: 'online' }, { date: '', start: '', venue: '', mode: 'online' }]) === 'online' && defaultOf([{ date: '', start: '', venue: '' }]) === 'in-person', 'default is the mode all old sessions share');
	// Delivery for all sessions and overrides (ld-session-delivery)
	const dl: { delivery: SessionMode; sessions: Session[] } = { delivery: 'in-person' as const, sessions: [{ date: '', start: '', delivery: { mode: 'in-person' as const, venue: 'H' } }, { date: '', start: '', delivery: { mode: 'in-person' as const, venue: 'H' } }] };
	applyRowDelivery(dl, 1, 'online');
	assert(dl.sessions[1].overridden === true && dl.sessions[1].delivery.mode === 'online' && !dl.sessions[0].overridden, 'row choice sets its override');
	applyAllDelivery(dl, 'online');
	assert(dl.sessions[0].delivery.mode === 'online' && dl.sessions[1].delivery.mode === 'online' && dl.sessions[1].overridden === true, 'default change leaves an override in place');
	applyAllDelivery(dl, 'in-person');
	assert(dl.sessions[0].delivery.mode === 'in-person' && dl.sessions[1].delivery.mode === 'online', 'override survives changing the default back');
	applyRowDelivery(dl, 1, 'in-person');
	assert(dl.sessions[1].overridden === false && dl.sessions[1].delivery.mode === 'in-person', 'row matching the default clears its override');
	// Venue needed for an in-person session at publish only (draft and review are checked elsewhere)
	assert(placeErrors({ kind: 'ilt', sessions: [{ date: '', start: '', delivery: { mode: 'in-person' as const, venue: ' ' } }] })['sessions.0.venue'] && !placeErrors({ kind: 'ilt', sessions: [{ date: '', start: '', delivery: { mode: 'online' as const, link: '' } }] })['sessions.0.venue'], 'venue needed for in person at publish');
	const dDraft = { ...blankDraft(), kind: 'ilt' as const, sessionCount: 3, sessionHours: 2, sessions: [
		{ date: '2026-10-12', start: '10:00', delivery: { mode: 'online' as const, link: '' } },
		{ date: '2026-10-13', start: '10:00', delivery: { mode: 'online' as const, link: 'zoom' } },
		{ date: '2026-10-14', start: '10:00', delivery: { mode: 'online' as const, link: 'https://zoom.us/j/123' } }
	] };
	const dVe = validateStep(dDraft, 'course', { trainings: [], categories: seedCategories() });
	assert(dVe['sessions.0.link'] === 'Enter the meeting link' && !!dVe['sessions.1.link'] && !dVe['sessions.2.link'], 'online session needs a full link');
	assert(!validateStep({ ...dDraft, sessions: [{ date: '2026-10-12', start: '10:00', delivery: { mode: 'in-person' as const, venue: '' } }] }, 'course', { trainings: [], categories: seedCategories() })['sessions.0.link'], 'in person needs no link');
	const dSes = { date: '2026-10-12', start: '14:30' };
	assert(joinState(dSes, 2, new Date('2026-10-12T14:00:00')) === 'early' && joinState(dSes, 2, new Date('2026-10-12T14:15:00')) === 'open', 'opens 15 minutes before');
	assert(joinState(dSes, 2, new Date('2026-10-12T16:30:00')) === 'open' && joinState(dSes, 2, new Date('2026-10-12T16:31:00')) === 'ended', 'closes when the session ends');
	const dIlt = trainings.find((t) => t.kind === 'ilt')!;
	const dTr1 = { ...dIlt, id: 'i1', sessions: [{ date: '2026-10-20', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }] };
	const dTr2 = { ...dIlt, id: 'i2', sessions: [{ date: '2026-10-01', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }, { date: '2026-10-14', start: '09:00', delivery: { mode: 'online' as const, link: 'https://x.io/a' } }] };
	const dTr3 = { ...dIlt, id: 'i3', sessions: [{ date: '2026-09-01', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }] };
	const dMt = learnerTrainings([dTr1, dTr2, dTr3].map((t) => ({ t, e: EMPLOYEES[3], p: notStarted(t.id, 'E1004') })), '2026-10-11', new Date('2026-10-11T09:00:00'));
	assert(dMt.map((r) => r.t.id).join() === 'i2,i1' && dMt[0].index === 1, 'upcoming trainings by next session; finished left out');
	const dMail = renderEmail('{{sessions}}', dTr2, EMPLOYEES[3]);
	assert(dMail.includes('Online: https://x.io/a') && dMail.includes(' · R'), 'email shows online link or venue');

	// Recordings (ld-training-recordings)
	const internal = { trainer: { source: 'internal' as const, id: 'E1002' } };
	assert(canAddRecording('trainer', 'E1002', internal) && canAddRecording('admin', 'E1001', { trainer: undefined }), 'trainer of the training and admin can add');
	assert(!canAddRecording('trainer', 'E1003', internal) && !canAddRecording('employee', 'E1002', internal), 'other trainers and employees cannot add');
	assert(!canAddRecording('trainer', 'fac-3', { trainer: { source: 'external', id: 'fac-3' } }), 'external trainer cannot add');
	assert(canDeleteRecording('admin') && !canDeleteRecording('trainer'), 'only admin deletes');
	assert(sessionEnded({ date: '2026-10-10', start: '09:30', delivery: { mode: 'in-person' as const, venue: '' } }, 3, new Date('2026-10-10T13:00:00')) && !sessionEnded({ date: '2026-10-10', start: '09:30', delivery: { mode: 'in-person' as const, venue: '' } }, 3, new Date('2026-10-10T10:00:00')), 'ended once the join window closes');
	assert(!sessionEnded({ date: '', start: '', delivery: { mode: 'in-person' as const, venue: '' } }, 3, new Date()), 'undated session is not ended');
	assert(Object.keys(recordingErrors({ title: '', link: 'ftp://x' })).join() === 'title,link', 'recording needs title and http(s) link');
	const rec1 = { id: 'r1', sessionKey: '2026-10-01 10:00', title: 'A', link: 'https://a.io/1', addedBy: 'E1002', addedAt: '2026-10-02T10:00:00Z', invited: [] };
	const rec2 = { ...rec1, id: 'r2', title: 'B', invited: ['E9999'] };
	const dPast = { ...dIlt, id: 'p1', status: 'published' as const, participants: ['E1004'], sessionHours: 2, sessions: [{ date: '2026-10-01', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }], recordings: [rec1, rec2] };
	const pNow = new Date('2026-10-11T12:00:00');
	assert(pastTrainings([dPast], 'E1004', pNow)[0]?.recordings.length === 2, 'enrolled sees every recording');
	assert(pastTrainings([dPast], 'E9999', pNow)[0]?.recordings.map((r) => r.id).join() === 'r2', 'invited sees only their recording');
	assert(pastTrainings([dPast], 'E1001', pNow).length === 0, 'neither enrolled nor invited sees nothing');
	assert(pastTrainings([{ ...dPast, sessions: [...dPast.sessions, { date: '2026-10-20', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }] }], 'E1004', pNow).length === 0, 'not past until every session ended');
	assert(watchable([rec1], 'E1004', false).length === 0 && watchable([rec1], 'E1004', true).length === 1, 'watchable by enrolment or invite');

	// Training history (ld-courses-and-trainings): attended / missed / unrecorded per session, finished only, newest first
	const hBase = trainings.find((t) => t.kind === 'ilt')!;
	const hNow = new Date('2026-10-12T12:00:00');
	const hA = { ...hBase, id: 'hA', status: 'published' as const, participants: ['E1004'], sessions: [{ date: '2026-09-01', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }, { date: '2026-09-08', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }, { date: '2026-09-15', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }] };
	const hB = { ...hA, id: 'hB', sessions: [{ date: '2026-10-01', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }] };
	const hC = { ...hA, id: 'hC', sessions: [{ date: '2026-10-01', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }, { date: '2026-11-01', start: '10:00', delivery: { mode: 'in-person' as const, venue: 'R' } }] };
	const hSheets = { hA: { trainingId: 'hA', marks: { '0': { E1004: 'present' as const }, '1': { E1005: 'present' as const }, '2': { E1004: 'late' as const } } } };
	const hist = trainingHistory([hA, hB, hC, { ...hA, id: 'hD', participants: ['E1005'] }], hSheets, 'E1004', hNow);
	assert(hist.map((h) => h.t.id).join() === 'hB,hA', 'finished trainings of the person, newest first');
	assert(hist[1].marks.join() === 'attended,missed,attended' && hist[1].attended === 2 && hist[1].recorded, 'present and late attend; unmarked while others were is missed');
	assert(hist[0].marks.join() === 'unrecorded' && !hist[0].recorded, 'no attendance taken: unrecorded');

	// Enrolled view (ld-enrolled-progress-panel)
	const eC = { ...trainings.find((t) => t.kind === 'elearning')!, id: 'eC', status: 'published' as const, participants: ['E1004', 'E1005'], audience: { chips: [], excluded: [], startDate: '2000-01-01', endDate: '2000-02-01' } };
	const eRec = { [progressKey('eC', 'E1004')]: { ...notStarted('eC', 'E1004'), status: 'completed' as const, pct: 100 }, [progressKey('eC', 'E1005')]: notStarted('eC', 'E1005') };
	const eD = { trainings: [eC], records: eRec, employees: EMPLOYEES, today: '2026-10-12' };
	const eF = enrolledFigures(eD, 'eC')!;
	assert(eF.status.completed === 1 && eF.status['not-started'] === 1 && eF.avgPct === 50 && eF.overdue === 1, 'enrolled figures: counts, average progress, overdue');
	assert(enrolledFigures({ ...eD, records: { ...eRec, [progressKey('eC', 'E1005')]: { ...eRec[progressKey('eC', 'E1005')], endDate: '2999-01-01' } } }, 'eC')!.overdue === 0, 'a personal extended date is not overdue');
	assert(personProfile(eD, 'E1005', 'eC')!.others.length === 0 && personProfile(eD, 'E1005', 'eC')!.here?.p.status === 'not-started', 'profile: no other trainings');
	const eI = { ...hA, id: 'eI', participants: ['E1004'] };
	assert(enrolledFigures({ ...eD, trainings: [eI] }, 'eI', { '0': { E1004: 'late', E1005: 'absent' } })!.attendance[0].rate === 50, 'attendance rate counts present and late over marked');

	// Participants detail figures (ld-participants-body-consistency)
	const tfT = { ...hA, id: 'tf', participants: ['E1004', 'E1005'], sessionCount: 3, sessions: hA.sessions.map((s, i) => ({ ...s, date: i === 2 ? '2999-01-01' : s.date })) };
	const tfNone = trainingFigures(tfT, undefined, '2026-10-12');
	assert(tfNone.rate === null && tfNone.held === 2 && tfNone.marked === 0, 'figures: no marks, rate null, future session not held');
	const tfSheet = { trainingId: 'tf', marks: { '0': { E1004: 'present' as const, E1005: 'absent' as const }, '1': { E1004: 'late' as const, E1005: 'present' as const }, '2': { E1004: 'present' as const, E1005: 'present' as const } } };
	const tfF = trainingFigures(tfT, tfSheet, '2026-10-12');
	assert(tfF.rate === 75 && tfF.marked === 2 && tfF.completed === 1 && tfF.perSession[0].rate === 50, 'figures: present and late over marked held cells, completed needs every session');

	// --- Employee master ---
	// The original 40 employees are untouched: fingerprint of their fields from before the heads were added
	let fp = 0;
	for (const c of EMPLOYEES.slice(0, 40).map((e) => [e.id, e.name, e.department, e.designation, e.employmentType, e.category].join('|')).join('\n')) fp = (fp * 31 + c.charCodeAt(0)) >>> 0;
	assert(fp === 1640405772, 'E1001-E1040 unchanged');
	// Business and location (ld-tna-cycle-mdp)
	assert(EMPLOYEES.every((e) => BUSINESSES.includes(e.business) && LOCATIONS.includes(e.location)), 'every employee has a business and a location');
	assert(EMPLOYEES.every((e) => !!e.dob && !!e.joiningDate && e.dob < e.joiningDate && e.joiningDate <= e.jobStartedOn! && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email!) && /^\+8801\d{9}$/.test(e.mobile!) && !!e.currentPosition) && new Set(EMPLOYEES.map((e) => e.email)).size === EMPLOYEES.length, 'every employee has a profile: born before joining, a unique official email and a mobile (ld-tna-mdp-record)');
	assert(EMPLOYEES.filter((e) => e.id >= 'E1041' || !['Sales', 'Factory'].includes(e.department)).every((e) => e.business === 'Corporate' && e.location === 'Head Office'), 'heads and support departments sit at Head Office');
	assert(new Set(EMPLOYEES.filter((e) => e.department === 'Factory' && e.id < 'E1041').map((e) => e.location)).size === 2 && new Set(EMPLOYEES.filter((e) => e.department === 'Sales' && e.id < 'E1041').map((e) => e.business)).size === 2, 'Sales and Factory spread over two places and businesses');
	assert(!canOpen('trainer', '/learning-development/tna') && canOpen('admin', '/learning-development/tna') && !canOpen('trainer', '/learning-development/tna-cycles') && !canOpen('trainer', '/learning-development/needs') && canOpen('employee', '/learning-development/learn/mdp'), 'Training Needs Analysis (and its old addresses) is admin-only; My MDP is for everyone');
	assert(ldMenu.filter((m) => m.slug === 'tna').length === 1 && !ldMenu.some((m) => m.slug === 'needs' || m.slug === 'tna-cycles'), 'one Training Needs Analysis item; no TNA Cycles or Training Needs');
	assert(canOpen('superadmin', '/learning-development/tna') && canOpen('superadmin', '/learning-development/overview') && canOpen('superadmin', '/learning-development/people') && !canOpen('trainer', '/learning-development/tna'), 'the Super Admin opens what the L&D Admin opens (ld-tna-roles-scope)');
	const asEmployee = peopleFor('employee');
	assert(asEmployee.length === EMPLOYEES.length && new Set(asEmployee).size === EMPLOYEES.length && asEmployee.includes('E1041'), 'anyone can be acted as Employee');
	const roster = new Set(SEED_ROSTER.map((e) => e.id));
	assert(trainings.every((t) => t.participants.every((id) => roster.has(id))), 'seeded participants unchanged by the heads');
	const salesChip = resolveAudience([{ kind: 'department', value: 'Sales', label: 'Sales' }], []);
	assert(salesChip.includes('E1041') && SEED_ROSTER.filter((e) => e.department === 'Sales').every((e) => salesChip.includes(e.id)), 'department chip covers the new head too');

	// --- Training Needs levels and clusters (ld-tna-levels-clusters) ---
	{
		const r = (x: Partial<GroupRule>): GroupRule => ({ ...emptyRule(), ...x });
		const byId = (id: string) => EMPLOYEES.find((e) => e.id === id)!;
		const factoryWorkers = members(r({ departments: ['Factory'], categories: ['Worker'] }), EMPLOYEES);
		assert(factoryWorkers.length > 0 && factoryWorkers.every((e) => e.department === 'Factory' && e.category === 'Worker'), 'AND across fields');
		const hrLd = members(r({ departments: ['HR', 'L&D'] }), EMPLOYEES);
		assert(hrLd.length === EMPLOYEES.filter((e) => e.department === 'HR' || e.department === 'L&D').length, 'OR within a field');
		const fin = EMPLOYEES.find((e) => e.department === 'Finance')!;
		const sales = members(r({ departments: ['Sales'], include: [fin.id], exclude: ['E1003'] }), EMPLOYEES).map((e) => e.id);
		assert(byId('E1003').department === 'Sales' && !sales.includes('E1003') && sales.includes(fin.id) && sales.length === EMPLOYEES.filter((e) => e.department === 'Sales').length, 'include and exclude');
		assert(members(emptyRule(), EMPLOYEES).length === 0, 'empty rule matches nobody');
		assert(members(r({ designations: ['  senior   executive '] }), EMPLOYEES).length === EMPLOYEES.filter((e) => e.designation === 'Senior Executive').length, 'designation ignores case and spaces');

		const fm = EMPLOYEES.find((e) => e.department === 'Factory' && e.designation === 'Manager')!;
		const sup = { id: 'sup', name: 'Factory Supervisors', rule: r({ departments: ['Factory'], designations: ['Manager'] }) };
		const fac = { id: 'fac', name: 'Factory', rule: r({ departments: ['Factory'] }) };
		const a1 = assign([sup, fac], EMPLOYEES).byEmployee.get(fm.id);
		assert(a1?.group === 'sup' && a1.also.join() === 'fac', 'order decides, also matches');
		assert(assign([fac, sup], EMPLOYEES).byEmployee.get(fm.id)?.group === 'fac', 'reorder changes assignment');
		assert(nameError(' mid ', seedLevels(), 'level') === 'A level with this name exists' && nameError('Mid', seedLevels(), 'level', 'mid') === null && nameError('factory', seedClusters(), 'cluster') === 'A cluster with this name exists' && nameError(' ', [], 'cluster') !== null, 'unique names');
		assert(newGroupId('Factory', [fac, { ...fac, id: 'factory' }]) === 'factory-2', 'fresh ids');

		// Levels belong to designations; employees take their designation's level
		const lv = assignLevels(seedLevels(), seedDesignations(), EMPLOYEES);
		assert(seedLevels().map((l) => l.name).join() === 'Top,Mid,Junior' && seedDesignations().length === 32 && seedDesignations().every((x) => x.level), 'seed levels and the sheet\'s 32 designations');
		assert(lv.unassigned.length === EMPLOYEES.filter((e) => e.designation === 'Operator').length && lv.unassigned.every((e) => e.designation === 'Operator'), 'seeds: only Operators, not in the sheet, have no level');
		assert(['E1041', 'E1042', 'E1043', 'E1044', 'E1045', 'E1046'].every((id) => lv.byEmployee.get(id)?.group === 'top') && byId('E1042').designation === 'General Manager', 'the heads use the sheet\'s names and are at Top');
		assert(lv.byEmployee.get(fm.id)?.group === 'mid' && (lv.byGroup.get('top')?.length ?? 0) > 0 && (lv.byGroup.get('junior')?.length ?? 0) > 0, 'seed levels have people');
		const noOp = seedDesignations().filter((x) => x.name !== 'Operator');
		assert(assignLevels(seedLevels(), [...noOp, { name: ' operator ', level: 'junior' }], EMPLOYEES).unassigned.length === 0, 'designation level ignores case and spaces');
		const rowsD = designationRows(seedLevels(), noOp, EMPLOYEES);
		const op = rowsD.find((r) => r.name === 'Operator');
		assert(rowsD[0].level === null && op?.count === EMPLOYEES.filter((e) => e.designation === 'Operator').length, 'master designation listed, unassigned first, with headcount');
		const listed = designationRows(seedLevels(), seedDesignations(), EMPLOYEES);
		assert(listed.find((r) => r.name === 'Microbiologist')?.count === 0 && listed.find((r) => r.name === 'Microbiologist')?.level === 'junior' && listed.find((r) => r.name === 'Manager')?.level === 'mid' && listed[0].name === 'Operator', 'listed designations show even with nobody; unmapped first');
		const noMid = assignLevels(seedLevels().filter((l) => l.id !== 'mid'), seedDesignations(), EMPLOYEES);
		assert(noMid.unassigned.some((e) => e.designation === 'Manager'), 'a removed level leaves its designations unassigned');
		const cl = assign(seedClusters(), EMPLOYEES);
		assert(seedClusters().length === 17 && seedClusters().filter((g) => g.rule.departments.length).length === 5 && cl.unassigned.length === 0, 'seed clusters: the sheet\'s 17, five with a department rule, everyone placed');
		assert(seedClusters().filter((g) => (cl.byGroup.get(g.id)?.length ?? 0) > 0).map((g) => g.id).sort().join() === 'factory,finance,hr,it,sales', 'the mapped clusters have members');
	}

	// Folder audiences (course-lister-folder-audience): levels and clusters per folder, sub-folders only narrow
	{
		const upSales = { level: 'top', cluster: 'sales' };
		const lowSales = { level: 'junior', cluster: 'sales' };
		const upHr = { level: 'top', cluster: 'hr' };
		const nobody = { level: null, cluster: null };
		assert(allows(undefined, nobody) && allows({ levels: [], clusters: [] }, lowSales), 'no limit allows everyone');
		assert(allows({ levels: ['top', 'mid'], clusters: [] }, upHr) && !allows({ levels: ['top', 'mid'], clusters: [] }, lowSales), 'levels only');
		assert(allows({ levels: ['top'], clusters: ['sales'] }, upSales) && !allows({ levels: ['top'], clusters: ['sales'] }, upHr) && !allows({ levels: ['top'], clusters: ['sales'] }, lowSales), 'levels and clusters both apply');
		assert(!allows({ levels: ['top'], clusters: [] }, { level: null, cluster: 'sales' }) && !allows({ levels: [], clusters: ['sales'] }, { level: 'top', cluster: null }), 'no level or cluster is blocked by that limit');
		assert(!allows({ levels: ['gone'], clusters: [] }, upSales) && removedIds({ levels: ['gone', 'top'], clusters: ['x'] }, seedLevels(), seedClusters()).join() === 'gone,x', 'a deleted id matches nobody and is reported');
		const cats: Category[] = [
			{ id: 'c', name: 'Leadership', active: true, certificateDesign: 'classic', seenBy: { levels: ['top'], clusters: [] }, subs: [{ id: 's', name: 'Soft', active: true, types: [{ id: 'ty', name: 'Work', active: true, courseId: 'k' }] }] },
			{ id: 'h', name: 'Hidden', active: false, certificateDesign: 'classic', subs: [{ id: 'hs', name: 'Any', active: true, types: [] }] }
		];
		const at = { categoryId: 'c', subCategoryId: 's', typeId: 'ty' };
		assert(canSee(cats, at, upHr) && !canSee(cats, at, lowSales), 'parent limit with open children allows only that level');
		cats[0].subs[0].seenBy = { levels: [], clusters: ['sales'] };
		assert(canSee(cats, at, upSales) && !canSee(cats, at, upHr), 'a sub-folder narrows its parent');
		assert(!canSee(cats, { categoryId: 'h', subCategoryId: 'hs' }, upSales), 'a folder off the catalogue hides its courses');
		assert(folderReach([{ levels: ['top'], clusters: [] }, undefined], [upSales, lowSales, upHr, nobody]) === 2, 'reach counts people allowed by the whole path');
		assert(summary(undefined, seedLevels(), seedClusters()) === 'Everyone' && summary({ levels: ['top', 'mid'], clusters: [] }, seedLevels(), seedClusters()) === 'Top, Mid · all clusters', 'summary text');
	}


	// Sample catalogue follows the TNA master sheet (ld-tna-doc-master-data)
	{
		assert(categoryOfSubject(' physio ') === 'Physio' && categoryOfSubject('Soft Skills') === 'Soft Skills' && categoryOfSubject('Sales') === 'Functional', 'a subject name gives its category');
		assert(!titleSlug('Power BI / Tableau').includes('/'), 'title slugs have no slash');
		const { categories: cats, courses } = seedCatalogue();
		const [common, functional] = cats;
		const types = cats.flatMap((c) => c.subs.flatMap((s) => s.types.map((t) => ({ c, s, t }))));
		const named = (title: string) => types.filter((x) => x.t.name === title);
		assert(cats.map((c) => c.name).join() === 'Common Training,Functional Training' && common.subs.map((s) => `${s.name}:${s.types.length}`).join() === 'Soft Skills:32,IT Skills:12,Physio:4', 'Common Training follows A.2');
		assert(functional.subs.length === 17 && functional.subs.every((s, i) => s.seenBy?.clusters.join() === seedClusters()[i].id && !s.seenBy.levels.length && s.types.length > 0), 'one Functional subject per cluster, limited to it');
		assert(named('Agile / Situational Leadership')[0].t.seenBy?.levels.join() === 'top,mid' && common.subs[1].types.every((t) => !t.seenBy), 'a Type lists the levels the sheet ticks, no limit when all three');
		const eff = named('Workplace Efficiency & Productivity Improvement');
		assert(eff.length === 5 && new Set(eff.map((x) => x.t.courseId)).size === 1 && courses.find((c) => c.id === eff[0].t.courseId)?.competency === 'Soft Skills', 'a repeated title is one course, typed by its first place');
		assert(courses.length === new Set(courses.map((c) => c.title)).size && types.every((x) => courses.some((c) => c.id === x.t.courseId && c.title === x.t.name)) && courses.every((c) => types.some((x) => x.t.courseId === c.id)), 'every Type names its course, and every course is placed');
		const at = new Map(types.map((x) => [x.t.id, x]));
		assert(seedTrainings().every((x) => {
			const p = at.get(x.typeId ?? '');
			return p && p.c.id === x.categoryId && p.s.id === x.subCategoryId && x.title.startsWith(p.t.name);
		}), 'every sample training sits in a Type under its course title');
	}

	// TNA cycles and MDPs (ld-tna-cycle-mdp): offerings, eligibility, history, cycle rules, pre-check, MDP checks, demand
	{
		const { categories: cats, courses } = seedCatalogue();
		const LV = ['top', 'mid', 'junior'];
		const offs = offeringsOf('c1', cats, courses, LV);
		assert(offs.filter((o) => o.category !== 'Functional').length === 48 && offs.filter((o) => o.category === 'Functional').length === 74, 'offerings: 48 Common and 74 Functional');
		const wepi = offs.filter((o) => o.title === 'Workplace Efficiency & Productivity Improvement');
		assert(wepi.length === 5 && wepi.filter((o) => o.category === 'Soft Skills').length === 1 && new Set(wepi.map((o) => o.courseId)).size === 1, 'a shared course is one Soft and four Functional offerings');
		const tweak = (f: (c: Category[]) => void) => {
			const c = structuredClone(cats);
			f(c);
			return offeringsOf('c1', c, courses, LV);
		};
		assert(tweak((c) => (c[0].subs[0].types[0].active = false)).length === offs.length - 1, 'a hidden Type gives no offering');
		assert(tweak((c) => ((c[0].subs[0].seenBy = { levels: ['top'], clusters: [] }), (c[0].subs[0].types[0].seenBy = { levels: ['mid'], clusters: [] }))).every((o) => o.typeId !== cats[0].subs[0].types[0].id), 'limits that leave no level give no offering');
		assert(tweak((c) => (c[0].subs[0].seenBy = { levels: [], clusters: ['sales'] })).filter((o) => o.category === 'Soft Skills').every((o) => !o.clusters.length) && offs.filter((o) => o.category === 'Soft Skills').length === 32, 'cluster limits on Common folders are ignored');
		assert(offs.every((o) => o.levels.length > 0) && !eligibleFor(offs, { level: null, cluster: 'sales' }).length, 'someone with no level can choose nothing');
		assert(eligibleFor(offs, { level: 'junior', cluster: null }).every((o) => o.category !== 'Functional'), 'no cluster, no Functional');
		const js = eligibleFor(offs, { level: 'junior', cluster: 'sales' });
		const by = (k: string) => js.filter((o) => o.category === k);
		assert(by('Soft Skills').length === 14 && by('IT Skills').length === 12 && by('Physio').length === 4 && by('Functional').length > 0 && by('Functional').every((o) => o.clusters.join() === 'sales' && o.levels.includes('junior')), 'a Junior in Sales gets Junior Soft, all IT and Physio, and Sales Functional');
		const cyc: Cycle = { id: 'c1', period: '2026-2027', opens: '2026-10-01', closes: '2026-11-30', training: { from: '2026-12-01', to: '2027-06-30' }, status: 'published', rules: defaultRules(), businesses: [], levels: [], offerings: offs };
		const folders = offeringFolders(cyc, [{ type: 'External', title: 'Power BI / Tableau' }, { type: 'External', title: ' power bi /  tableau ' }]);
		const addCat = folders.find((c) => c.id === 'additional')!;
		assert(addCat.subs.length === 1 && addCat.subs[0].types.length === 1 && !addCat.subs[0].types[0].id.includes('/') && folders.length === 3, 'Additional titles group ignoring case and spaces, with slash-free ids');

		// History: five years back from today, course through the Type, Public counts as External
		const tPub = trainings.find((t) => t.id === 't-25')!;
		const sales = EMPLOYEES.find((e) => e.department === 'Sales' && e.designation === 'Executive')!;
		const done = (completedAt: string) => ({ t: tPub, e: sales, p: { ...notStarted(tPub.id, sales.id), status: 'completed' as const, completedAt } });
		const h = history([done('2025-03-12T10:00:00.000Z')], cats, courses, [], '2026-10-20');
		assert(h.rows.length === 1 && h.rows[0].type === 'External' && h.rows[0].competency === 'Soft Skills' && h.rows[0].title === 'Presentation Skills' && h.done.get('crs-presentation-skills') === '2025-03-12', 'history row: course title, External, Soft Skills, done date');
		assert(!history([done('2021-10-19')], cats, courses, [], '2026-10-20').rows.length && history([done('2021-10-20')], cats, courses, [], '2026-10-20').rows.length === 1, 'history keeps exactly the last five years');

		// Cycle rules
		assert(defaultPeriod('2026-10-19', [{ period: '2026-2027' }]) === '2027-2028' && defaultPeriod('2026-06-10', []) === '2026-2027' && defaultPeriod('2026-05-31', []) === '2025-2026', 'default period: June counts toward the coming year, then the next unused');
		const dd = defaultDates('2027-2028', '2026-10-19');
		const late = defaultDates('2026-2027', '2026-10-19');
		assert(dd.opens === '2027-07-01' && dd.closes === '2027-07-31' && late.opens === '2026-10-19' && late.closes === '2026-11-18', 'default dates: 1–31 July, or today for 30 days once July has passed');
		assert(isOpen(cyc, '2026-10-01') && isOpen(cyc, '2026-11-30') && !isOpen(cyc, '2026-12-01') && !isOpen({ ...cyc, status: 'draft' }, '2026-10-15'), 'open window: inclusive, published only');
		const draftC: Cycle = { ...cyc, id: 'c2', status: 'draft', offerings: [] };
		assert(validateCycle({ ...draftC, period: ' 2026-2027 ' }, [cyc, draftC]).period === 'A cycle for this period exists', 'duplicate period refused');
		assert(validateCycle({ ...draftC, period: '2028-2029', rules: { ...defaultRules(), Functional: { min: 4, max: 3 } } }, [cyc]).period === undefined && validateCycle({ ...draftC, period: '2028-2029', rules: { ...defaultRules(), Functional: { min: 4, max: 3 } } }, [cyc])['rule.Functional'] === "The minimum can't be above the maximum", 'min above max refused');
		assert(validateCycle({ ...draftC, period: '2028-2029', opens: '2026-10-10', closes: '2026-10-01' }, [cyc]).closes === "The close date can't be before the open date" && !Object.keys(validateCycle({ ...draftC, period: '2028-2029' }, [cyc])).length, 'close before open refused; a valid cycle passes');
		assert(!validSupervisor({ ...sales, supervisorId: undefined }, EMPLOYEES) && !validSupervisor({ ...sales, supervisorId: sales.id }, EMPLOYEES) && !validSupervisor({ ...sales, supervisorId: 'E9999' }, EMPLOYEES) && validSupervisor(sales, EMPLOYEES), 'valid supervisor: set, not self, in the master');

		// Pre-check on the sample master
		const lvA = assignLevels(seedLevels(), seedDesignations(), EMPLOYEES);
		const clA = assign(seedClusters(), EMPLOYEES);
		const pc = precheck(cyc, offs, EMPLOYEES, lvA, clA, seedLevels(), seedDesignations(), seedClusters());
		assert(pc.unmapped.map((r) => `${r.name}:${r.count}`).join() === 'Operator:8' && pc.noSupervisor.map((e) => e.id).join() === 'E1041,E1042,E1043,E1044,E1045,E1046' && !pc.noCluster.length && !pc.shortfalls.length, 'pre-check: Operator x 8, the six heads, nobody without a cluster');
		assert(precheck(cyc, offs.filter((o) => o.category !== 'Physio'), EMPLOYEES, lvA, clA, seedLevels(), seedDesignations(), seedClusters()).shortfalls.includes("Top can't meet the Physio minimum (1)"), 'a missing Physio offering is a shortfall');

		// MDP checks
		const who = whoOf(sales.id, lvA, clA);
		const id = (t: string) => `c1:${t}`;
		const ln = (lid: string, category: TnaCategory, typeId: string): MdpLine => ({ id: lid, category, offeringId: id(typeId), source: 'Self', status: 'Proposed' });
		const base: Mdp = {
			id: 'm1',
			cycleId: 'c1',
			employeeId: sales.id,
			status: 'draft',
			contact: { email: 'a.b@mail.example', mobile: '01712345678', qualification: 'BBA' },
			updatedAt: '',
			log: [],
			lines: [ln('l1', 'Soft Skills', 'type-soft-professional-etiquettes'), ln('l2', 'IT Skills', 'type-it-excel-essentials-basic-level'), ln('l3', 'Physio', 'type-physio-text-neck-syndrome'), ln('l4', 'Functional', 'type-fn-sales-selling-skills-workshop')]
		};
		const ctx: MdpContext = { cycle: cyc, who, employee: sales, employees: EMPLOYEES, done: new Map(), today: '2026-10-20' };
		assert(who.level === 'junior' && who.cluster === 'sales' && !Object.keys(validateMdp(base, ctx)).length, 'a valid MDP passes');
		assert(validateMdp(base, { ...ctx, today: '2026-12-01' }).cycle === 'MDP submission is closed for 2026-2027', 'V1: closed after the close date');
		assert(validateMdp({ ...base, lines: base.lines.filter((l) => l.category !== 'Physio') }, ctx)['cat.Physio'] === 'Select at least 1 Physio training', 'V3: below a minimum');
		assert(!!validateMdp({ ...base, lines: [...base.lines, ln('l5', 'Soft Skills', 'type-soft-high-impact-leadership-programme')] }, ctx)['line.l5'], 'V4: an offering not open to the level is refused');
		assert(validateMdp(base, { ...ctx, done: new Map([['crs-professional-etiquettes', '2025-01-05']]) })['line.l1'] === 'Completed on 05-Jan-2025', 'V4: a course completed in five years is refused');
		const cse = { ...base, lines: [ln('l1', 'Soft Skills', 'type-soft-customer-service-excellence'), ...base.lines.slice(1, 3), ln('l4', 'Functional', 'type-fn-sales-customer-service-excellence')] };
		assert(validateMdp(cse, ctx)['line.l4'] === 'Already selected under Soft Skills', 'V5: one course once across categories');
		const add = (lid: string, title: string, justification = 'Needed for reports'): MdpLine => ({ id: lid, category: 'Additional', title, type: 'External', justification, source: 'Self', status: 'Proposed' });
		const v6 = validateMdp({ ...base, lines: [...base.lines, add('a1', 'N/A'), add('a2', 'abcd')] }, ctx);
		assert(!!v6['line.a1'] && !!v6['line.a2'] && !validateMdp({ ...base, lines: [...base.lines, add('a3', 'Power BI basics')] }, ctx)['line.a3'], 'V6: weak or short Additional titles refused');
		const noSup = { ...sales, supervisorId: sales.id };
		const ctxNo = { ...ctx, employee: noSup };
		assert(validateMdp(base, ctxNo).supervisor === 'Enter a valid supervisor' && validateMdp({ ...base, manualSupervisorId: sales.id }, ctxNo).supervisor === "You can't be your own supervisor" && validateMdp({ ...base, manualSupervisorId: 'E9999' }, ctxNo).supervisor === 'Enter a valid supervisor' && !validateMdp({ ...base, manualSupervisorId: 'e1042' }, ctxNo).supervisor, 'V7: a master supervisor pointing to the person needs a valid one by hand');
		const fnMin: Cycle = { ...cyc, rules: { ...defaultRules(), Functional: { min: 1, max: 3 } } };
		const noFn = { ...base, lines: base.lines.slice(0, 3) };
		assert(!validateMdp(noFn, { ...ctx, cycle: fnMin, who: { level: 'junior', cluster: null } })['cat.Functional'] && !!validateMdp(noFn, { ...ctx, cycle: fnMin })['cat.Functional'], 'no cluster: the Functional minimum does not apply');
		const physioDone = new Map(offs.filter((o) => o.category === 'Physio').map((o) => [o.courseId, '2025-01-01']));
		assert(!validateMdp({ ...base, lines: base.lines.filter((l) => l.category !== 'Physio') }, { ...ctx, done: physioDone })['cat.Physio'], 'a minimum that can no longer be met asks for nothing');
		const badContact = { ...base, contact: { email: 'nope', mobile: '12', qualification: '' } };
		assert(validateMdp(badContact, ctx).email === 'Enter a valid email' && validateMdp(badContact, ctx).mobile === 'Enter a valid mobile number' && !Object.keys(validateMdp(badContact, ctx, false)).length, 'contact checked on submit, not in a draft');
		assert(!Object.keys(validateMdp({ ...base, lines: base.lines.slice(0, 1), contact: { email: '', mobile: '', qualification: '' } }, ctx, false)).length, 'an incomplete draft saves');

		// Demand: drafts left out, the MDP's record used, Additional justification carried
		const snap = snapshotFor(sales, who, { level: 'Junior', cluster: 'Sales' }, base.contact, { id: 'E1003', manual: false });
		const sent: Mdp = { ...base, status: 'pending-supervisor', submittedAt: '2026-10-15T09:00:00.000Z', snapshot: { ...snap, department: 'Moved Dept' }, lines: [...base.lines, add('a1', 'Power BI for sales')] };
		const dem = demandLines(cyc, [sent, { ...base, id: 'm2', employeeId: 'E1005' }], EMPLOYEES);
		assert(dem.lines.length === 5 && dem.lines.every((l) => l.employeeId === sales.id && l.e.department === 'Moved Dept' && l.at === '2026-10-15') && dem.lines.find((l) => l.typeId.startsWith('add-'))?.note === 'Needed for reports' && dem.additional.length === 1, 'demand: submitted lines only, as recorded on the MDP, with the justification');
		// Approvals (ld-tna-mdp-approvals): head of department, SLA, waiting lists, line decisions
		const mgr = EMPLOYEES.find((e) => e.id === sales.supervisorId)!;
		assert(mgr.designation === 'Manager' && hodOf(sales.id, EMPLOYEES) === 'E1041' && hodOf(mgr.id, EMPLOYEES) === 'E1041' && hodOf('E1041', EMPLOYEES) === undefined, 'the head is the top of the reporting line');
		const pend = (at: string, who = sales.id, sup = mgr.id): Mdp => ({ ...sent, employeeId: who, submittedAt: `${at}T09:00:00.000Z`, snapshot: { ...sent.snapshot!, supervisorId: sup } });
		assert(slaOf(pend('2026-11-01'), '2026-11-03')?.state === 'ok' && slaOf(pend('2026-11-01'), '2026-11-04')?.state === 'reminder' && slaOf(pend('2026-11-01'), '2026-11-08')?.state === 'escalated' && slaOf(base, '2026-11-08') === null, 'SLA: reminder at 3 working days, escalated at 5');
		const late5 = pend('2026-11-01');
		assert(waitingFor(mgr.id, [late5], EMPLOYEES, '2026-11-03').length === 1 && !waitingFor('E1041', [late5], EMPLOYEES, '2026-11-03').length && waitingFor('E1041', [late5], EMPLOYEES, '2026-11-08').length === 1 && actorRole(late5, 'E1041', EMPLOYEES, '2026-11-08') === 'HOD', 'escalated MDPs wait for the head too');
		const mgrMdp = pend('2026-11-01', mgr.id, 'E1041');
		assert(!waitingFor('E1041', [mgrMdp], EMPLOYEES, '2026-11-08').some((m) => actorRole(m, 'E1041', EMPLOYEES, '2026-11-08') === 'HOD') && hrQueue([mgrMdp], EMPLOYEES, '2026-11-08').length === 1 && !hrQueue([mgrMdp], EMPLOYEES, '2026-11-03').length, 'when the head is the supervisor, an escalated MDP goes to HR');
		assert(isSupervisor(mgr.id, EMPLOYEES, [], '2026-11-03') && !isSupervisor(sales.id, EMPLOYEES, [], '2026-11-03') && teamOf(mgr.id, EMPLOYEES).some((e) => e.id === sales.id), 'supervisors are people with reports');
		const L0 = sent.lines;
		assert(decide(L0, 'l1', 'reject', ' ') === 'Give a reason' && (decide(L0, 'l1', 'reject', 'Not needed') as MdpLine[])[0].status === 'Rejected', 'a rejection needs a reason');
		const etiq = offs.find((o) => o.typeId === 'type-soft-negotiation-master-class')!;
		const softJ = offs.find((o) => o.typeId === 'type-soft-presentation-skills')!;
		const rep = replace(L0, 'l1', softJ, 'n1') as MdpLine[];
		assert(rep[0].status === 'Rejected' && rep[0].reason === 'Replaced by Presentation Skills' && rep.at(-1)!.source === 'Supervisor' && rep.at(-1)!.status === 'Supervisor Approved', 'replace: Rejected "Replaced by", plus an approved Supervisor line');
		assert(undo(rep, 'n1', () => 'Presentation Skills').find((l) => l.id === 'l1')!.status === 'Proposed' && !undo(rep, 'n1', () => 'Presentation Skills').some((l) => l.id === 'n1'), 'undoing a replacement restores the line');
		const full = addBySupervisor(L0, softJ, cyc, 'n2') as MdpLine[];
		assert(Array.isArray(full) && typeof addBySupervisor(full, etiq, cyc, 'n3') === 'string', 'add stops at the category maximum');
		assert(!canSend({ lines: L0 }) && canSend({ lines: L0.map((l) => ({ ...l, status: 'Supervisor Approved' as const })) }), 'send needs every line decided');
		assert(!canHrApprove({ lines: L0.map((l) => ({ ...l, status: 'Supervisor Approved' as const })) }) && canHrApprove({ lines: L0.map((l, i) => ({ ...l, status: i ? ('HR Approved' as const) : ('Deferred' as const) })) }), 'HR approval needs every line decided');
		assert(resubmitReset(full).every((l) => (l.source === 'Supervisor' ? l.status === 'Supervisor Approved' : l.status === 'Proposed')), 'resubmitting resets only the employee lines');
		const decidedSent = { ...sent, lines: sent.lines.map((l, i) => ({ ...l, status: i === 0 ? ('Rejected' as const) : i === 1 ? ('Deferred' as const) : ('HR Approved' as const) })), status: 'approved' as const };
		assert(demandLines(cyc, [decidedSent], EMPLOYEES).lines.length === 3 && !demandLines(cyc, [{ ...sent, status: 'returned' }], EMPLOYEES).lines.length, 'demand drops rejected and deferred lines, and Returned MDPs');
		// Sample cycle and MDPs
		const sc = seedCycle('2026-10-20', cats, courses, LV);
		// The training period (ld-tna-period-budget): defaults, after the window, at most 12 months; old data loads
		assert(JSON.stringify(defaultTraining('2027-2028', '2027-07-31')) === JSON.stringify({ from: '2027-09-01', to: '2028-06-30' }) && JSON.stringify(defaultTraining('2026-2027', '2026-11-25')) === JSON.stringify({ from: '2026-11-26', to: '2027-11-25' }) && addMonths('2027-01-31', 1) === '2027-02-28', 'training period defaults: Sep–Jun, or 12 months from the day after the window');
		const tcy = (training: { from: string; to: string }) => validateCycle({ ...sc, status: 'draft', opens: '2027-07-01', closes: '2027-07-31', period: '2099-2100', training }, [sc]).training;
		assert(tcy({ from: '2027-07-15', to: '2028-06-30' }) === 'Training must start after the MDP window closes' && tcy({ from: '2027-09-01', to: '2028-09-30' }) === 'The training period can be at most 12 months' && !tcy({ from: '2027-09-01', to: '2028-08-31' }), 'training period checks');
		const oldC = normaliseCycle({ ...sc, training: undefined, budget: { total: 10, byCategory: { Physio: 5 } } } as unknown as Cycle);
		const oldB = normaliseBatch({ id: 'ob', cycleId: sc.id, courseKey: 'k', title: 'T', audience: { levels: [], clusters: [], locations: [], businesses: [] }, startDate: '', endDate: '', delivery: 'in-person', capacity: 5, costPerHead: 2000, placed: [], waitlist: [] } as unknown as Batch);
		assert(trainingOf(oldC).from === '2026-09-01' && oldC.training.to === '2027-06-30' && oldC.budget?.byCategory.Physio?.amount === 5 && oldB.expenses.length === 1 && oldB.expenses[0].head === 'Course fee' && oldB.expenses[0].basis === 'person' && oldB.expenses[0].planned === 2000, 'old cycles and batches load with a training period, allocations and a Course fee line');
		const dataS = { trainings, records, employees: EMPLOYEES, today: '2026-10-20' };
		const doneOf = (eid: string) => history(myEnrollments(dataS, eid), cats, courses, [], '2026-10-20').done;
		const nm = () => ({ level: 'L', cluster: 'C' });
		const sm = seedMdps(sc, EMPLOYEES, (eid) => whoOf(eid, lvA, clA), doneOf, nm, '2026-10-20');
		assert(sc.period === '2026-2027' && sc.status === 'published' && isOpen(sc, '2026-10-20') && sc.offerings.length === 122, 'sample cycle: this period, open today, with every offering');
		assert(JSON.stringify(sm) === JSON.stringify(seedMdps(sc, EMPLOYEES, (eid) => whoOf(eid, lvA, clA), doneOf, nm, '2026-10-20')), 'sample MDPs are deterministic');
		assert(new Set(sm.map((m) => m.employeeId)).size === sm.length && !sm.some((m) => m.employeeId >= 'E1041'), 'one sample MDP per person, none for the heads');
		const nSub = sm.filter((m) => m.status !== 'draft');
		const nDraft = sm.filter((m) => m.status === 'draft');
		assert(nSub.length >= 18 && nSub.length <= 24 && nDraft.length >= 3 && nDraft.length <= 8, `sample: 18-24 submitted and 3-8 drafts (got ${nSub.length} and ${nDraft.length})`);
		assert(nSub.filter((m) => m.lines.some((l) => l.category === 'Additional')).length >= 3, 'at least 3 sample MDPs ask for an Additional training');
		assert(nSub.every((m) => {
			const emp = EMPLOYEES.find((e) => e.id === m.employeeId)!;
			return !Object.keys(validateMdp({ ...m, lines: resubmitReset(m.lines).map((l) => (l.reason?.startsWith('Replaced') ? l : { ...l, status: 'Proposed' as const })) }, { cycle: sc, who: whoOf(emp.id, lvA, clA), employee: emp, employees: EMPLOYEES, done: doneOf(emp.id), today: '2026-10-20' })).length;
		}), 'every submitted sample MDP passes the submit checks');
		assert(sm.every((m) => m.lines.every((l) => !l.offeringId || !doneOf(m.employeeId).has(sc.offerings.find((o) => o.id === l.offeringId)!.courseId))), 'no sample line is a course its person completed');
		const stage = (st: string) => sm.filter((m) => m.status === st);
		const T20 = '2026-10-20';
		assert(stage('pending-hr').length >= 3 && stage('approved').length >= 2 && stage('returned').length >= 1 && stage('approved').every((m) => canHrApprove(m)) && stage('returned')[0].returnComment === 'Add one IT course', 'sample MDPs: with HR, approved and returned');
		assert(sm.filter((m) => slaOf(m, T20)?.state === 'reminder').length >= 2 && sm.filter((m) => slaOf(m, T20)?.state === 'escalated').length >= 1 && sm.filter((m) => m.status !== 'draft').every((m) => m.log.length > 0), 'sample MDPs: reminders, an escalation, and logs');
		// Admin view (ld-tna-mdp-admin): roster, filters, exports, dashboard, demand report
		const rows = rosterOf(sc, sm, EMPLOYEES, lvA, clA, seedLevels(), seedClusters());
		assert(rows.length === EMPLOYEES.length && rows.filter((r) => r.status === 'not-started').length === EMPLOYEES.length - sm.length, 'roster: every eligible employee, Not started without an MDP');
		const fr = (f: Partial<AdminFilter>) => filterRoster(rows, { ...NO_ADMIN_FILTER, ...f }, sc);
		const opt = courseOptions(rows, sc)[0];
		assert(fr({ status: 'pending-hr' }).length === stage('pending-hr').length && fr({ business: 'Foods' }).every((r) => r.business === 'Foods') && fr({ business: 'Foods', status: 'draft' }).every((r) => r.business === 'Foods' && r.status === 'draft') && fr({ course: opt.key }).length > 0 && fr({ course: opt.key }).every((r) => r.mdp!.lines.some((l) => l.status !== 'Rejected' && lineKey(sc, l).key === opt.key)) && fr({ q: sales.id }).length === 1 && fr({ category: 'Additional' }).every((r) => r.mdp!.lines.some((l) => l.category === 'Additional')), 'roster filters narrow and combine');
		const e2 = export2(rows, sc).split(String.fromCharCode(13, 10));
		assert(e2.length === 1 + rows.reduce((n, r) => n + (r.mdp?.lines.length ?? 0), 0) && e2[1].startsWith('1,') && e2[0].startsWith('SL,Enroll Number'), 'Export-2: one row per line, numbered');
		const fnMax = Math.max(...rows.map((r) => r.mdp?.lines.filter((l) => l.category === 'Functional' && l.status !== 'Rejected').length ?? 0));
		const e1 = export1(rows, sc).split(String.fromCharCode(13, 10));
		assert(e1.length === rows.length + 1 && e1[0].includes(`Functional ${fnMax}`) && !e1[0].includes(`Functional ${fnMax + 1}`) && e1.some((x) => x.includes('Not started')), 'Export-1: one row per employee, Functional as wide as needed');
		const apOne = stage('approved')[0];
		const apLine = apOne.lines.find((l) => l.status === 'HR Approved')!;
		assert(export2(rows.filter((r) => r.mdp === apOne), sc).includes('L&D Admin') && !!apLine, 'Export-2 carries who approved');
		const tr = tracker(rows);
		assert(tr.total.eligible === rows.length && tr.total.submitted === sm.filter((m) => m.status !== 'draft').length && tr.total.approved === stage('approved').length && tr.level.reduce((n, x) => n + x.eligible, 0) === rows.length, 'tracker counts match the roster');
		assert(pastSla(sm, T20).length >= 3 && pastSla(sm, T20).every((x) => x.sla!.state !== 'ok'), 'past-SLA list');
		const hm = heatmap(sc, sm);
		assert(hm.length > 0 && hm.every((r) => [...r.byLevel.values()].reduce((n, x) => n + x, 0) === r.total), 'heatmap rows add up by level');
		const rep4 = demandReport(sc, sm);
		const approvedLines = sm.reduce((n, m) => n + m.lines.filter((l) => l.status === 'HR Approved').length, 0);
		const csvSum = reportCsv(sc, rep4.rows).split(String.fromCharCode(13, 10)).slice(1).reduce((n, x) => n + Number(x.split(',').at(-1)), 0);
		assert(rep4.rows.reduce((n, r) => n + r.total, 0) === approvedLines && csvSum === approvedLines && rep4.undecided > 0, 'demand report counts HR Approved lines, and its CSV adds up');
		// Delivery (ld-tna-delivery): outcomes, reviews due, reminders, the delivery report
		const dT = { ...live2, id: 'tr-d', audience: { chips: [], excluded: [], startDate: '2026-10-01', endDate: '2026-10-10' } };
		const enL: MdpLine = { id: 'd1', category: 'Soft Skills', offeringId: sc.offerings[0].id, source: 'Self', status: 'Enrolled' };
		const doneP = { ...notStarted('tr-d', 'E1001'), status: 'completed' as const, completedAt: '2026-10-05' };
		const oc = outcomeOf(enL, dT, doneP, '2026-10-08');
		assert(oc?.status === 'Completed' && 'completedAt' in oc && oc.completedAt === '2026-10-05', 'completed progress completes the line');
		assert(outcomeOf(enL, dT, notStarted('tr-d', 'E1001'), '2026-10-11')?.status === 'No-show' && outcomeOf(enL, dT, notStarted('tr-d', 'E1001'), '2026-10-10') === null, 'no-show only once the end date is past');
		assert(outcomeOf({ ...enL, status: 'No-show' }, dT, doneP, '2026-10-20')?.status === 'Completed', 'a no-show who completes later is Completed');
		const dSnap = { ...sm[0].snapshot!, supervisorId: 'E1041' };
		const dm = (i: number, status: MdpLine['status']): Mdp => ({ ...sm[0], id: `dm${i}`, employeeId: `E10${String(i).padStart(2, '0')}`, cycleId: sc.id, snapshot: dSnap, lines: [{ ...enL, id: `dl${i}`, status, completedAt: status === 'Completed' ? '2026-10-05' : undefined }] });
		const doneM = [dm(1, 'Completed')];
		assert(!reviewsDue(doneM, 'E1041', addCalendarDays('2026-10-05', 29)).length && reviewsDue(doneM, 'E1041', addCalendarDays('2026-10-05', 30)).length === 1 && !reviewsDue(doneM, 'E1002', '2027-01-01').length, 'a review is due to the supervisor from 30 days after completion');
		const remM = [dm(2, 'Enrolled')];
		const remB = [{ id: 'bd', cycleId: sc.id, courseKey: 'x', title: 'x', audience: { levels: [], clusters: [], locations: [], businesses: [] }, startDate: '', endDate: '', delivery: 'in-person' as const, capacity: 9, expenses: [], placed: ['dm2/dl2'], waitlist: [], trainingId: 'tr-d' }];
		const remOf = (who: string) => deliveryReminders(who, remM, remB, (id) => (id === 'tr-d' ? dT : undefined), () => 'x', '2026-09-30');
		assert(remOf('E1002')[0]?.kind === 'session' && remOf('E1041')[0]?.kind === 'session' && !remOf('E1003').length, 'a session tomorrow reminds the employee and the supervisor');
		const noShowRem = deliveryReminders('E1041', [dm(3, 'No-show')], [], () => undefined, () => 'x', '2026-10-20');
		assert(noShowRem[0]?.kind === 'no-show' && !deliveryReminders('E1041', [{ ...dm(3, 'No-show'), lines: [{ ...enL, status: 'No-show', rebatched: true }] }], [], () => undefined, () => 'x', '2026-10-20').length, 'team no-shows are reminded until re-batched');
		const repM = Array.from({ length: 20 }, (_, i) => dm(i + 1, i < 12 ? 'Completed' : i < 15 ? 'No-show' : 'HR Approved'));
		const repB = [{ ...remB[0], courseKey: sc.offerings[0].courseId, expenses: [{ ...courseFeeLine('e1', 2000), actual: 30000, actualNote: 'INV-1' }], placed: repM.slice(0, 15).map((m) => `${m.id}/${m.lines[0].id}`), trainingId: undefined }];
		const dRep = deliveryReport(sc, repM, repB, () => undefined, () => undefined);
		const dRow = dRep.rows[0];
		assert(dRep.rows.length === 1 && dRow.approved === 20 && dRow.enrolled === 15 && dRow.deliveredPct === 60 && dRow.actualCost === 30000 && dRow.perCompleted === 2500 && dRow.noShow === 3, 'delivery report: 60% delivered, 30,000 actual, 2,500 per completed person');
		const dCsv = deliveryCsv(sc, dRep).split(String.fromCharCode(13, 10));
		assert(dCsv.length === 3 && dCsv[2].includes('Total') && dRep.total.actualCost === 30000 && dCsv[0].includes('Planned Course fee') && dCsv[0].includes('Actual Travel & stay') && deliveryReport(sc, repM, [{ ...repB[0], expenses: [courseFeeLine('n', 2000)] }], () => undefined, () => undefined).rows[0].perCompleted === null, 'delivery CSV: a row per course, a totals row and planned and actual per head; no actual recorded, no cost per completed');
		// Notices (ld-tna-admin-notices): the banner and its countdown, decision notices, enrolment notices, deferred suggestions
		const bc = { ...sc, opens: '2026-10-01', closes: '2026-10-27' };
		const bText = (today: string) => cycleBanner(bc, { status: 'draft' }, true, today);
		assert(bText('2026-10-10')?.urgent === false && bText('2026-10-10')!.text.includes('open until') && bText('2026-10-20')?.text === '7 days left to submit your MDP' && bText('2026-10-24')?.text === '3 days left to submit your MDP' && bText('2026-10-26')?.text === '1 day left to submit your MDP' && bText('2026-10-26')!.urgent, 'the banner counts down in the last week');
		assert(cycleBanner(bc, { status: 'pending-supervisor' }, true, '2026-10-20') === null && cycleBanner(bc, undefined, false, '2026-10-20') === null && cycleBanner(bc, undefined, true, '2026-10-20')?.urgent === true, 'no banner once submitted or when not eligible');
		const dn = { ...dm(6, 'Supervisor Approved'), lines: [{ ...enL, id: 'a1', status: 'Supervisor Approved' as const }, { ...enL, id: 'a2', status: 'Rejected' as const }], log: [{ at: '2026-10-20T08:00:00Z', by: 'E1041', role: 'Supervisor' as const, action: 'Approved Excel' }, { at: '2026-10-20T08:01:00Z', by: 'E1041', role: 'Supervisor' as const, action: 'Rejected Word' }] };
		const dnN = decisionNotices(dn);
		assert(dnN.find((x) => x.kind === 'approved')?.text === '1 training approved by your supervisor' && dnN.find((x) => x.kind === 'rejected')?.text === '1 rejected by your supervisor' && !decisionNotices({ ...dn, seenAt: '2026-10-20T09:00:00Z' }).length, 'decision notices count what happened since the MDP was opened');
		assert(decisionNotices({ ...dn, seenAt: '2026-10-20T09:00:00Z', log: [...dn.log, { at: '2026-10-21T10:00:00Z', by: 'L&D Admin', role: 'HR' as const, action: 'Approved and locked' }] }).map((x) => x.kind).join() === 'hr', 'HR approval is a notice too');
		const enM = (daysAgo: number): Mdp => ({ ...dm(5, 'Enrolled'), log: [{ at: `${addCalendarDays('2026-10-20', -daysAgo)}T09:00:00Z`, by: 'L&D Admin', role: 'HR', action: 'Enrolled in x' }] });
		const enB = [{ ...remB[0], placed: ['dm5/dl5'] }];
		const enOf = (daysAgo: number) => deliveryReminders('E1041', [enM(daysAgo)], enB, (id) => (id === 'tr-d' ? dT : undefined), () => 'x', '2026-10-20').filter((r) => r.kind === 'enrolled');
		assert(enOf(3).length === 1 && enOf(3)[0].text.startsWith('First session') && !enOf(10).length, 'the supervisor sees a new enrolment for 7 days');
		const o0 = sc.offerings[0];
		const dWho = { level: o0.levels[0], cluster: o0.clusters[0] ?? null };
		const o1 = sc.offerings.find((o) => o.courseId !== o0.courseId && !eligible(o, dWho))!;
		const prevC = { ...sc, id: 'prev-c', status: 'closed' as const, period: '2025-2026' };
		const prevM: Mdp = { ...sm[0], id: 'pm', cycleId: 'prev-c', employeeId: 'E1001', lines: [{ id: 'p1', category: o0.category, offeringId: o0.id, source: 'Self', status: 'Deferred', reason: 'Below minimum batch size' }, { id: 'p2', category: o1.category, offeringId: o1.id, source: 'Self', status: 'Deferred', reason: 'Below minimum batch size' }] };
		const sug = deferredFromLast([prevC, sc], [prevM], 'E1001', sc, dWho, []);
		assert(sug.length === 2 && sug[0].offering?.courseId === o0.courseId && !sug[1].offering && sug[0].reason === 'Below minimum batch size' && !deferredFromLast([prevC, sc], [prevM], 'E1001', sc, dWho, [{ id: 'c1', category: o0.category, offeringId: o0.id, source: 'Self', status: 'Proposed' }])[0].offering, 'deferred lines of the last closed cycle are suggested, addable only when still open and not chosen');
		// Master Sheet import (ld-tna-master-import): parse and clean, diff, apply
		const msLv = seedLevels();
		const msCl = seedClusters();
		assert('error' in parseTab('Name,Email\nA,b', msLv, msCl), 'a file with another header is refused');
		const dTab = parseTab('Designation,Level\nOfficer ,Junior\nofficer,Junior\nArea Coordinator,Senior', msLv, msCl) as ParsedTab;
		assert(dTab.tab === 'designations' && dTab.designations.length === 1 && dTab.designations[0].name === 'Officer' && dTab.duplicates === 1 && dTab.problems[0]?.row === 4 && dTab.problems[0].reason === 'Unknown level "Senior"', 'designations: trimmed, duplicates dropped, unknown levels reported by row');
		const cat0 = seedCatalogueMS();
		const common = cat0.categories.find((c) => c.id === 'cat-common')!;
		const allLv = msLv.map((l) => l.id);
		const tick = (lv: string[]) => allLv.map((id) => (lv.includes(id) ? 'Y' : '')).join(',');
		const msRows = common.subs.flatMap((sb) => sb.types.map((t) => ({ sub: sb.name, title: t.name, lv: t.seenBy?.levels.length ? t.seenBy.levels : allLv })));
		const [gone, moved, ...kept] = msRows;
		const csv = ['Category,Training Title,Top,Mid,Junior', ...kept.map((r) => `${r.sub},"${r.title}",${tick(r.lv)}`), `${moved.sub},"${moved.title}",✓,,`, 'IT Skills,Data Storytelling,,1,yes', 'Physio,,Y,,', 'Leadership,Coaching,Y,,', `${kept[0].sub},"${kept[0].title}",${tick(kept[0].lv)}`].join('\n');
		const cTab = parseTab(csv, msLv, msCl) as ParsedTab;
		assert(cTab.tab === 'common' && cTab.duplicates === 1 && cTab.problems.map((x) => x.reason).join('|') === 'No training title|Unknown category "Leadership"' && cTab.offerings.some((o) => o.title === 'Data Storytelling' && o.levels.join() === 'mid,junior'), 'common: ticks Y/✓/1/yes, problems and duplicates');
		const noExec = seedDesignations().filter((x) => x.name.trim().toLowerCase() !== 'executive');
		const md = diffSheet({ common: cTab }, cat0.categories, cat0.courses, noExec, msLv, msCl, EMPLOYEES);
		assert(md.added.map((x) => x.title).join() === 'Data Storytelling' && md.changed.length === 1 && md.changed[0].title === moved.title && md.changed[0].levels.join() === 'top' && md.removed.length === 1 && md.removed[0].title === gone.title && md.removed.every((x) => x.tab === 'common'), 'diff: new, changed and removed offerings, only in the loaded tab');
		assert(md.unmapped.some((x) => x.name === 'Executive' && x.count === EMPLOYEES.filter((e) => e.designation === 'Executive').length) && diffSheet({}, cat0.categories, cat0.courses, seedDesignations(), msLv, [], EMPLOYEES).uncovered.length === new Set(EMPLOYEES.map((e) => e.department)).size, 'unmapped designations with headcounts, and departments no cluster covers');
		const before = JSON.stringify(cat0.categories);
		const scOfferings = JSON.stringify(sc.offerings);
		const applied = applySheet(md, cat0.categories, cat0.courses, seedDesignations(), msLv, msCl);
		const types = applied.categories.flatMap((c) => c.subs.flatMap((sb) => sb.types));
		const ds = types.find((t) => t.name === 'Data Storytelling');
		assert(!!ds && ds.active && ds.seenBy?.levels.join() === 'mid,junior' && applied.courses.some((c) => c.id === ds.courseId && c.competency === 'IT Skills') && types.find((t) => t.name === moved.title)?.seenBy?.levels.join() === 'top' && types.find((t) => t.name === gone.title)?.active === false, 'apply: new course and offering, changed levels, removed offering switched off');
		assert(JSON.stringify(cat0.categories) === before && JSON.stringify(sc.offerings) === scOfferings, 'applying leaves the inputs and a published cycle’s offerings untouched');
		const smp = sampleSheet(cat0.categories, seedDesignations(), msLv);
		const smpDiff = diffSheet({ designations: parseTab(smp.designations, msLv, msCl) as ParsedTab, common: parseTab(smp.common, msLv, msCl) as ParsedTab }, cat0.categories, cat0.courses, seedDesignations(), msLv, msCl, EMPLOYEES);
		assert(smpDiff.added.length === 1 && smpDiff.changed.length === 1 && smpDiff.removed.length === 1 && !smpDiff.problems.length && !smpDiff.designations.length, 'the guide’s sample sheet shows one new, one changed and one removed offering');
		const byPlace = EMPLOYEES.filter((e) => e.location === 'Plant A' || e.location === 'Plant B');
		assert(byPlace.length > 0 && members({ ...emptyRule(), locations: ['Plant A', 'Plant B'] }, EMPLOYEES).length === byPlace.length && members({ departments: ['Factory'], employmentTypes: [], designations: [], categories: [], include: [], exclude: [] }, EMPLOYEES).length > 0, 'a Location rule matches by work location; rules saved before it still work');
		// Calendar and budget (ld-tna-calendar-budget)
		const K0 = sc.offerings[0].category;
		const calB = [{ ...repB[0], startDate: '2027-03-02' }, { ...remB[0], id: 'bn', courseKey: 'new:abc', expenses: [courseFeeLine('e2', 1000)], placed: ['dm21/dl21'], trainingId: undefined }];
		const calM = [...repM, dm(21, 'Scheduled')];
		const sp = spend(sc, calB);
		assert(sp.total.planned === 31000 && sp.total.actual === 30000 && sp.byCategory.Additional.planned === 1000 && sp.byCategory.Additional.actual === 0 && sp.byCategory[K0].planned === deliveryReport(sc, repM, repB, () => undefined, () => undefined).rows[0].plannedCost && sp.byMonth.get('2027-03')?.planned === 30000 && sp.total.heads['Course fee']?.actual === 30000, 'spend: planned from expense lines, actual as recorded; a new course counts as Additional; by month and head; matches the delivery report');
		const bl = budgetLines({ total: 40000, byCategory: { [K0]: { amount: 25000 } } }, sp, { course: (k) => k, batch: (k) => k });
		assert(bl.length === 2 && bl[0].remaining === 9000 && bl[0].over === 0 && bl[1].label === K0 && bl[1].over === 5000 && bl[1].remaining === -5000, 'budget lines: remaining and over for the total and a category');
		const draft = { courseKey: sc.offerings[0].courseId, startDate: '2027-04-01', placed: Array.from({ length: 15 }, (_, i) => `p${i}`), capacity: 15, expenses: [courseFeeLine('d', 2000)] };
		const ob = warnings({ ...sc, budget: { total: 1000000, byCategory: { [K0]: { amount: 40000 } } } }, calM, calB, draft);
		assert(ob.length === 1 && ob[0].label === K0 && ob[0].by === 20000 && !warnings({ ...sc, budget: undefined }, calM, calB, draft).length && warnings({ ...sc, budget: { total: 1, byCategory: {} } }, calM, calB, { ...draft, id: calB[0].id }).some((w) => w.kind === 'total'), 'warnings: the category overrun; nothing without a budget; over the total is flagged, never blocked');
		// Expense lines (ld-tna-period-budget): the spec's planned and actual examples
		const xb = { placed: Array.from({ length: 25 }, (_, i) => `x${i}`), capacity: 25, expenses: [{ id: '1', head: 'Trainer fee' as const, basis: 'fixed' as const, planned: 20000, note: '', actual: 20000, actualNote: 'SB-114' }, { id: '2', head: 'Venue' as const, basis: 'fixed' as const, planned: 5000, note: '', actual: 4500 }, { id: '3', head: 'Food & refreshments' as const, basis: 'person' as const, planned: 400, note: '', actual: 9600 }, { id: '4', head: 'Materials' as const, basis: 'person' as const, planned: 200, note: '' }, { id: '5', head: 'Travel & stay' as const, basis: 'fixed' as const, planned: 0, note: 'Not planned', actual: 3000 }] };
		assert(plannedOf(xb).total === 40000 && costPerHead(xb) === 1600 && actualOf(xb).total === 37100 && actualOf({ expenses: [courseFeeLine('a', 5)] }).total === null, 'a batch: planned 40,000 at 1,600 a head, actual 37,100, none recorded is null');
		assert(budgetError({ total: 100, byCategory: {}, byMonth: { '2027-03': { amount: 50, heads: { Venue: 40, Materials: 20 } } } }) === 'The heads add up to more than the amount' && !budgetError({ total: 100, byCategory: {}, byCourse: { k: { amount: 500 } } }), 'heads stay within their amount; course allocations may exceed the total');
		// The average per course (total / courses with demand): one course with demand, so its average is the whole total
		const avgC = { ...sc, budget: { total: 20000, byCategory: {} } };
		assert(overAverage(avgC, calM, calB).some((a) => a.key === calB[0].courseKey && a.by === 10000) && overTotal(avgC, calB) === 11000 && !overTotal({ ...avgC, budget: { total: 40000, byCategory: {} } }, calB), 'a course above the average per course; planned over the total is flagged');
		// E-learning courses (the MDP's Course column) count in the budget beside the trainings, once per course for everyone enrolled
		const elM = ['E1001', 'E1002', 'E1003'].map((e, i) => ({ id: `elm${i}`, cycleId: sc.id, employeeId: e, status: i < 2 ? 'approved' : 'pending-hr', lines: [], courses: [{ id: `c${i}`, category: 'IT Skills', trainingId: 't-33' }], contact: { email: '', mobile: '', qualification: '' }, updatedAt: '', log: [] }) as Mdp);
		const elC = { ...sc, coursePlans: { 'el:t-33': { expenses: [courseFeeLine('c', 1000)] } }, budget: { total: 31500, byCategory: {} } };
		const elS = spend(elC, calB, elM);
		assert(courseDemand(elC, elM).length === 1 && courseDemand(elC, elM)[0].people.length === 2 && elS.total.planned === 33000 && elS.byCategory['IT Skills'].planned === 2000 && elS.byCourse.get('el:t-33')?.planned === 2000 && overTotal(elC, calB, elM) === 1500 && !overTotal(elC, calB), 'e-learning courses in approved MDPs are costed for everyone enrolled and count in the budget');
		const cal = calendar(sc, courseSummary(sc, calM, calB));
		const marI = cal.months.indexOf('2027-03');
		assert(calendar({ ...sc, training: { from: '2027-01-10', to: '2027-12-31' } }, []).months.join() === Array.from({ length: 12 }, (_, i) => `2027-${String(i + 1).padStart(2, '0')}`).join(), 'calendar: the months of the training period');
		assert(cal.months.length === 10 && cal.months[0] === '2026-09' && cal.months[9] === '2027-06' && marI === 6 && cal.cells.some((m) => m.get('2027-03')!.length === 1) && cal.totals[marI].people === 15 && cal.totals[marI].cost === 30000 && cal.totals.reduce((n, t) => n + t.batches, 0) === 1, 'calendar: Sep to Jun, a batch in its start month, month totals add up');
		// One TNA page (ld-tna-one-page): views to stages, open stages, landing, default cycle, old addresses
		assert(stageOf('review') === 'collect' && stageOf('calendar') === 'plan' && stageOf('delivery') === 'deliver' && stageOf('setup') === 'setup' && stageOf('level') === null, 'each view maps to its stage');
		assert(!stageOpen('collect', 'draft') && stageOpen('collect', 'published') && !stageOpen('plan', 'published') && stageOpen('plan', 'closed') && stageOpen('deliver', 'closed') && stageOpen('setup', 'draft'), 'Collect opens at publish, Plan and Deliver at close');
		assert(landing({ status: 'draft' }) === 'setup' && landing({ status: 'published' }) === 'review' && landing({ status: 'closed' }) === 'calendar', 'a cycle lands where its status calls for');
		const wsC = [{ id: 'd', status: 'draft' as const, period: '2027-2028' }, { id: 'c1', status: 'closed' as const, period: '2024-2025' }, { id: 'c2', status: 'closed' as const, period: '2025-2026' }, { id: 'p', status: 'published' as const, period: '2026-2027' }];
		assert(defaultCycle(wsC)?.id === 'p' && defaultCycle(wsC.filter((c) => c.id !== 'p'))?.id === 'c2' && defaultCycle([wsC[0]])?.id === 'd' && !defaultCycle([]), 'default cycle: published, else the latest closed, else the latest draft');
		const at = (q: string) => resolve(new URLSearchParams(q), wsC);
		assert(at('').cycle?.id === 'p' && at('').view === 'review' && at('?cycle=c1').view === 'calendar' && at('?view=lister').section === 'master' && at('?view=cycles').view === 'cycles' && at('?cycle=gone').missing && at('?cycle=c2&view=plan').stage === 'plan' && resolve(new URLSearchParams(''), []).view === 'cycles', 'resolve: default cycle and landing, master views, the list, a missing cycle');
		assert(legacyNeeds(new URLSearchParams('tab=lister')) === '?view=lister' && legacyNeeds(new URLSearchParams('tab=demand&cycle=c&folder=a/b')) === '?view=demand&cycle=c&folder=a%2Fb' && legacyNeeds(new URLSearchParams('tab=plan')) === '?view=level' && legacyNeeds(new URLSearchParams('')) === '?view=level', 'old Training Needs links');
		assert(legacyCycles(new URLSearchParams('cycle=c&view=report')) === '?cycle=c&view=demand&show=report' && legacyCycles(new URLSearchParams('cycle=c')) === '?cycle=c' && legacyCycles(new URLSearchParams('cycle=c&view=plan&course=x')) === '?cycle=c&view=plan&course=x' && legacyCycles(new URLSearchParams('')) === '', 'old TNA Cycles links');
		// The guide in two languages (ld-demo-guide-bangla-motion): every text in English and in Bangla script
		const gc = { today: '2026-10-20', cycleId: 'c', employeeId: 'E1001', supervisorId: 'E1041', mdpId: 'm', trainerId: 'E1002' };
		const BN = /[ঀ-৿]/;
		const texts = [...[...STEPS, ...MAP_STEPS].flatMap((st) => [st.title, st.text, ...(st.action ? [st.action.label] : [])]), ...Object.values(CARD).flatMap((c) => [c.title, c.text])];
		assert(texts.every((t) => textOf(t, gc, 'en').trim() && !BN.test(textOf(t, gc, 'en')) && BN.test(textOf(t, gc, 'bn'))), 'every guide text has English and Bangla');
		assert([...Object.values(ACTS), ...Object.values(MAP_ACTS), ...Object.values(AS_LABEL), ...Object.values(UI)].every((b) => b.en.trim() && BN.test(b.bn)), 'act names, roles and buttons have Bangla');
		const tasks = STEPS.filter((st) => st.task);
		// The journey (ld-full-journey-guide, ld-journey-guide-course-build): seventeen acts in order, every role, twelve tasks each with a target, four action steps
		assert(tasks.length === 15 && tasks.every((st) => !!st.target && !st.action) && STEPS.filter((st) => st.action).length === 7, `fifteen practice tasks, each with a target; seven action steps (${tasks.length}, ${STEPS.filter((st) => st.action).length})`);
		assert(STEPS.every((st, i) => !i || st.act >= STEPS[i - 1].act) && new Set(STEPS.map((st) => st.act)).size === 17 && ['admin', 'employee', 'supervisor', 'trainer'].every((r) => STEPS.some((st) => st.as === r)), 'the journey runs acts 1 to 15 in order and visits every role');
		assert(MAP_STEPS.length === 6 && MAP_STEPS.every((st) => !!st.target && !st.task && !st.action), 'the map tour: six steps, each pointing at the map, nothing done for real');
		assert(scoreLine(8, 9, 'en') === 'You did 8 of 9 tasks yourself' && BN.test(scoreLine(8, 9, 'bn')), 'the practice score in both languages');
		assert(digits(28, 'bn') === '২৮' && digits(28, 'en') === '28' && stepOf(4, 28, 'bn') === 'ধাপ ৪ / ২৮', 'Bangla digits in the counter');
		// Batches (ld-tna-batches): priority, fill, waitlist, audience, date window, minimum
		const pl = (ref: string, emp: string, source: MdpLine['source'], at: string, levelId = 'junior', clusterId = 'sales'): PoolLine => ({ ref, mdpId: `m-${ref}`, employeeId: emp, line: { id: ref, category: 'Soft Skills', offeringId: 'x', source, status: 'HR Approved' }, snapshot: { ...snap, levelId, clusterId }, submittedAt: at });
		const sup1 = pl('s', 'E2001', 'Supervisor', '2026-07-09');
		const hr1 = pl('h', 'E2002', 'HR', '2026-07-08');
		const early = pl('e', 'E2003', 'Self', '2026-07-02');
		const lateL = pl('l', 'E2004', 'Self', '2026-07-05');
		assert([lateL, sup1, early, hr1].sort(priority).map((p) => p.ref).join() === 's,h,e,l', 'priority: supervisor, HR, self, then earliest submit');
		const anyone = { levels: [], clusters: [], locations: [], businesses: [] };
		const f1 = fill(anyone, 2, [lateL, sup1, early, hr1], []);
		assert(f1.placed.join() === 's,h' && f1.waitlist.join() === 'e,l', 'fill up to capacity, the rest on the waitlist');
		assert(fill(anyone, 1, [lateL, sup1, early, hr1], ['l']).placed.join() === 'l', 'earlier waitlists go first');
		assert(!fill({ ...anyone, levels: ['mid'] }, 5, [early], []).placed.length && fill({ ...anyone, clusters: ['sales'] }, 5, [early], []).placed.length === 1, 'the audience filters by level and cluster');
		assert(fill(anyone, 5, [early, { ...lateL, employeeId: 'E2003', ref: 'e2' }], []).placed.join() === 'e', 'one placement per person per course');
		assert(!!dateError(cyc, '2026-11-20', '2026-12-10') && !!dateError(cyc, '2027-06-20', '2027-07-02') && !!dateError(cyc, '2026-12-10', '2026-12-01') && dateError(cyc, '2026-12-01', '2026-12-15') === null, 'batches run within the training period');
		const bat = { id: 'b', cycleId: 'c1', courseKey: 'k', title: 'T', audience: anyone, startDate: '', endDate: '', delivery: 'in-person' as const, capacity: 20, expenses: [], placed: ['a', 'b', 'c', 'd'], waitlist: [] };
		assert(belowMinimum(bat, 10) && !belowMinimum({ ...bat, delivery: 'online' }, 10) && !belowMinimum(bat, 4), 'below minimum: in person only');
		assert(Object.keys(TNA_POPULAR).every((t) => sc.offerings.some((o) => o.typeId === t)), 'popular sample courses are real Types');
	}

	// Catalogue draft (course-lister-review-publish)
	{
		const live: Category[] = [
			{ id: 'c', name: 'Compliance', active: true, certificateDesign: 'classic', subs: [{ id: 's', name: 'Privacy', active: true, types: [{ id: 'ty', name: 'GDPR', active: true, courseId: 'k1' }, { id: 'ty2', name: 'Local', active: true, courseId: 'k2' }] }] }
		];
		const [a, b] = [{ ...trainings[0], id: 'a', title: 'Intro', categoryId: 'c', subCategoryId: 's', typeId: 'ty', status: 'published' as const }, { ...trainings[1], id: 'b', title: 'Basics', categoryId: 'c', subCategoryId: 's', typeId: undefined, status: 'draft' as const }];
		const ts: Training[] = [a, b];
		const copy = () => structuredClone(live);
		assert(changes(live, undefined, ts).length === 0 && changes(live, { categories: copy(), placements: {}, courses: [] }, ts).length === 0, 'no draft or an identical draft gives no changes');
		const one = (edit: (d: Category[]) => void, want: string) => {
			const d = copy();
			edit(d);
			const r = changes(live, { categories: d, placements: {}, courses: [] }, ts);
			assert(r.length === 1 && r[0].startsWith(want), `one change: ${want} (got ${r.join('; ')})`);
		};
		one((d) => (d[0].name = 'Rules'), 'Renamed: Compliance to Rules');
		one((d) => d[0].subs.push({ id: 'n', name: 'Fire', active: true, types: [] }), 'New subject: Compliance / Fire');
		one((d) => (d[0].subs[0].types = d[0].subs[0].types.filter((t) => t.id !== 'ty2')), 'Deleted type: Compliance / Privacy / Local');
		one((d) => (d[0].subs[0].active = false), 'Hidden: Compliance / Privacy');
		one((d) => (d[0].seenBy = { levels: ['top'], clusters: [] }), 'Who can see changed: Compliance');
		const moved = changes(live, { categories: copy(), placements: { a: { categoryId: 'c', subCategoryId: 's', typeId: 'ty2' }, b: { categoryId: 'c', subCategoryId: 's' } }, courses: [] }, ts);
		assert(moved.length === 1 && moved[0] === 'Moved: Intro from Compliance / Privacy / GDPR to Compliance / Privacy / Local', 'a moved course gives one entry with both paths');
		const liveC = [{ id: 'k1', title: 'GDPR', defaultType: 'In-house' as const, competency: 'Functional' as const }];
		const det = changes(live, { categories: copy(), placements: {}, courses: [{ ...liveC[0], costPerHead: 500 }, { id: 'k9', title: 'New', defaultType: 'External', competency: 'Physio' }] }, ts, liveC);
		assert(det.join() === 'Course details changed: GDPR' && !changes(live, { categories: copy(), placements: {}, courses: structuredClone(liveC) }, ts, liveC).length, 'a course detail change gives one entry; a new course none of its own');
		const at = (t: Training) => ({ categoryId: t.categoryId, subCategoryId: t.subCategoryId, typeId: t.typeId });
		const gone = copy();
		gone[0].subs[0].types = [];
		assert(checks(gone, ts, at).noFolder.join() === 'a', 'a placement pointing at a deleted type has no folder');
		const ok = checks(live, ts, at);
		assert(ok.noFolder.length === 0 && ok.noType.join() === 'b' && ok.empty.join() === 'ty2' && ok.unpublished.length === 0 && ok.hiddenBy.length === 0, 'a course in a subject is not in a type, and is counted only there');
		const typed = checks(live, [a, { ...b, typeId: 'ty2' }], at);
		assert(typed.noType.length === 0 && typed.empty.length === 0 && typed.unpublished.join() === 'b', 'a course in a type is not flagged; an unpublished one is counted');
		const hid = copy();
		hid[0].subs[0].active = false;
		assert(checks(hid, ts, at).hiddenBy.join() === 'a', 'courses under a hidden subject are counted');
	}

	// Course lister store writes to the draft (course-lister-review-publish). Only where there is no real storage (the SSR self-check run), so a browser run never touches saved data
	if (typeof localStorage === 'undefined') {
		const mem = new Map<string, string>();
		const g = globalThis as { localStorage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> };
		g.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
		try {
			const st = new TrainingStore();
			st.load();
			const liveCats = st.categories.length;
			assert(!st.draft && !st.addCategory('Draft only') && st.categories.length === liveCats && st.draft!.categories.some((c) => c.name === 'Draft only'), 'a folder edit goes to the draft, live is unchanged');
			st.discardCatalogue();
			assert(!st.draft && st.folders === st.categories && st.addCategory('') && !st.draft, 'discard drops the draft; a refused edit starts none');

			const [c0] = st.categories;
			const s0 = c0.subs[0];
			// `other` already sits in a type outside this category; `t` is any other course
			const other = st.trainings.find((x) => x.typeId && x.categoryId !== c0.id)!;
			const t = st.trainings.find((x) => x.subCategoryId !== s0.id && x.id !== other.id)!;
			const before = { cat: t.categoryId, sub: t.subCategoryId };
			const ty0 = s0.types[0].id;
			st.assignTo([t.id], c0.id, s0.id, ty0);
			assert(t.categoryId === before.cat && t.subCategoryId === before.sub && st.placementOf(t).typeId === ty0, 'a move goes to the draft, the course itself is unchanged');
			assert(!!st.deleteSub(c0.id, s0.id) && st.useOf(s0.id) > 0, 'a folder a draft placement uses cannot be deleted');

			const otherAt = { cat: other.categoryId, sub: other.subCategoryId };
			st.renameCategory(c0.id, 'Renamed in draft');
			// The seed has every course in a type; an older course sitting in a subject is what blocks
			Object.assign(st.trainings.find((x) => x.id !== t.id && x.id !== other.id)!, { typeId: undefined });
			assert(!!st.publishCatalogue() && !!st.draft, 'publish is refused while a course is not in a type');
			for (const x of st.trainings) if (!st.placementOf(x).typeId) st.assignTo([x.id], c0.id, s0.id, ty0);
			assert(!st.publishCatalogue(), 'publish succeeds once every course is in a type');
			assert(!st.draft && st.categories[0].name === 'Renamed in draft' && t.typeId === ty0 && other.categoryId === otherAt.cat && other.subCategoryId === otherAt.sub, 'publish copies folders, applies the moved course and leaves others as they were');

			st.categories[0].subs[0].types.push({ id: 'tmp-type', name: 'Temp', active: true, courseId: 'tmp-course' });
			st.deleteType(c0.id, s0.id, 'tmp-type');
			const loose = st.trainings.find((x) => x.id !== t.id)!;
			Object.assign(loose, { categoryId: c0.id, subCategoryId: s0.id, typeId: 'tmp-type' });
			assert(!!st.publishCatalogue() && !!st.draft, 'publish is refused while a course has no folder');
			const liveName = st.categories[0].name;
			st.renameCategory(c0.id, 'Thrown away');
			st.discardCatalogue();
			assert(!st.draft && st.categories[0].name === liveName, 'discard leaves live untouched');

			// Catalogue CSV: export, parse back, import into the draft
			const fresh = new TrainingStore();
			fresh.load();
			const code = fresh.trainings[0].code;
			const csv = catalogueCsv(fresh.folders, fresh.trainings, fresh.placementOf);
			const back = parseCatalogueCsv('\uFEFF' + csv, fresh.trainings);
			const untyped = checks(fresh.folders, fresh.trainings, fresh.placementOf).noType.length;
			assert(back.problems.length === untyped && back.problems.every((x) => x.reason.includes('needs a type')) && back.rows.filter((r) => r.code).length === fresh.trainings.length - untyped, 'an exported catalogue parses back; courses not in a type are reported');
			assert(parseCatalogueCsv(`Category,Subject,Type,Code\nA,B,,${code}`, fresh.trainings).problems[0]?.reason === 'A course or training needs a type', 'a coded row without a type is reported');
			assert(parseCatalogueCsv('Category,Subject,Type,Code\n"Safety, Fire",Drills,Basics,' + code, fresh.trainings).rows[0].category === 'Safety, Fire', 'a quoted cell keeps its comma');
			const bad = parseCatalogueCsv('Category,Subject,Type,Code\n,X,,\nA,,T,\nA,,,' + code + '\nA,B,,NOPE-1', fresh.trainings).problems.map((x) => x.reason);
			assert(bad.length === 4 && bad[3].includes('NOPE-1'), 'rows with no category, a type or course without subject, or an unknown code are reported');
			const res = fresh.importCatalogue(parseCatalogueCsv(`Category,Subject,Type,Code\nNew Cat,New Sub,New Type,${code.toLowerCase()}\nNew Cat,Empty Sub,,`, fresh.trainings).rows);
			const moved = fresh.trainings[0];
			assert(res.folders === 4 && res.moved === 1 && fresh.categories.every((c) => c.name !== 'New Cat') && fresh.typeName(moved.categoryId, moved.subCategoryId, moved.typeId) !== 'New Type' && fresh.folders.find((c) => c.name === 'New Cat')!.subs[0].types[0].id === fresh.placementOf(moved).typeId, 'import makes folders and moves by code in the draft only');
			assert(fresh.importCatalogue(parseCatalogueCsv(`Category,Subject,Type,Code\nnew cat,new sub,new type,${code}`, fresh.trainings).rows).folders === 0, 'importing again matches folders by name and adds nothing');
			assert(kindCount([]) === '0 courses' && kindCount(fresh.trainings).includes('training'), 'kind count names courses and trainings');

			// Course records (ld-tna-doc-master-data): one course, many placements, edited through the draft
			const cs = new TrainingStore();
			cs.reset();
			const placesOf = (courseId: string) => cs.folders.flatMap((c) => c.subs.flatMap((s) => s.types.filter((x) => x.courseId === courseId).map((x) => ({ s, t: x }))));
			const courseNamed = (title: string) => cs.courseList.find((c) => c.title === title)!;
			const eff = courseNamed('Workplace Efficiency & Productivity Improvement');
			const n0 = cs.courses.length;
			assert(!cs.addType('cat-common', 'sub-physio', ' presentation skills ') && cs.courseList.length === n0, 'a Type with an existing title places that course');
			const pres = courseNamed('Presentation Skills').id;
			assert(placesOf(pres).length === 2 && placesOf(pres).some((p) => p.s.id === 'sub-physio' && p.t.name === 'Presentation Skills') && cs.courses.length === n0, 'the new Type takes the course title, in the draft only');
			assert(!cs.addType('cat-common', 'sub-physio', 'Neck Care') && courseNamed('Neck Care')?.competency === 'Physio' && cs.courseList.length === n0 + 1, "a new title makes a course with its subject's competency");
			assert(!cs.addType('cat-functional', 'sub-fn-it', 'Cloud Basics') && courseNamed('Cloud Basics')?.competency === 'Functional', 'other subjects give Functional');
			const neck = placesOf(courseNamed('Neck Care').id)[0].t;
			assert(cs.renameType('cat-common', 'sub-physio', neck.id, ' change management ') === 'A course with this name exists', 'a rename onto another course is refused');
			const presSoft = placesOf(pres).find((p) => p.s.id === 'sub-soft')!.t;
			assert(!cs.renameType('cat-common', 'sub-soft', presSoft.id, 'Presenting with Impact') && placesOf(pres).every((p) => p.t.name === 'Presenting with Impact') && cs.courseOf(pres)?.title === 'Presenting with Impact', 'a rename renames the course in every place');
			cs.deleteType('cat-common', 'sub-physio', placesOf(pres).find((p) => p.s.id === 'sub-physio')!.t.id);
			assert(placesOf(pres).length === 1 && !!cs.courseOf(pres), 'deleting one placement keeps the course');
			const neckCourse = neck.courseId;
			cs.deleteType('cat-common', 'sub-physio', neck.id);
			assert(!cs.courseOf(neckCourse), 'the last placement takes the course with it');
			cs.updateCourse(eff.id, { defaultType: 'External', durationHours: 6, costPerHead: 1200 });
			assert(changes(cs.categories, cs.draft, cs.trainings, cs.courses).includes('Course details changed: Workplace Efficiency & Productivity Improvement') && cs.courses.find((c) => c.id === eff.id)?.costPerHead === undefined, 'course details change in the draft and are listed');
			cs.updateCourse(eff.id, { durationHours: undefined });
			assert(!('durationHours' in cs.courseOf(eff.id)!), 'a cleared detail is dropped');
			assert(!cs.publishCatalogue() && cs.courses.find((c) => c.id === eff.id)?.costPerHead === 1200 && !cs.courses.some((c) => c.id === neckCourse) && cs.courses.some((c) => c.title === 'Cloud Basics'), 'publish replaces live courses');
			cs.updateCourse(eff.id, { costPerHead: 1 });
			cs.discardCatalogue();
			assert(cs.courses.find((c) => c.id === eff.id)?.costPerHead === 1200, 'discard keeps live courses');
			const imp = new TrainingStore();
			imp.reset();
			const n1 = imp.courses.length;
			imp.importCatalogue(parseCatalogueCsv('Category,Subject,Type,Code\nCommon Training,Physio,stress management,', imp.trainings).rows);
			const stress = imp.courseList.find((c) => c.title === 'Stress Management')!;
			assert(imp.courseList.length === n1 && imp.folders[0].subs.find((s) => s.id === 'sub-physio')!.types.some((x) => x.courseId === stress.id && x.name === 'Stress Management'), 'an imported Type with an existing title places that course');
			// Editing a rerun through the form keeps its link to the first course
			const rerun = st.trainings[0];
			rerun.batchOf = 'root-course';
			st.update(fromDraft({ ...toDraft(rerun), title: 'Edited rerun' }, { ...rerun, participants: rerun.participants }));
			assert(st.byId(rerun.id)?.title === 'Edited rerun' && st.byId(rerun.id)?.batchOf === 'root-course', 'an edited rerun keeps batchOf');
			// TNA cycle store (ld-tna-cycle-mdp)
			const tc = new CycleStore();
			tc.ensure();
			const pubC = tc.published!;
			const T0 = todayIso();
			const nextId = tc.createCycle(T0);
			assert(!!pubC && tc.publish(nextId) === `${pubC.period} is still published`, 'only one cycle is published at a time');
			assert(!!tc.updateCycle(pubC.id, { rules: defaultRules() }, T0) && tc.updateCycle(pubC.id, { closes: addCalendarDays(pubC.closes, 5) }, T0) === null && !!tc.deleteCycle(pubC.id), 'a published cycle keeps its rules, takes a later close date, and is not deleted');
			assert(!tc.deleteCycle(nextId) && !tc.byId(nextId), 'a draft cycle can be deleted');
			const tc2 = new CycleStore();
			tc2.ready = true;
			const freshId = tc2.createCycle(T0);
			assert(tc2.publish(freshId) === 'Set the training budget' && !tc2.setBudget(freshId, { total: 100000, byCategory: {} }), 'publishing needs a budget total (ld-tna-period-budget)');
			const liveCatsT = trainingStore.categories;
			trainingStore.categories = [];
			const none = tc2.publish(freshId);
			trainingStore.categories = liveCatsT;
			trainingStore.addCategory('Draft only, not offered');
			assert(none === 'No Type in the catalogue can be offered' && !tc2.publish(freshId) && tc2.byId(freshId)!.offerings.length === offeringsOf(freshId, trainingStore.categories, trainingStore.courses, groupStore.levels.map((l) => l.id)).length && tc2.byId(freshId)!.offerings.length > 0 && !tc2.byId(freshId)!.offerings.some((o) => o.path.categoryName === 'Draft only, not offered'), 'publish needs offerings and ignores the course-lister draft');
			trainingStore.discardCatalogue();
			const m1 = tc.startMdp(pubC.id, 'E1041', T0)!;
			assert(!!m1 && tc.startMdp(pubC.id, 'E1041', T0)!.id === m1.id, 'one MDP per person per cycle');
			assert(m1.contact.email === employeeById('E1041')!.email && m1.contact.mobile === employeeById('E1041')!.mobile && !m1.contact.qualification, 'a new MDP starts with the master’s official email and mobile');
			const o = (t: string) => `${pubC.id}:${t}`;
			const L = (lid: string, category: TnaCategory, t: string): MdpLine => ({ id: lid, category, offeringId: o(t), source: 'Self', status: 'Proposed' });
			const lines = [L('x1', 'Soft Skills', 'type-soft-negotiation-master-class'), L('x2', 'IT Skills', 'type-it-excel-essentials-basic-level'), L('x3', 'Physio', 'type-physio-text-neck-syndrome'), L('x4', 'Functional', 'type-fn-sales-b2b-lead-generation')];
			assert(tc.saveDraft(m1.id, { lines, contact: { email: 'mahbub@mail.example', mobile: '01711111111', qualification: 'MBA' }, manualSupervisorId: 'E1042' }, T0) === null, 'a draft saves');
			assert(tc.submit(m1.id, 'E1041', T0)?.acknowledge === 'Confirm the MDP before you submit' && m1.status === 'draft', 'V8: submit needs the confirmation');
			assert(tc.submit(m1.id, 'E1041', T0, true) === null && m1.acknowledged?.by === 'E1041' && m1.snapshot?.name === 'Mahbub Alam' && !!m1.snapshot.dob && !!m1.snapshot.joiningDate && !!m1.snapshot.currentPosition && m1.snapshot.supervisorEmail === employeeById('E1042')!.email && m1.status === 'pending-supervisor' && m1.snapshot?.manualSupervisor === true && m1.snapshot.supervisorId === 'E1042' && m1.snapshot.email === 'mahbub@mail.example' && m1.snapshot.levelName === 'Top', 'submit: Pending Supervisor with the record, manual supervisor kept');
			assert(tc.reopen(m1.id, T0) && m1.status === 'draft' && !m1.acknowledged && m1.log.at(-1)!.action === 'Taken back to edit', 'Edit or Withdraw takes it back to Draft, logged, and needs a new acknowledgment');
			assert(tc.submit(m1.id, 'E1041', T0, true) === null && tc.reopen(m1.id, T0, 'withdraw') && m1.log.at(-1)!.action === 'Withdrawn' && m1.status === 'draft', 'Withdraw is logged');
			// The store itself refuses someone the cycle doesn't cover (ld-tna-mdp-record)
			const keepBiz = pubC.businesses;
			const foodsDraft = tc.mdps.find((x) => x.cycleId === pubC.id && x.status === 'draft' && employeeById(x.employeeId)?.business === 'Foods');
			const foodsFree = EMPLOYEES.find((e) => e.business === 'Foods' && !tc.mdpOf(pubC.id, e.id));
			pubC.businesses = ['Corporate'];
			const notCovered = (!foodsFree || tc.startMdp(pubC.id, foodsFree.id, T0) === null) && (!foodsDraft || tc.submit(foodsDraft.id, foodsDraft.employeeId, T0, true)?.eligibility === 'This cycle is not open to you');
			pubC.businesses = keepBiz;
			assert(notCovered && !!(foodsFree || foodsDraft), 'starting or submitting is refused outside the cycle’s businesses');

			const after = addCalendarDays(pubC.closes, 1);
			assert(!!tc.saveDraft(m1.id, { lines: [] }, after) && !tc.clearLines(m1.id, after) && !!tc.submit(m1.id, 'E1041', after) && tc.startMdp(pubC.id, 'E1040', after) === null, 'nothing changes after the close date');
			// Approval actions (ld-tna-mdp-approvals)
			assert(tc.isSupervisor('E1003', T0) && !tc.isSupervisor(EMPLOYEES.find((e) => e.designation === 'Executive' && !EMPLOYEES.some((x) => x.supervisorId === e.id))!.id, T0), 'Team MDPs: for supervisors only');
			const lvS = groupStore.levelAssignment;
			const clS = groupStore.clusterAssignment;
			const waiting = tc.mdps.filter((x) => x.status === 'pending-supervisor' && x.cycleId === pubC.id);
			const am = waiting.find((x) => x.lines.length >= 4 && !x.lines.some((l) => l.category === 'Additional'))!;
			const apr = am.snapshot!.supervisorId;
			const notForAm = pubC.offerings.find((o) => !eligible(o, { level: am.snapshot!.levelId, cluster: am.snapshot!.clusterId }));
			assert(!!notForAm && tc.addLine(am.id, apr, notForAm.id, T0) === 'This training is not offered to them' && tc.replaceLine(am.id, apr, am.lines[0].id, notForAm.id, T0) === 'This training is not offered to them', 'the supervisor can only add or swap in trainings open to the employee');
			assert(!!am && tc.decideLine(am.id, 'E9999', am.lines[0].id, 'approve', '', T0) === 'You can’t act on this MDP' && tc.returnMdp(am.id, apr, '  ', T0) === 'Give a comment' && tc.sendToHr(am.id, apr, T0) === 'Decide every training first', 'only the approver acts; return needs a comment; send needs every line decided');
			assert(tc.decideLine(am.id, apr, am.lines[0].id, 'reject', '', T0) === 'Give a reason' && !tc.decideLine(am.id, apr, am.lines[0].id, 'reject', 'Not needed for this role', T0) && am.log.at(-1)!.role === 'Supervisor' && am.log.at(-1)!.comment === 'Not needed for this role', 'a rejection needs a reason and is logged');
			assert(tc.bulkApproveAndSend([am.id], apr, T0) === 1 && am.status === 'pending-hr' && am.lines.filter((l) => l.status !== 'Rejected').every((l) => l.status === 'Supervisor Approved'), 'bulk approve sends to HR');
			assert(tc.hrDecideLine(am.id, am.lines[1].id, 'defer', '') === 'Give a reason' && tc.hrApprove(am.id) === 'Approve or defer every training first', 'HR: defer needs a reason; approve needs every line decided');
			for (const l of am.lines.filter((x) => x.status === 'Supervisor Approved')) tc.hrDecideLine(am.id, l.id, 'approve');
			// Course column: optional, at most 2 per skill, no course twice, an Additional course needs a title and reason; HR approval enrolls
			assert(courseSkill(trainingStore.byId('t-37')!, 'sales') === 'Functional' && courseSkill(trainingStore.byId('t-37')!, 'hr') === null && courseSkill(trainingStore.byId('t-33')!, null) === 'IT Skills', 'a course sits under its skill; Functional only in the own cluster');
			assert(!!courseErrors([1, 2, 3].map((i) => ({ id: `c${i}`, category: 'Soft Skills' as const, trainingId: `t-3${i}` })), false)['ccat.Soft Skills'] && !!courseErrors([{ id: 'a', category: 'IT Skills', trainingId: 't-33' }, { id: 'b', category: 'IT Skills', trainingId: 't-33' }], false)['course.b'] && !!courseErrors([{ id: 'x', category: 'Additional', title: 'N/A', justification: 'x' }], true)['course.x'] && !Object.keys(courseErrors([], true)).length, 'course limits, duplicates and Additional checks');
			am.courses = [{ id: 'c-sc', category: 'IT Skills', trainingId: 't-33' }];
			assert(!tc.hrApprove(am.id) && am.status === 'approved' && !!am.approvedAt && !!tc.saveDraft(am.id, { lines: [] }, T0), 'HR approval locks the MDP');
			assert(trainingStore.byId('t-33')!.participants.includes(am.employeeId), 'HR approval enrolls the employee in their MDP courses');
			assert(tc.unlock(am.id, ' ') === 'Give a reason' && !tc.unlock(am.id, 'Wrong supervisor') && am.status === 'returned' && am.returnComment === 'Wrong supervisor', 'unlock needs a reason and returns it');
			assert(tc.submit(am.id, am.employeeId, T0, true) === null && am.status === 'pending-supervisor' && am.lines.every((l) => l.status === 'Proposed') && am.log.at(-1)!.action === 'Resubmitted', 'a Returned MDP resubmits to the supervisor');
			const ad = waiting.find((x) => x.id !== am.id && x.lines.some((l) => l.category === 'Additional'))!;
			const adLine = ad.lines.find((l) => l.category === 'Additional')!;
			tc.bulkApproveAndSend([ad.id], ad.snapshot!.supervisorId, T0);
			const adWho = { level: ad.snapshot!.levelId, cluster: ad.snapshot!.clusterId };
			const itO = pubC.offerings.find((o) => (o.category === 'IT Skills' && eligible(o, adWho) && !ad.lines.some((l) => l.offeringId === o.id)))!;
			const wasTitle = adLine.title;
			const mapErr = tc.mapAdditional(ad.id, adLine.id, itO.id, T0);
			const mapped = ad.lines.find((l) => l.id === adLine.id)!;
			assert(ad.status === 'pending-hr' && !mapErr && mapped.category === 'IT Skills' && mapped.status === 'HR Approved' && ad.log.at(-1)!.action.includes(`"${wasTitle}"`), 'mapping makes an Additional line a catalogue line and logs its title');
			const rep2 = EMPLOYEES.find((e) => e.supervisorId && !tc.mdpOf(pubC.id, e.id) && whoOf(e.id, lvS, clS).level && e.id < 'E1041')!;
			const nm2 = tc.nominate(pubC.id, rep2.id, rep2.supervisorId!, T0);
			assert(typeof nm2 !== 'string', 'a supervisor can nominate a report with no MDP');
			if (typeof nm2 !== 'string') {
				const w2 = whoOf(rep2.id, lvS, clS);
				const picks: MdpLine[] = [];
				for (const k of ['Soft Skills', 'IT Skills', 'Physio', 'Functional'] as const) for (const o of choosable(pubC, w2, new Map(), { lines: picks }, k).slice(0, pubC.rules[k].min)) picks.push({ id: `nm-${o.id}`, category: k, offeringId: o.id, source: 'Self', status: 'Proposed' });
				assert(tc.saveDraft(nm2.id, { lines: picks }, T0) === null && tc.submitNomination(nm2.id, rep2.supervisorId!, T0) === null && nm2.status === 'pending-hr' && nm2.nominatedBy === rep2.supervisorId && nm2.lines.every((l) => l.source === 'Supervisor' && l.status === 'Supervisor Approved') && !!tc.submit(nm2.id, rep2.id, T0, true), 'a nomination goes to HR as supervisor lines, and the employee can’t submit it');
			}
			// HR admin actions (ld-tna-mdp-admin)
			const freeEmp = EMPLOYEES.find((e) => !tc.mdpOf(pubC.id, e.id) && whoOf(e.id, lvS, clS).level && e.supervisorId && e.id < 'E1041')!;
			const ob = tc.startOnBehalf(pubC.id, freeEmp.id, T0);
			assert(typeof ob !== 'string', 'HR can start an MDP on behalf');
			if (typeof ob !== 'string') {
				const wF = whoOf(freeEmp.id, lvS, clS);
				const picksF: MdpLine[] = [];
				for (const k of ['Soft Skills', 'IT Skills', 'Physio', 'Functional'] as const) for (const o of choosable(pubC, wF, new Map(), { lines: picksF }, k).slice(0, pubC.rules[k].min)) picksF.push({ id: `ob-${o.id}`, category: k, offeringId: o.id, source: 'Self', status: 'Proposed' });
				assert(tc.saveDraft(ob.id, { lines: picksF }, T0) === null && tc.submitOnBehalf(ob.id, T0) === null && ob.status === 'pending-supervisor' && ob.lines.every((l) => l.source === 'HR' && l.status === 'Proposed'), 'on behalf: HR lines, to the supervisor, contact optional');
			}
			const wait4 = tc.mdps.find((x) => x.cycleId === pubC.id && x.status === 'pending-supervisor')!;
			assert(tc.overrideStatus(wait4.id, 'pending-hr', ' ') === 'Give a reason' && tc.reassignSupervisor(wait4.id, 'E1041', '', T0) === 'Give a reason' && tc.reassignSupervisor(wait4.id, wait4.employeeId, 'x', T0) === 'Pick another employee', 'override and reassign need a reason and a real supervisor');
			assert(!tc.reassignSupervisor(wait4.id, 'E1041', 'Manager on leave', T0) && wait4.snapshot!.supervisorId === 'E1041' && slaOf(wait4, T0)?.days === 0 && wait4.log.at(-1)!.comment === 'Manager on leave', 'reassign restarts the waiting time and is logged');
			const ovr = tc.mdps.find((x) => x.cycleId === pubC.id && x.status === 'pending-hr')!;
			assert(!tc.overrideStatus(ovr.id, 'pending-supervisor', 'Supervisor asked to review again') && ovr.status === 'pending-supervisor' && ovr.log.at(-1)!.action === 'Status changed from Pending HR to Pending Supervisor', 'override changes the status and logs both');
			// The supervisor deadline is the cycle's (ld-tna-admin-notices)
			const slaM = tc.mdps.find((x) => x.cycleId === pubC.id && (slaOf(x, T0, { reminder: 99, escalation: 100 })?.days ?? 0) >= 2)!;
			assert(!!slaM && tc.updateCycle(pubC.id, { sla: { reminder: 1, escalation: 2 } }, T0) === null && slaOf(slaM, T0)?.state === 'escalated', 'a shorter deadline escalates sooner');
			assert(tc.updateCycle(pubC.id, { sla: { reminder: 29, escalation: 30 } }, T0) === null && slaOf(slaM, T0)?.state === 'ok' && tc.updateCycle(pubC.id, { sla: { reminder: 4, escalation: 4 } }, T0)?.sla === 'The reminder must come before the escalation', 'a longer deadline waits; the reminder must come first');
			assert(tc.updateCycle(pubC.id, { sla: { reminder: 1, escalation: 2 } }, T0) === null, 'deadline set short for the filter check');
			const escRows = filterRoster(rosterOf(pubC, tc.mdps, EMPLOYEES, lvS, clS, seedLevels(), seedClusters()), { ...NO_ADMIN_FILTER, status: 'escalated' }, pubC, T0);
			assert(escRows.length > 0 && escRows.every((r) => r.mdp?.status === 'pending-supervisor' && slaOf(r.mdp, T0)?.state === 'escalated'), 'the Escalated filter lists only MDPs past the escalation days');
			tc.updateCycle(pubC.id, { sla: { reminder: 3, escalation: 5 } }, T0);
			assert(tc.closeCycle(pubC.id, addCalendarDays(pubC.closes, -1))!.startsWith('It can be closed from') && !tc.closeCycle(pubC.id, pubC.closes) && pubC.status === 'closed', 'close works from the close date');
			const leftOver = tc.mdps.find((x) => x.cycleId === pubC.id && x.status === 'pending-supervisor')!;
			assert(hrQueue(tc.mdps, EMPLOYEES, T0, tc.closedIds).includes(leftOver) && !!tc.decideLine(leftOver.id, leftOver.snapshot!.supervisorId, leftOver.lines[0].id, 'approve', '', T0) && !tc.decideLine(leftOver.id, 'HR', leftOver.lines[0].id, 'approve', '', T0) && tc.returnMdp(leftOver.id, 'HR', 'x', T0) === 'The cycle is closed', 'after close HR decides what is left; supervisors can not; no Return');
			const nextC = tc.createCycle(T0);
			tc.setBudget(nextC, { total: 100000, byCategory: {} });
			assert(!tc.publish(nextC), 'another cycle can be published after close');
			// Batches on the closed cycle (ld-tna-batches)
			const excel = pubC.offerings.find((o) => o.typeId === 'type-it-excel-essentials-basic-level')!;
			const everyone = EMPLOYEES.filter((e) => whoOf(e.id, lvS, clS).level).map((e) => e.id);
			const assigned = tc.directAssign(pubC.id, excel.id, everyone);
			assert(assigned > 10 && tc.directAssign(pubC.id, excel.id, everyone) === 0 && tc.mdps.some((m) => m.assignedByHr && m.status === 'approved' && m.lines.some((l) => l.source === 'HR')), 'direct assign: HR lines, once each, new Approved MDPs for people without one');
			const kExcel = excel.courseId;
			const row0 = courseSummary(pubC, tc.mdps, tc.batches).find((r) => r.key === kExcel)!;
			assert(!!row0 && row0.toPlace === pool(pubC, tc.mdps, kExcel).length && row0.toPlace >= assigned, 'course summary counts what is still to place');
			const base5 = { title: excel.title, audience: { levels: [], clusters: [], locations: [], businesses: [] }, startDate: '2026-10-05', endDate: '2026-10-06', delivery: 'in-person' as const, capacity: 5, expenses: [courseFeeLine('c', 1500)] };
			assert(typeof tc.addBatch(pubC.id, kExcel, { ...base5, startDate: '2026-08-20' }) === 'object', 'a batch outside Sep to Jun is refused');
			const b1Id = tc.addBatch(pubC.id, kExcel, base5) as string;
			const b1 = tc.batches.find((b) => b.id === b1Id)!;
			const firstWait = [...b1.waitlist];
			const statusOf = (ref: string) => { const [mi, li] = ref.split('/'); return tc.mdps.find((m) => m.id === mi)!.lines.find((l) => l.id === li)!.status; };
			assert(b1.placed.length === 5 && b1.placed.every((r) => statusOf(r) === 'Scheduled') && firstWait.length === row0.toPlace - 5, 'a batch places by priority and waitlists the rest');
			const schedMdp = tc.mdps.find((m) => m.id === b1.placed[0].split('/')[0])!;
			assert(!schedMdp.log.at(-1)!.lineId, 'scheduling is logged without a line id, keeping Export-2 approvals');
			const b2Id = tc.addBatch(pubC.id, kExcel, { ...base5, capacity: 3 }) as string;
			const b2 = tc.batches.find((b) => b.id === b2Id)!;
			assert(b2.placed.join() === firstWait.slice(0, 3).join(), 'a second batch takes the first waitlist first');
			const out = b1.placed[0];
			tc.removeFromBatch(b1Id, out);
			assert(statusOf(out) === 'HR Approved' && b1.placed.length === 5, 'removing someone frees their line and pulls the next one in');
			tc.linkTraining(b2Id, 'tr-batch-x');
			const keepPeople = b2.placed.slice(1).map((r) => tc.mdps.find((m) => m.id === r.split('/')[0])!.employeeId);
			const dropped = b2.placed[0];
			tc.syncBatch('tr-batch-x', keepPeople, true);
			assert(b2.placed.length === 2 && b2.placed.every((r) => statusOf(r) === 'Enrolled') && statusOf(dropped) === 'HR Approved' && !!tc.deleteBatch(b2Id), 'publishing enrols participants; people left out go back; a batch with a training stays');
			const b1People = [...b1.placed];
			assert(!tc.deleteBatch(b1Id) && b1People.every((r) => statusOf(r) === 'HR Approved'), 'delete returns people to the pool');
			const leftN = pool(pubC, tc.mdps, kExcel).length;
			assert(leftN > 0 && tc.deferRemaining(pubC.id, kExcel) === leftN, 'defer reports how many it deferred');
			const deferredN = tc.mdps.reduce((n, m) => n + m.lines.filter((l) => l.status === 'Deferred' && l.reason === 'Below minimum batch size').length, 0);
			assert(deferredN > 0 && pool(pubC, tc.mdps, kExcel).length === 0, 'defer makes every unplaced line of the course Deferred');
			// Trainer and venue on a batch, carried into Create training (ld-tna-admin-notices)
			const tvId = tc.addBatch(pubC.id, kExcel, { ...base5, trainer: { source: 'internal', id: 'E1001' }, venue: ' Training Room 2 ' }) as string;
			const tv = tc.batches.find((b) => b.id === tvId)!;
			const tvPre = batchPrefill(tv, pubC, tc.mdps);
			assert(tv.trainer?.id === 'E1001' && tv.venue === 'Training Room 2' && tvPre.trainer?.id === 'E1001' && tvPre.venue === 'Training Room 2' && !tvPre.online, 'a batch keeps its trainer and venue, and Create training starts from them');
			assert(!tc.updateBatch(tvId, { ...base5, delivery: 'online', trainer: tv.trainer, venue: 'Training Room 2' }) && tv.venue === undefined && tv.trainer?.id === 'E1001' && batchPrefill(tv, pubC, tc.mdps).online, 'an online batch has no venue');
			tc.deleteBatch(tvId);
			const asDraftT = { ...trainingStore.trainings.find((x) => x.status === 'draft')!, audience: { chips: [{ kind: 'employee' as const, value: 'E1004', label: 'E1004' }], excluded: [], startDate: '', endDate: '' } };
			const pubT = trainingStore.trainings.find((x) => x.status === 'published' && x.participants.length)!;
			assert(participantsOf(asDraftT).join() === 'E1004' && participantsOf(pubT) === pubT.participants, 'people in a training: audience before launch, participants after');
			// Delivery on the closed cycle (ld-tna-delivery)
			const trX = { ...live2, id: 'tr-batch-x', audience: { chips: [], excluded: [], startDate: '2026-10-05', endDate: '2026-10-06' } };
			const [rDone, rMiss] = b2.placed;
			const empOf = (ref: string) => tc.mdps.find((m) => m.id === ref.split('/')[0])!.employeeId;
			tc.refreshDelivery('2026-10-07', (id) => (id === 'tr-batch-x' ? trX : undefined), (tid, eid) => (eid === empOf(rDone) ? { ...notStarted(tid, eid), status: 'completed' as const, completedAt: '2026-10-06' } : notStarted(tid, eid)));
			assert(statusOf(rDone) === 'Completed' && statusOf(rMiss) === 'No-show', 'a batch training makes lines Completed, and No-show once it has ended');
			const [mMiss, lMiss] = rMiss.split('/');
			assert(!tc.rebatch(mMiss, lMiss) && statusOf(rMiss) === 'HR Approved' && !b2.placed.includes(rMiss) && pool(pubC, tc.mdps, kExcel).some((p) => p.ref === rMiss), 're-batch puts a no-show back in the pool');
			tc.mdps.find((m) => m.id === mMiss)!.lines.find((l) => l.id === lMiss)!.status = 'No-show';
			assert(tc.rebatch(mMiss, lMiss) === 'Already re-batched once' && tc.rebatch(rDone.split('/')[0], rDone.split('/')[1]) === 'Only a no-show can be re-batched', 'only once, and only a no-show');
			const [mDone, lDone] = rDone.split('/');
			const supD = tc.mdps.find((m) => m.id === mDone)!.snapshot!.supervisorId;
			const rv = { applied: 'Partly' as const, rating: 3, comment: 'Uses pivot tables now' };
			assert(tc.reviewLine(mDone, lDone, supD, rv, '2026-11-04')!.startsWith('It can be reviewed from') && tc.reviewLine(mDone, lDone, 'E9999', rv, '2026-11-05') === 'You can’t review this training', 'a review waits 30 days and is the supervisor’s');
			assert(tc.reviewsDueFor(supD, '2026-11-05').some((x) => x.l.id === lDone) && !tc.reviewLine(mDone, lDone, supD, rv, '2026-11-05') && tc.reviewLine(mDone, lDone, supD, rv, '2026-11-06') === 'Already reviewed' && !tc.reviewsDueFor(supD, '2026-11-06').length, 'a review is saved once and is no longer due');
			const seededTotal = pubC.budget?.total;
			assert(tc.setBudget(pubC.id, { total: 100000, byCategory: { 'Soft Skills': { amount: 80000 }, 'IT Skills': { amount: 40000 } } }) === 'Category amounts add up to more than the total' && tc.setBudget(pubC.id, { total: -1, byCategory: {} }) === 'Use whole numbers of at least 0' && pubC.budget?.total === seededTotal, 'a budget needs whole numbers and categories within the total');
			assert(!tc.setBudget(pubC.id, { total: 500000, byCategory: { 'IT Skills': { amount: 150000 } }, byMonth: { '2026-11': { amount: 80000, heads: { Venue: 20000 } } } }) && pubC.budget?.byCategory['IT Skills']?.amount === 150000 && pubC.budget.byMonth?.['2026-11']?.heads?.Venue === 20000 && !tc.setBudget(pubC.id, null) && !pubC.budget, 'a budget with allocations saves, and null removes it');
			// HR admin business scope (ld-tna-roles-scope)
			accessStore.ensure();
			const scoped = accessStore.admins.find((x) => x.businesses.length);
			assert(accessStore.admins.length >= 2 && !!scoped && accessStore.scopeOf(scoped.personId)?.join() === 'Foods' && accessStore.scopeOf(accessStore.admins.find((x) => !x.businesses.length)!.personId) === null, 'two sample HR admins: one for all businesses, one for Foods');
			const foods = ['Foods'];
			const fMdps = scopedMdps(tc.mdps, foods, EMPLOYEES);
			const fRows = rosterOf(pubC, fMdps, scopedEmployees(EMPLOYEES, foods), lvS, clS, seedLevels(), seedClusters());
			const bizOf = (id: string) => EMPLOYEES.find((e) => e.id === id)!.business;
			assert(fRows.length > 0 && fRows.every((r) => r.business === 'Foods') && hrQueue(fMdps, EMPLOYEES, T0, tc.closedIds).every((m) => (m.snapshot?.business ?? bizOf(m.employeeId)) === 'Foods'), 'scoped to Foods: the roster and HR review hold only Foods people');
			const allRep = demandReport(pubC, tc.mdps).rows.reduce((n, r) => n + r.total, 0);
			const fRep = demandReport(pubC, fMdps).rows.reduce((n, r) => n + r.total, 0);
			const fSum = courseSummary(pubC, fMdps, tc.batches).reduce((n, r) => n + r.approved, 0);
			assert(fRep < allRep && fRep === fMdps.reduce((n, m) => n + m.lines.filter((l) => ['HR Approved', 'Scheduled', 'Enrolled', 'Completed', 'No-show'].includes(l.status)).length, 0) && fSum <= courseSummary(pubC, tc.mdps, tc.batches).reduce((n, r) => n + r.approved, 0) && scopedMdps(tc.mdps, null, EMPLOYEES).length === tc.mdps.length, 'the demand report and plan count only in-scope people; no scope sees all');
			// Demo guide (ld-demo-guide): its actions in order on the sample data, then the reset it ends with
			trainingStore.load();
			attendanceStore.load();
			progressStore.ensure();
			cycleStore.ensure();
			// The earlier cycle tests saved their state under the same key: start from the sample, as the guide would
			resetLdSample();
			cycleStore.seedSample();
			const gx = demoContext(T0);
			assert(!!gx, 'the sample has an employee with a draft MDP and a supervisor for the guide');
			if (gx) {
				const gLines = () => cycleStore.mdps.find((m) => m.id === gx.mdpId)!.lines;
				// Practice tasks (ld-demo-guide-practice): each task's preparation leaves it undone, its Show me does it, and its check sees it
				const steps: [string, (() => string | void) | null, () => string | void, () => boolean][] = [
					['Soft Skills', () => clearSoftSkills(gx), () => addSoftSkills(gx), () => softAdded(gx)],
					['course', () => clearCourses(gx), () => gAddCourse(gx), () => courseAdded(gx)],
					['submit', () => fillMdp(gx), () => submitMdp(gx), () => submitted(gx)],
					['send to HR', null, () => approveAndSend(gx), () => sentToHr(gx)],
					['HR approve', null, () => hrApproveMdp(gx), () => gHrApproved(gx)],
					['close', () => closeToday(gx), () => gCloseCycle(gx), () => cycleClosed(gx)],
					['batch', () => prefillBatch(gx), () => gAddBatch(gx), () => batched(gx)]
				];
				for (const [what, prep, run, done] of steps) {
					const pe = prep?.();
					assert(!pe && !done(), `guide task "${what}": prepared and not done yet (${pe})`);
					const err = run();
					assert(!err && done(), `guide task "${what}": Show me does it (${err})`);
				}
				assert(!!prefill.batch && gx.batchId === cycleStore.batches.find((b) => b.courseKey === prefill.batch!.courseKey)?.id, 'the batch task finds the batch for the following steps');
				const gCourse = cycleStore.mdps.find((m) => m.id === gx.mdpId)!.courses![0];
				assert(!!gCourse.trainingId && trainingStore.byId(gCourse.trainingId)!.participants.includes(gx.employeeId), 'HR approval enrolls the employee in the course they added');
				prefill.batch = undefined;
				assert(!createTraining(gx) && !present(gx), 'the training is published; nobody is marked present yet');
				assert(gLines().some((l) => l.status === 'Enrolled') && !!gx.trainingId, 'after its training is published the employee is enrolled');
				const gb = cycleStore.batches.find((b) => b.id === gx.batchId);
				assert(gb?.venue === 'Training Room 2' && !!gb.trainer && trainingStore.byId(gx.trainingId!)?.trainer?.id !== undefined, 'the guide’s batch has a trainer and venue (ld-tna-admin-notices)');
				assert(!markPresent(gx) && present(gx) && gLines().some((l) => l.status === 'Completed'), 'marking everyone present completes the line and the attendance task');
				const gm = cycleStore.mdps.find((m) => m.id === gx.mdpId)!;
				const ack = acknowledgments(gm);
				assert(printedLines(gm).some((l) => l.status === 'Completed') && printedLines(gm).length === gm.lines.filter((l) => ['HR Approved', 'Scheduled', 'Enrolled', 'Completed', 'No-show'].includes(l.status)).length, 'the print keeps trainings after they are batched and completed (ld-tna-mdp-record)');
				assert(ack.employee?.by === gx.employeeId && ack.supervisor?.by === gx.supervisorId && !!ack.hr && ack.employee.at <= ack.supervisor.at && ack.supervisor.at <= ack.hr.at, 'the print’s three acknowledgments, in order');
				// The journey (ld-full-journey-guide): course, lessons, assignment, grading, final test, certificate and reward, in order
				const je = ensureJourney(gx);
				assert(!je && !!gx.giftId, `the journey finds a course to copy, a trainer and a reward (${je})`);
				const journey: [string, () => string | void, () => boolean][] = [
					['shell', () => courseShell(gx), () => shellMade(gx) && trainingStore.byId(gx.courseId!)!.status === 'draft' && trainingStore.byId(gx.courseId!)!.audience.chips.length === 1],
					['content', () => fillContent(gx), () => contentFilled(gx) && !quizHasQuestion(gx)],
					['quiz question', () => addQuizQuestion(gx), () => quizHasQuestion(gx)],
					['review', () => submitForReview(gx), () => inReview(gx)],
					['launch', () => publishLaunch(gx), () => launched(gx) && trainingStore.byId(gx.courseId!)!.participants.length === 1],
					['video and text', () => watchVideo(gx) ?? readText(gx), () => !courseCompleted(gx)],
					['quiz', () => takeQuiz(gx), () => quizTaken(gx)],
					['assignment', () => submitAssignment(gx), () => assignmentSubmitted(gx)],
					['grade', () => gradeAssignment(gx), () => assignmentGraded(gx)],
					['final test', () => passFinal(gx), () => courseCompleted(gx) && certificateStore.certs.some((c) => c.trainingId === gx.courseId && c.employeeId === gx.employeeId && c.status === 'pending')],
					['release', () => releaseCert(gx), () => certIssued(gx)],
					['redeem', () => redeemGift(gx), () => giftRequested(gx)],
					['approve', () => approveGift(gx), () => giftApproved(gx)]
				];
				for (const [what, run, done] of journey) {
					const err = run();
					assert(!err && done(), `journey "${what}" (${err})`);
				}
				assert(!!busiestBoard(gx), 'the leaderboard step finds a course of the employee’s to show');
				resetLdSample();
				assert(!cycleStore.cycles.length && !cycleStore.mdps.length, 'the reset starts with no cycle and no MDP');
				cycleStore.seedSample();
				const again = demoContext(T0);
				assert(!!cycleStore.published && !!again && cycleStore.mdps.find((m) => m.id === again.mdpId)?.status === 'draft', 'the sample brings back a published cycle with a draft MDP');
				// Dev simulator: the cycle moves on and back (Published -> Closed -> Published -> Draft -> Published)
				const pc = cycleStore.published!;
				const moves = ([1, -1, -1, 1] as const).map((d) => [cycleStore.devStep(pc.id, d, T0), pc.status]);
				assert(moves.map(([e, st]) => `${e ?? ''}${st}`).join() === 'closed,published,draft,published', `the dev simulator moves the cycle on and back (${JSON.stringify(moves)})`);
				resetLdSample();
			}
		} finally {
			delete g.localStorage;
		}
	}

	return 'ok';
}
