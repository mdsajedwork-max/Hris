<!-- Course player (FDD-02 FR-9.4, FR-1.5) in the offboarding frame (ld-page-shell): the hero carries the course and its progress,
	 the left panel is the outline (as Exit Desk shows a case summary), the step plays on the right.
	 The step is in the address: ?lesson=<id>, ?quiz=<module id> or ?step=feedback; with none, the next lesson. -->
<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ArrowLeft, Check, CheckCircle2, ChevronLeft, ChevronRight, CircleDot, FileQuestion, Lock, MessageSquare, PlayCircle } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import ModuleList from '$lib/components/learning-development/learn/ModuleList.svelte';
	import TrainingCover from '$lib/components/learning-development/TrainingCover.svelte';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import { coverOf } from '$lib/data/learning-development/training/covers';
	import { Play } from '@lucide/svelte';
	import ModuleQuiz from '$lib/components/learning-development/learn/ModuleQuiz.svelte';
	import FeedbackForm from '$lib/components/learning-development/learn/FeedbackForm.svelte';
	import ExtensionRequest from '$lib/components/learning-development/learn/ExtensionRequest.svelte';
	import { ICON } from '$lib/components/learning-development/learn/panelIcon';
	import VideoPreview from '$lib/components/learning-development/content/VideoPreview.svelte';
	import JoinButton from '$lib/components/learning-development/learn/JoinButton.svelte';
	import { kindOf, LESSON_KIND_LABEL, placeOf, totalHours, type Lesson } from '$lib/data/learning-development/training/types';
	import { blockedAt, checkOf, contentDone, isContent, nothingLeft, satisfied } from '$lib/data/learning-development/progress/learner';
	import TextLesson from '$lib/components/learning-development/learn/TextLesson.svelte';
	import AudioPlayer from '$lib/components/learning-development/learn/AudioPlayer.svelte';
	import AssignmentBox from '$lib/components/learning-development/learn/AssignmentBox.svelte';
	import ResourcesDrawer from '$lib/components/learning-development/learn/ResourcesDrawer.svelte';
	import { Paperclip } from '@lucide/svelte';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { isLive, progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { finalPassed, leftBeforeFinal, leftText, lessonsOf, needsPre, nextLesson, nextSession, preTaken, trainingHistory, watchable } from '$lib/data/learning-development/progress/learner';
	import { attendanceStore } from '$lib/data/learning-development/attendance/store.svelte';
	import { sessionKeyOf } from '$lib/data/learning-development/recordings/rules';
	import { needsFinal } from '$lib/data/learning-development/progress/simulate';
	import { testState } from '$lib/data/learning-development/progress/test';
	import { dueOf, isOverdue, pctOf } from '$lib/data/learning-development/progress/metrics';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';

	const COURSES = '/learning-development/learn/courses';
	const today = todayIso();

	const id = $derived(page.params.id ?? '');
	const t = $derived(trainingStore.byId(id));
	const personId = $derived(ldRole.personId);
	const enrolled = $derived(!!t && isLive(t) && t.participants.includes(personId));
	// Live training: recordings this person may watch (all when enrolled, else only invited ones) and their attendance per session
	const recs = $derived(t?.kind === 'ilt' && isLive(t) ? watchable(t.recordings ?? [], personId, enrolled) : []);
	const marks = $derived(t?.kind === 'ilt' ? (trainingHistory([t], attendanceStore.sheets, personId, new Date(8.64e15))[0]?.marks ?? []) : []);
	// Someone invited to a recording may open the training to watch it, without being enrolled
	const canView = $derived(enrolled || recs.length > 0);
	const p = $derived(progressStore.get(id, personId));
	const x = $derived(t && { t, p, e: EMPLOYEES.find((e) => e.id === personId)! });

	const course = $derived(t?.kind === 'elearning' ? t : undefined);
	const all = $derived(course ? lessonsOf(course) : []);
	const q = $derived(page.url.searchParams);
	const step = $derived.by(() => {
		if (!course) return undefined;
		if (q.get('step') === 'feedback') return { kind: 'feedback' as const };
		const quizM = course.content.modules.find((m) => m.id === q.get('quiz') && m.quiz?.questions.length);
		if (quizM) return { kind: 'quiz' as const, m: quizM };
		// No step in the address: the course overview (ld-course-overview)
		const at = all.find(({ l }) => l.id === q.get('lesson')) ?? (q.has('lesson') ? nextLesson(course, p) : undefined);
		return at && { kind: 'lesson' as const, m: at.m, l: at.l };
	});
	const index = $derived(step?.kind === 'lesson' ? all.findIndex(({ l }) => l.id === step.l.id) : -1);
	const left = $derived(course ? leftBeforeFinal(course, p) : { lessons: 0, quizzes: 0, checks: 0 });
	const finalOpen = $derived(nothingLeft(left));
	const bestFinal = $derived(Math.max(0, ...p.attempts.filter((a) => a.kind === 'final').map((a) => Math.round(pctOf(a)))));
	const startAt = $derived(step?.kind === 'lesson' && p.last?.lessonId === step.l.id && !p.done[step.l.id] ? p.last.seconds : 0);
	const overdue = $derived(!!x && isOverdue(x, today));
	const due = $derived(x ? dueOf(x) : '');
	const quizzes = $derived(course ? course.content.modules.filter((m) => m.quiz?.questions.length) : []);
	const trainer = $derived(t ? trainingStore.trainerInfo(t.trainer) : undefined);

	let lastSaved = 0;
	const go = (query: string) => goto(`${COURSES}/${id}?${query}`, { noScroll: true, keepFocus: true });

	// ponytail: only uploaded and direct videos report watching; YouTube embeds need the IFrame API for that, so links use Mark as done. Add the API if link completion must be tracked.
	function onprogress(lessonId: string, seconds: number, duration: number, paused: boolean) {
		if (!p.done[lessonId] && seconds / duration >= 0.9) progressStore.markLesson(id, personId, lessonId);
		if (paused || Math.abs(seconds - lastSaved) >= 10) {
			lastSaved = seconds;
			progressStore.savePosition(id, personId, lessonId, seconds);
		}
	}

	// Overview button: Start, Continue at the next lesson, or Review from the first
	const cta = $derived.by(() => {
		if (!course || !all.length) return null;
		const next = nextLesson(course, p);
		if (p.status === 'completed') return { label: 'Review course', lessonId: all[0].l.id };
		if (!p.lessonsDone) return { label: 'Start course', lessonId: all[0].l.id };
		return { label: next ? `Continue: ${next.l.title}` : 'Continue', lessonId: (next ?? all[0]).l.id };
	});
	const ctaIndex = $derived(cta ? all.findIndex(({ l }) => l.id === cta.lessonId) : -1);
	const ctaAt = $derived(ctaIndex >= 0 ? all[ctaIndex] : undefined);
	const cur = $derived(step?.kind === 'lesson' ? (q.get('check') === '1' ? `check:${step.l.id}` : `lesson:${step.l.id}`) : step?.kind === 'quiz' ? `quiz:${step.m.id}` : step ? 'feedback' : '');
	let outline = $state(true);

	// Lesson checks (ld-lesson-types-followups): ?check=1 opens the follow-up; lessons after a held-back check are locked
	const onCheck = $derived(q.get('check') === '1');
	const blocked = $derived(course ? blockedAt(course, p) : -1);
	// ?resources=1 opens the lesson's documents on arrival (the journey guide's documents step)
	let resOpen = $state(page.url.searchParams.get('resources') === '1');
	const CHECK_LABEL = { quiz: 'Quiz', test: 'Test', assignment: 'Assignment' } as const;
	/** What the learner still has to do on a lesson that holds the rest back */
	function lockReason(l: Lesson) {
		const ck = checkOf(l)!;
		const what = ck.kind === 'assignment' ? 'the assignment' : `the ${ck.kind}`;
		if (!contentDone(l, p)) return `Finish the lesson and ${ck.kind === 'assignment' ? 'submit' : 'take'} ${what}`;
		if (!p.checks?.[ck.key]?.taken) return `${ck.kind === 'assignment' ? 'Submit' : 'Take'} ${what}`;
		return `Pass ${what}`;
	}
	// When the lesson gets done while it is open, the follow-up button plays a rainbow ring for a moment to draw the eye
	let glowFor = $state('');
	let wasDone: Record<string, boolean> = {};
	$effect(() => {
		const l = step?.kind === 'lesson' ? step.l : undefined;
		if (!l) return;
		const done = !!p.done[l.id];
		const before = wasDone[l.id];
		wasDone[l.id] = done;
		// The ring clears itself when its animation ends (onanimationend on the button)
		if (before === false && done && checkOf(l) && isContent(l)) glowFor = l.id;
	});
	function doneHint(l: Lesson) {
		const k = kindOf(l);
		const media = k === 'audio' ? l.audio : l.video;
		return k === 'text' ? 'Mark it read when you have read it.' : media?.kind === 'file' ? 'Done on its own once you have played 90%.' : 'Mark it done when you have finished it.';
	}

	// Outline height beside the video (wide screens): from the panel's top (never above the 60px header + 18px padding) to 18px above the screen's bottom
	let asideEl = $state<HTMLElement>();
	let asideH = $state(0);
	function fit() {
		if (!asideEl || !matchMedia('(min-width: 1024px)').matches) return (asideH = 0);
		asideH = Math.max(200, innerHeight - Math.max(78, asideEl.getBoundingClientRect().top) - 18);
	}
	$effect(() => {
		void asideEl;
		void outline;
		fit();
	});

	const ROW = 'flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors';
	const H = 'text-lg font-bold text-text-primary';
</script>

{#if !t || !canView || !x}
	<DeskShell eyebrow="Learning &amp; Development · Learn" title={t ? t.title : 'Course not found'} sub={t ? 'You are not enrolled in this course.' : 'There is no course at this address.'} panelTitle="What you can do" base={COURSES}>
		{#snippet panel()}
			<AttentionItem icon={ICON.content} title="Browse courses" text="Ask to join an optional course; L&D approves each request." actionLabel="Browse" href="{COURSES}?tab=browse" />
		{/snippet}
		{#snippet grid()}
			<a href={COURSES} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />Courses &amp; Trainings</a>
		{/snippet}
	</DeskShell>
{:else if course}
	<!-- E-learning (ld-course-overview): the overview with no step in the address, else the player with the outline beside it -->
	{#if !step}
		<div class="space-y-6">
			<a href={COURSES} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />Courses &amp; Trainings</a>
			<div class="grid overflow-hidden rounded-xl border border-border-default bg-surface md:grid-cols-[minmax(0,2fr)_3fr]" data-guide="course-overview">
				<TrainingCover {t} />
				<div class="flex flex-col p-6">
					<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{trainingStore.categoryName(t.categoryId)} · {t.code}</p>
					<h1 class="mt-1 text-xl font-bold text-text-primary">{t.title}</h1>
					<p class="mt-1 text-xs text-text-secondary">{course.difficulty} · {totalHours(course)} h{trainer ? ` · ${trainer.name}` : ''} · <span class={overdue ? 'font-semibold text-status-absent-text' : ''}>{p.status === 'completed' ? `Completed${p.completedAt ? ` ${formatDate(p.completedAt)}` : ''}` : overdue ? `Overdue since ${formatDate(due)}` : due ? `Complete by ${formatDate(due)}` : 'No due date'}</span></p>
					<div class="mt-5 h-1.5 overflow-hidden rounded-full bg-border-default" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label="{p.pct}% done">
						<div class="h-full rounded-full bg-primary" style="width: {p.pct}%"></div>
					</div>
					<p class="mt-2 text-xs font-semibold text-text-primary">{p.pct}% · {p.lessonsDone} of {all.length} lessons</p>
					{#if course.longDesc || course.shortDesc}
						<!-- About this course sits in the hero; the call to action is the card below -->
						<p class="mt-4 text-[11px] font-semibold uppercase tracking-wider text-text-muted">About this course</p>
						<p class="mt-1 whitespace-pre-line text-sm text-text-secondary">{course.longDesc || course.shortDesc}</p>
					{/if}
					{#if enrolled && p.status !== 'completed'}<div class="mt-4"><ExtensionRequest trainingId={id} {personId} due={due || undefined} /></div>{/if}
				</div>
			</div>
			{#if cta && ctaAt}
				<!-- Continue card: the lesson to pick up, with its module picture and a play button -->
				<a href="{COURSES}/{id}?lesson={cta.lessonId}" class="group grid overflow-hidden rounded-xl border border-border-default bg-surface transition-colors hover:bg-inset sm:grid-cols-[220px_1fr_auto] sm:items-center">
					<div class="relative aspect-video overflow-hidden bg-inset">
						{#if ctaAt.m.thumbId}<MediaImg id={ctaAt.m.thumbId} class="h-full w-full object-cover" />{:else if coverOf(t)}<img src={coverOf(t)} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
						<span class="absolute inset-0 flex items-center justify-center bg-black/25"><span class="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg transition-transform group-hover:scale-110"><Play class="ml-0.5 h-5 w-5 fill-current" /></span></span>
					</div>
					<div class="min-w-0 p-5">
						<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{p.status === 'completed' ? 'Review' : p.lessonsDone ? 'Continue where you left off' : 'Start here'} · Lesson {ctaIndex + 1} of {all.length}</p>
						<p class="mt-1 truncate text-base font-bold text-text-primary">{ctaAt.l.title}</p>
						<p class="mt-0.5 truncate text-xs text-text-secondary">{ctaAt.m.title}{p.last?.lessonId === ctaAt.l.id && p.last.seconds ? ` · resume at ${Math.floor(p.last.seconds / 60)}:${String(Math.floor(p.last.seconds % 60)).padStart(2, '0')}` : ''}</p>
					</div>
					<span class="mx-5 mb-5 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors group-hover:bg-primary/90 sm:m-0 sm:mr-5">{p.status === 'completed' ? 'Review' : p.lessonsDone ? 'Continue' : 'Start'}<Play class="h-4 w-4 fill-current" /></span>
				</a>
			{/if}
			{#if needsPre(course) && !preTaken(p)}
				<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary-soft px-4 py-2.5 text-sm">
					<span class="text-text-primary">This course has a pre-test. It shows where you start and does not block the lessons.</span>
					<a href="{COURSES}/{id}/test?kind=pre" class="font-semibold text-primary hover:underline">Take the pre-test</a>
				</div>
			{/if}
			<section>
				<h2 class="mb-3 {H}">Modules</h2>
				{#if all.length}<ModuleList {course} {p} />{:else}<p class="text-sm text-text-muted">This course has no lessons yet.</p>{/if}
			</section>
		</div>
	{:else}
		<div class="space-y-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<a href="{COURSES}/{id}" class="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5 shrink-0" /><span class="truncate">Back to course · {t.title}</span></a>
				<button type="button" class="hidden text-xs font-semibold text-text-secondary hover:text-primary lg:inline-flex" aria-pressed={outline} onclick={() => (outline = !outline)}>{outline ? 'Hide outline' : 'Show outline'}</button>
			</div>
			<div class="grid gap-6 {outline ? 'lg:grid-cols-[minmax(0,1fr)_340px]' : ''}">
				<div class="min-w-0 space-y-6">
		{#if step?.kind === 'lesson'}
			{@const l = step.l}
			{@const kind = kindOf(l)}
			{@const ck = checkOf(l)}
			{#if needsPre(course) && !preTaken(p)}
				<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary-soft px-4 py-2.5 text-sm">
					<span class="text-text-primary">This course has a pre-test. It shows where you start and does not block the lessons.</span>
					<a href="{COURSES}/{id}/test?kind=pre" class="font-semibold text-primary hover:underline">Take the pre-test</a>
				</div>
			{/if}
			{#if blocked >= 0 && index > blocked}
				<!-- Opened by address past a lesson whose check is not satisfied yet -->
				<div class="rounded-xl border border-border-default bg-surface p-8 text-center">
					<Lock class="mx-auto h-8 w-8 text-text-muted" />
					<p class="mt-3 text-sm font-semibold text-text-primary">This lesson is locked</p>
					<p class="mt-1 text-xs text-text-secondary">{lockReason(all[blocked].l)} in "{all[blocked].l.title}".</p>
					<a href="{COURSES}/{id}?lesson={all[blocked].l.id}" class="mt-4 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90">Go there</a>
				</div>
			{:else}
			<!-- The lesson (or its follow-up) and its action bar in one rounded frame: same width, bar rounded at the bottom -->
			<div class="overflow-hidden rounded-xl border border-border-default bg-surface" data-guide="lesson-frame">
				{#if onCheck && ck && isContent(l)}
					<!-- Quiz rows run edge to edge in the frame; an assignment keeps the frame's padding -->
					<div class={ck.kind === 'assignment' ? 'p-6' : 'pt-6'}>
						{#if ck.kind === 'assignment'}
							<p class="mb-4 text-[11px] font-semibold uppercase tracking-wider text-text-muted">After the lesson · Assignment{ck.mustPass ? ' · must pass' : ' · taking it is enough'}</p>
							<AssignmentBox trainingId={id} {personId} checkKey={ck.key} brief={ck.assignment!} mustPass={ck.mustPass} />
						{:else}
							{#key ck.key}<ModuleQuiz trainingId={id} {personId} check={{ key: ck.key, quiz: ck.quiz! }} flush eyebrow="After the lesson · {CHECK_LABEL[ck.kind]}{ck.mustPass ? ' · must pass' : ' · taking it is enough'}" />{/key}
						{/if}
					</div>
				{:else if kind === 'video'}
					{#key l.id}
						<VideoPreview class="rounded-none" video={l.video} start={startAt} onprogress={(s, d, paused) => onprogress(l.id, s, d, paused)} />
					{/key}
				{:else if kind === 'audio'}
					{#key l.id}<AudioPlayer audio={l.audio} onended={() => progressStore.markLesson(id, personId, l.id)} />{/key}
				{:else if kind === 'text'}
					<TextLesson body={l.body ?? ''} title={l.title} />
				{:else if ck?.kind === 'assignment'}
					<div class="p-6"><AssignmentBox trainingId={id} {personId} checkKey={ck.key} brief={ck.assignment!} mustPass={ck.mustPass} /></div>
				{:else if ck}
					<div class="pt-6">{#key ck.key}<ModuleQuiz trainingId={id} {personId} check={{ key: ck.key, quiz: ck.quiz! }} flush eyebrow="Quiz{ck.mustPass ? ' · must pass' : ''}" />{/key}</div>
				{:else}
					<p class="p-6 text-sm text-text-muted">This lesson has no content yet.</p>
				{/if}
				<div class="flex flex-wrap items-stretch divide-x divide-border-default border-t border-border-default">
					{#if onCheck}
						<a href="{COURSES}/{id}?lesson={l.id}" data-sveltekit-noscroll class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset"><ChevronLeft class="h-4 w-4" /> Back to the lesson</a>
					{:else if isContent(l)}
						{#if p.done[l.id]}
							<span class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-status-present-text"><CheckCircle2 class="h-4 w-4" /> Done</span>
						{:else}
							<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset" title={doneHint(l)} onclick={() => progressStore.markLesson(id, personId, l.id)}><Check class="h-4 w-4" /> {kind === 'text' ? 'Mark as read' : 'Mark as done'}</button>
						{/if}
						{#if ck}
							{@const r = p.checks?.[ck.key]}
							<!-- The follow-up opens once the lesson is done -->
							<a href={p.done[l.id] ? `${COURSES}/${id}?lesson=${l.id}&check=1` : undefined} data-sveltekit-noscroll aria-disabled={!p.done[l.id]} title={p.done[l.id] ? undefined : 'Finish the lesson first'} class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 {p.done[l.id] ? 'bg-primary text-white hover:bg-primary/90' : 'cursor-not-allowed text-text-muted'} {glowFor === l.id ? 'unlock-glow' : ''}" onanimationend={() => (glowFor = '')}>
								{#if !p.done[l.id]}<Lock class="h-4 w-4" />{:else if r && satisfied(ck, p)}<CheckCircle2 class="h-4 w-4" />{:else}<FileQuestion class="h-4 w-4" />{/if}
								{ck.kind === 'assignment' ? 'Open assignment' : `Take the ${ck.kind}`}{r?.best !== undefined ? ` · best ${r.best}%` : ''}
							</a>
						{/if}
					{/if}
					{#if l.attachments?.length}
						<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset" onclick={() => (resOpen = true)}><Paperclip class="h-4 w-4" /> Resources · {l.attachments.length}</button>
					{/if}
					<span class="flex-1 !border-l-0"></span>
					<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset" disabled={index <= 0} onclick={() => go(`lesson=${all[index - 1].l.id}`)}><ChevronLeft class="h-4 w-4" /> Previous</button>
					{#if index < all.length - 1}
						{@const held = blocked >= 0 && blocked <= index}
						<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 !border-l-0 bg-primary text-white hover:bg-primary/90 disabled:bg-text-muted" disabled={held} title={held ? `${lockReason(all[blocked].l)} first` : undefined} onclick={() => go(`lesson=${all[index + 1].l.id}`)}>{#if held}<Lock class="h-4 w-4" />{/if}Next lesson <ChevronRight class="h-4 w-4" /></button>
					{/if}
				</div>
			</div>
			{#if blocked >= 0 && blocked <= index && index < all.length - 1}
				<p class="-mt-4 text-right text-xs text-text-muted"><Lock class="mr-1 inline h-3 w-3" />{lockReason(all[blocked].l)} to unlock the next lesson.</p>
			{/if}
			<section>
				<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{step.m.title} · {LESSON_KIND_LABEL[kind]} · Lesson {index + 1} of {all.length}</p>
				<h2 class="mt-1 {H}">{l.title}</h2>
				{#if l.details}<p class="mt-2 whitespace-pre-line text-sm text-text-secondary">{l.details}</p>{/if}
			</section>
			<ResourcesDrawer open={resOpen} items={l.attachments ?? []} onclose={() => (resOpen = false)} />
			{/if}
		{:else if step?.kind === 'quiz'}
			<section>
				<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Module quiz</p>
				<h2 class="mb-4 mt-1 {H}">{step.m.title}</h2>
				{#key step.m.id}<ModuleQuiz trainingId={id} {personId} module={step.m} />{/key}
			</section>
		{:else if step?.kind === 'feedback'}
			<section>
				<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Last step</p>
				<h2 class="mb-4 mt-1 {H}">Rate this course</h2>
				<FeedbackForm trainingId={id} {personId} required={course.flags.feedback} />
			</section>
				{/if}
				</div>
				{#if outline}
					<!-- Fills the screen from where it starts (below the back link or TNA banner at first, under the sticky header once scrolled) to 18px above the bottom; the outline scrolls inside -->
					<aside data-guide="course-outline" bind:this={asideEl} style={asideH ? `height: ${asideH}px` : undefined} class="lg:sticky lg:top-[78px] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:rounded-xl"><ModuleList {course} {p} current={cur} class="lg:min-h-full" /></aside>
				{/if}
			</div>
		</div>
	{/if}
{:else}
	<DeskShell
		title={t.title}
		eyebrow="Courses &amp; Trainings › {t.kind === 'ilt' ? 'Training' : 'Course'}"
		meta="{trainingStore.categoryName(t.categoryId)} · {t.code}{trainer ? ` · ${trainer.name}` : ''} · {p.status === 'completed' ? `Completed${p.completedAt ? ` ${formatDate(p.completedAt)}` : ''}` : overdue ? `Overdue since ${formatDate(due)}` : due ? `Complete by ${formatDate(due)}` : 'No due date'}"
		sub=""
		stats={[
			{ label: 'Progress', value: `${p.pct}%` },
			t.kind === 'ilt' ? { label: 'Sessions attended', value: `${p.attended} / ${t.sessionCount}` } : { label: 'Lessons done', value: `${p.lessonsDone} / ${all.length}` },
			...(quizzes.length ? [{ label: 'Quizzes passed', value: `${quizzes.filter((m) => p.quizzes[m.id]?.passed).length} / ${quizzes.length}` }] : [])
		]}
		panelTitle="Course outline"
		base={COURSES}
		selected={id}
	>
		{#snippet grid()}{/snippet}

		<!-- Left panel: the outline (e-learning) or the next session (live training) -->
		{#snippet summary()}
			<AmberPanel title="Your sessions" sub={t.kind === 'ilt' ? `${t.sessionCount} sessions · ${t.sessionHours} h each` : ''} footer="Talk to L&D or your trainer if you are stuck.">
				{#if enrolled && p.status !== 'completed'}<ExtensionRequest trainingId={id} {personId} due={due || undefined} />{/if}
				{#if t.kind === 'ilt'}
					{@const s = nextSession(t, today)}
					<AttentionItem icon={ICON.session} title={s ? `Next: ${formatDate(s.date)}` : 'No upcoming session'} text={s ? `${s.start || 'Time to be set'} · ${placeOf(s)}` : 'All sessions are held.'} />
				{/if}
			</AmberPanel>
		{/snippet}

		<!-- Right: the step -->
		{#snippet caseView()}
			<div class="space-y-6">
				<a href={COURSES} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />Courses &amp; Trainings</a>

				{#if t.kind === 'ilt'}
					<section>
						<h2 class={H}>Sessions</h2>
						<p class="mt-0.5 text-xs text-text-muted">
							{enrolled ? `${p.attended} of ${t.sessionCount} attended · ` : ''}{t.trainingType}{#if recs.length} · <a href="/learning-development/learn/recordings-help" class="font-semibold text-primary hover:underline">How to watch recordings?</a>{/if}
						</p>
						<CellGrid class="mt-4" cols="sm:grid-cols-2 2xl:grid-cols-3">
							{#each t.sessions as s, i (i)}
								{@const held = !!s.date && s.date < today}
								<div class="bg-surface p-5">
									<div class="flex items-start justify-between gap-3">
										<p class="text-sm font-bold text-text-primary">Session {i + 1}</p>
										<span class="text-xs font-bold {held ? 'text-text-muted' : 'text-primary'}">{held ? 'Held' : 'Upcoming'}</span>
									</div>
									<p class="mt-3 text-xs text-text-secondary">{s.date ? formatDate(s.date) : 'Date to be set'}{s.start ? ` · ${s.start}` : ''}</p>
									<p class="mt-1 text-xs text-text-muted">{s.delivery.mode === 'online' ? 'Online' : `In person · ${placeOf(s)}`}</p>
									{#if held && enrolled}
										{@const mk = marks[i]}
										<p class="mt-2 text-xs font-semibold {mk === 'attended' ? 'text-status-present-text' : mk === 'missed' ? 'text-status-absent-text' : 'text-text-muted'}">{mk === 'attended' ? 'You attended' : mk === 'missed' ? 'You missed it' : 'Attendance not recorded'}</p>
									{/if}
									{#if s.delivery.mode === 'online' && !held}<div class="mt-3"><JoinButton session={s} hours={t.sessionHours} /></div>{/if}
									{#each recs.filter((r) => r.sessionKey === sessionKeyOf(s)) as r (r.id)}
										<a href={r.link} target="_blank" rel="noopener" class="mt-3 flex items-center gap-1.5 rounded-lg bg-primary-soft px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20"><PlayCircle class="h-3.5 w-3.5 shrink-0" /><span class="min-w-0 truncate">Watch · {r.title}</span></a>
									{/each}
								</div>
							{/each}
						</CellGrid>
						{#if t.learn}<p class="mt-6 whitespace-pre-line text-sm text-text-secondary">{t.learn}</p>{/if}
						{#if enrolled && t.assessed}
							{@const r = attendanceStore.sheet(t.id)?.results?.[personId]}
							<p class="mt-4 text-sm"><span class="font-semibold text-text-primary">Assessment:</span> <span class="font-semibold {r === 'pass' ? 'text-status-present-text' : r === 'fail' ? 'text-status-absent-text' : 'text-text-muted'}">{r === 'pass' ? 'Pass' : r === 'fail' ? 'Fail' : 'Not marked yet'}</span></p>
						{/if}
						{#if enrolled && p.status === 'completed'}
							<!-- Live-training feedback once completed (ld-tna-delivery) -->
							<div class="mt-8">
								<h2 class="mb-4 {H}">Rate this training</h2>
								<FeedbackForm trainingId={id} {personId} required={false} />
							</div>
						{/if}
					</section>
				{/if}
			</div>
		{/snippet}
	</DeskShell>
{/if}

<!-- DeskShell sets the title for the other states; the e-learning page has none -->
<svelte:head>{#if course && canView}<title>{course.title} — HRIS Enterprise</title>{/if}</svelte:head>

<svelte:window onscroll={fit} onresize={fit} />

<style>
	/* Rainbow ring that circles the unlocked follow-up button a few times, then stops (ld-lesson-types-followups) */
	@property --ring {
		syntax: '<angle>';
		initial-value: 0deg;
		inherits: false;
	}
	.unlock-glow {
		border: 3px solid transparent;
		background:
			linear-gradient(var(--color-primary), var(--color-primary)) padding-box,
			conic-gradient(from var(--ring), #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #6366f1, #d946ef, #ef4444) border-box;
		box-shadow: inset 0 0 12px rgb(255 255 255 / 0.35);
		animation: ring-spin 0.8s linear 3;
	}
	@keyframes ring-spin {
		to {
			--ring: 360deg;
		}
	}
	/* Reduced motion: one slow, still pulse instead of the spin, so the ring still ends and clears */
	@media (prefers-reduced-motion: reduce) {
		.unlock-glow {
			animation: ring-still 1.5s linear 1;
		}
	}
	@keyframes ring-still {
		to {
			--ring: 0deg;
		}
	}
</style>
