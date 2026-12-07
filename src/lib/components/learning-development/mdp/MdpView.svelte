<!-- One MDP (ld-tna-cycle-mdp; LMS_TNA_Workflow_Plan §4.2–4.6): details, supervisor, five-year history, one section per
	 category with a filtered, searchable add list, Additional trainings, then Submit. A Draft saves as it changes;
	 a Pending Supervisor MDP is read-only with Edit and Withdraw, which take it back to Draft. A Returned MDP is edited and resubmitted;
	 from Pending HR on it is read-only with each training's status (ld-tna-mdp-approvals). A supervisor fills a nomination here too. -->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { ArrowLeft, X } from '@lucide/svelte';
	import { Button, Checkbox } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { myEnrollments } from '$lib/data/learning-development/progress/learner';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { deferredFromLast } from '$lib/data/learning-development/tna/notices';
	import { certificateStore } from '$lib/data/learning-development/certificates/store.svelte';
	import TrainingPicker from './TrainingPicker.svelte';
	import LineStatus from '$lib/components/learning-development/approvals/LineStatus.svelte';
	import LogList from '$lib/components/learning-development/approvals/LogList.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { isOpen, validSupervisor, type Errors } from '$lib/data/learning-development/tna/cycle';
	import { choosable, courseOptions, minimumFor, supervisorOf } from '$lib/data/learning-development/tna/mdp';
	import { eligible, history } from '$lib/data/learning-development/tna/offerings';
	import { COURSE_MAX, MDP_STATUS_LABEL, TNA_CATEGORIES, type Mdp, type MdpCourse, type MdpLine, type TnaCategory } from '$lib/data/learning-development/tna/types';
	import type { CourseSource } from '$lib/data/learning-development/training/types';
	import { formatDate, formatDateTime, todayIso } from '$lib/data/offboardingDates';

	/** `actor`: who is acting; the employee, or the supervisor filling a nomination */
	let { mdp, onback, actor = mdp.employeeId }: { mdp: Mdp; onback: () => void; actor?: string } = $props();

	const today = todayIso();
	const cycle = $derived(cycleStore.byId(mdp.cycleId)!);
	const employee = $derived(employeeById(mdp.employeeId)!);
	const ctx = $derived(cycleStore.contextFor(cycle, mdp.employeeId, today));
	const who = $derived(ctx?.who ?? { level: null, cluster: null });
	const done = $derived(ctx?.done ?? new Map<string, string>());
	const names = $derived(cycleStore.names(who));
	const open = $derived(isOpen(cycle, today));
	const nominating = $derived(!!mdp.nominatedBy && actor === mdp.nominatedBy);
	/** HR filling it on the employee's behalf (ld-tna-mdp-admin) */
	const onBehalf = $derived(actor === 'HR' && !!mdp.addedByHr && mdp.status === 'draft');
	/** Someone filling it for the employee: no contact or supervisor editing */
	const proxy = $derived(nominating || onBehalf);
	const owner = $derived(mdp.nominatedBy ? nominating : onBehalf || actor === mdp.employeeId);
	const editing = $derived(open && owner && (mdp.status === 'draft' || mdp.status === 'returned'));
	const sn = $derived(mdp.snapshot);

	let errors = $state<Errors>({});
	let saved = $state('');
	let confirm = $state<'clear' | 'edit' | 'withdraw' | null>(null);
	const errorCount = $derived(Object.keys(errors).length);

	/** Every change saves the draft (V1, V4, V5 checked); a refusal shows where it applies */
	function put(patch: Parameters<typeof cycleStore.saveDraft>[1]) {
		const r = cycleStore.saveDraft(mdp.id, patch, today);
		errors = r ?? {};
		saved = r ? '' : 'Draft saved';
	}
	const nextId = () => `l-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
	const snapshotLines = () => $state.snapshot(mdp.lines) as MdpLine[];

	// --- Categories ---
	const CATS = $derived(TNA_CATEGORIES.filter((k) => k !== 'Additional' && (k !== 'Functional' || who.cluster !== null)) as Exclude<TnaCategory, 'Additional'>[]);
	const offeringOf = (id?: string) => cycle.offerings.find((o) => o.id === id);
	const linesOf = (k: TnaCategory) => mdp.lines.filter((l) => l.category === k);
	const countOf = (k: TnaCategory) => linesOf(k).filter((l) => l.status !== 'Rejected').length;
	/** What can be added to a section: choosable courses not yet on it, then completed ones shown disabled */
	function optionsFor(k: TnaCategory) {
		const onIt = new Set(linesOf(k).filter((l) => l.status !== 'Rejected').map((l) => offeringOf(l.offeringId)?.courseId));
		const free = choosable(cycle, who, done, mdp, k).filter((o) => !onIt.has(o.courseId));
		const seen = new Set<string>();
		const completed = cycle.offerings.filter((o) => o.category === k && eligible(o, who) && done.has(o.courseId) && !seen.has(o.courseId) && seen.add(o.courseId));
		return { free: free.sort((a, b) => a.title.localeCompare(b.title)), completed };
	}
	function add(k: TnaCategory, offeringId: string) {
		if (!offeringId) return;
		put({ lines: [...snapshotLines(), { id: nextId(), category: k, offeringId, source: 'Self', status: 'Proposed' }] });
	}
	const removeLine = (id: string) => put({ lines: snapshotLines().filter((l) => l.id !== id) });

	// The employee opened it: their decision notices are read (ld-tna-admin-notices)
	onMount(() => {
		if (actor === mdp.employeeId) cycleStore.markSeen(mdp.id);
	});
	// Trainings deferred in the last closed cycle, to add again while still offered
	const deferred = $derived(editing ? deferredFromLast(cycleStore.cycles, cycleStore.mdps, mdp.employeeId, cycle, who, mdp.lines) : []);

	// --- Additional ---
	const additional = $derived(linesOf('Additional'));
	const addAdditional = () => put({ lines: [...snapshotLines(), { id: nextId(), category: 'Additional', title: '', type: 'In-house', justification: '', source: 'Self', status: 'Proposed' }] });
	const editAdditional = (id: string, patch: Partial<MdpLine>) => put({ lines: snapshotLines().map((l) => (l.id === id ? { ...l, ...patch } : l)) });

	// --- Courses (the Course column): optional, up to COURSE_MAX per skill; enrolled when HR approves the MDP ---
	const courses = $derived(mdp.courses ?? []);
	const snapshotCourses = () => $state.snapshot(courses) as MdpCourse[];
	const coursesOf = (k: TnaCategory) => courses.filter((c) => c.category === k);
	const courseTitle = (c: MdpCourse) => c.title || trainingStore.byId(c.trainingId ?? '')?.title || 'No longer offered';
	const addCourse = (k: TnaCategory, trainingId: string) => put({ courses: [...snapshotCourses(), { id: nextId(), category: k, trainingId }] });
	const addCourseAdditional = () => put({ courses: [...snapshotCourses(), { id: nextId(), category: 'Additional', title: '', justification: '' }] });
	const editCourse = (id: string, patch: Partial<MdpCourse>) => put({ courses: snapshotCourses().map((c) => (c.id === id ? { ...c, ...patch } : c)) });
	const removeCourse = (id: string) => put({ courses: snapshotCourses().filter((c) => c.id !== id) });
	/** Courses not chosen yet; ones the employee is already enrolled in are shown greyed */
	const courseItems = (k: TnaCategory) =>
		courseOptions(trainingStore.trainings, who, k)
			.filter((t) => !courses.some((c) => c.trainingId === t.id))
			.map((t) => (t.participants.includes(mdp.employeeId) ? { id: t.id, title: t.title, note: 'Already enrolled', disabled: true } : { id: t.id, title: t.title, note: `${t.durationHours} h` }));
	const courseState = (c: MdpCourse) => (mdp.status === 'approved' ? (c.trainingId ? 'Enrolled' : 'Approved') : '');

	// --- Supervisor ---
	const fromMaster = $derived(validSupervisor(employee, EMPLOYEES));
	const supervisor = $derived(sn ? employeeById(sn.supervisorId) : (() => {
		const s = supervisorOf(mdp, employee, EMPLOYEES);
		return s ? employeeById(s.id) : undefined;
	})());

	// --- History ---
	const hist = $derived.by(() => {
		const data = { trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today };
		return history(myEnrollments(data, mdp.employeeId), trainingStore.categories, trainingStore.courses, certificateStore.certs.filter((c) => c.employeeId === mdp.employeeId), today);
	});
	let allHistory = $state(false);

	// V8: the employee confirms the MDP; HR on behalf and a supervisor's nomination are their own acknowledgment (ld-tna-mdp-record)
	let confirmed = $state(false);
	function submit() {
		const r = nominating ? cycleStore.submitNomination(mdp.id, actor, today) : onBehalf ? cycleStore.submitOnBehalf(mdp.id, today) : cycleStore.submit(mdp.id, mdp.employeeId, today, confirmed);
		errors = r ?? {};
		saved = r ? '' : nominating ? 'Nominated and sent to HR.' : onBehalf ? 'Submitted on their behalf; it goes to their supervisor.' : 'Submitted. Your supervisor reviews it next.';
		if (!r) return;
		tick().then(() => document.querySelector('[data-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
	}
	function act() {
		const c = confirm;
		confirm = null;
		if (c === 'clear') {
			cycleStore.clearLines(mdp.id, today);
			saved = 'Choices cleared';
		} else if (c && cycleStore.reopen(mdp.id, today, c === 'edit' ? 'edit' : 'withdraw')) saved = c === 'edit' ? 'Back in Draft: submit it again when you are done' : 'Withdrawn to Draft';
	}

	const value = 'mt-0.5 text-sm font-semibold text-text-primary';
	const label = 'text-[11px] font-semibold text-text-muted';
	const tag = 'rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-semibold text-primary';
</script>

<div class="space-y-8">
	<div class="flex items-center gap-3" data-guide="mdp-status">
		<button type="button" class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-colors hover:bg-inset hover:text-text-primary" aria-label="My MDP" title="My MDP" onclick={onback}><ArrowLeft class="h-4 w-4" /></button>
		<div class="min-w-0 flex-1">
			<h2 class="text-base font-bold text-text-primary">MDP {cycle.period}</h2>
			<p class="truncate text-xs text-text-muted">{MDP_STATUS_LABEL[mdp.status]}{#if mdp.submittedAt && mdp.status !== 'draft'} · submitted {formatDateTime(mdp.submittedAt)}{/if} · closes {formatDate(cycle.closes)}</p>
		</div>
	</div>

	{#if mdp.nominatedBy}<p class="text-xs text-text-muted">Nominated by {employeeById(mdp.nominatedBy)?.name ?? mdp.nominatedBy}.</p>{/if}
	{#if mdp.addedByHr}<p class="text-xs text-text-muted">Added by HR on {employee.name}'s behalf.</p>{/if}
	{#if mdp.status === 'returned'}
		<p class="rounded-lg bg-status-late-bg px-4 py-3 text-sm text-status-late-text" role="status">Returned: “{mdp.returnComment}”. Change it{open ? ' and submit it again' : ''}.</p>
	{:else if mdp.status === 'pending-hr'}
		<p class="rounded-lg bg-primary-soft px-4 py-3 text-sm text-primary" role="status">Your supervisor sent it to HR on {formatDate(mdp.sentAt)}. It can no longer be changed.</p>
	{:else if mdp.status === 'approved'}
		<p class="flex flex-wrap items-center gap-3 rounded-lg bg-status-present-bg px-4 py-3 text-sm text-status-present-text" role="status"><span class="flex-1">Approved by HR on {formatDate(mdp.approvedAt)}.</span><a href="/learning-development/learn/mdp/print?id={mdp.id}" class="font-semibold underline">Print MDP</a></p>
	{:else if !open}
		<p class="rounded-lg bg-status-late-bg px-4 py-3 text-sm text-status-late-text" role="status">MDP submission is closed for {cycle.period}. You can still read it.</p>
	{:else if mdp.status === 'pending-supervisor'}
		<p class="rounded-lg bg-primary-soft px-4 py-3 text-sm text-primary" role="status">Waiting for your supervisor. To change it, use Edit; it goes back to Draft until you submit again.</p>
	{/if}
	{#if saved}<p class="text-xs font-medium text-status-present-text" role="status">{saved}</p>{/if}
	{#if errors.cycle}<p class="text-xs font-medium text-status-absent" role="alert" data-error>{errors.cycle}</p>{/if}

	<div class="divide-y divide-border-default">
	<div class="space-y-8 pb-8">
	<section>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Your details</h3>
		<dl class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default sm:grid-cols-3">
			{#each [['Appraisal period', cycle.period], ['Name', `${sn?.name ?? employee.name} · ${employee.id}`], ['Designation', sn?.designation ?? employee.designation], ['Department', sn?.department ?? employee.department], ['Business', sn?.business ?? employee.business], ['Location', sn?.location ?? employee.location], ['Date of birth', formatDate(sn?.dob ?? employee.dob)], ['Joining date', formatDate(sn?.joiningDate ?? employee.joiningDate)], ['Current position', sn?.currentPosition ?? employee.currentPosition ?? '—'], ['Present job started on', formatDate(sn?.jobStartedOn ?? employee.jobStartedOn)]] as [k, v] (k)}
				<div class="bg-surface px-4 py-3"><dt class={label}>{k}</dt><dd class={value}>{v}</dd></div>
			{/each}
			<div class="bg-surface px-4 py-3 sm:col-span-2">
				<dt class={label}>Level and cluster</dt>
				<dd class="mt-1 flex flex-wrap gap-2"><span class={tag}>{sn?.levelName || names.level}</span>{#if who.cluster || sn?.clusterName}<span class={tag}>{sn?.clusterName || names.cluster}</span>{:else}<span class="text-xs text-status-late-text">No cluster: Functional training isn't offered, because your department has no cluster.</span>{/if}</dd>
			</div>
		</dl>
		{#if !proxy}<div class="mt-3 grid gap-3 sm:grid-cols-3">
			{#each [['email', 'Official email', 'name@company.com'], ['mobile', 'Mobile', '01XXXXXXXXX'], ['qualification', 'Qualification', 'e.g. MBA']] as [key, text, hint] (key)}
				{@const k = key as 'email' | 'mobile' | 'qualification'}
				<label class="block space-y-1" data-error={errors[k] ? '' : undefined}>
					<span class={label}>{text}</span>
					<input class="{FIELD} w-full" placeholder={hint} disabled={!editing} value={mdp.contact[k]} onchange={(e) => put({ contact: { ...mdp.contact, [k]: e.currentTarget.value } })} />
					{#if errors[k]}<span class="block text-xs font-medium text-status-absent" role="alert">{errors[k]}</span>{/if}
				</label>
			{/each}
		</div>{/if}
	</section>

	{#if !proxy}<section data-error={errors.supervisor ? '' : undefined}>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Supervisor</h3>
		{#if !fromMaster && editing}
			<label class="mb-3 block max-w-xs space-y-1">
				<span class={label}>Your supervisor isn't in the employee master. Enter their staff ID</span>
				<input class="{FIELD} w-full uppercase" placeholder="E1042" value={mdp.manualSupervisorId ?? ''} onchange={(e) => put({ manualSupervisorId: e.currentTarget.value.trim().toUpperCase() })} />
			</label>
		{/if}
		{#if supervisor}
			<div class="flex items-center gap-3 rounded-xl border border-border-default px-4 py-3">
				<div class="min-w-0 flex-1">
					<p class="truncate text-sm font-semibold text-text-primary">{supervisor.name} <span class="font-normal text-text-muted">· {supervisor.id}</span></p>
					<p class="truncate text-xs text-text-muted">{supervisor.designation} · {supervisor.department}</p>
					<p class="truncate text-xs text-text-muted">{sn?.supervisorEmail ?? supervisor.email ?? '—'} · {sn?.supervisorMobile ?? supervisor.mobile ?? '—'}</p>
				</div>
				{#if !fromMaster || sn?.manualSupervisor}<span class="rounded-md bg-status-late-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-late-text">Manual supervisor</span>{/if}
			</div>
		{:else if fromMaster === false && !editing}
			<p class="text-sm text-text-muted">No supervisor entered.</p>
		{/if}
		{#if errors.supervisor}<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{errors.supervisor}</p>{/if}
	</section>{/if}

	<section>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Training history, last five years</h3>
		{#if hist.rows.length}
			<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
				{#each allHistory ? hist.rows : hist.rows.slice(0, 5) as r (r.trainingId)}
					<li class="flex flex-wrap items-center gap-3 px-4 py-2.5">
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm font-semibold text-text-primary">{r.title}</span>
							<span class="block text-xs text-text-muted">{r.type} · {r.competency} · completed {formatDate(r.done)}</span>
						</span>
						{#if r.certificateId}<a href="/learning-development/certificates/print?id={r.certificateId}" class="text-xs font-semibold text-primary hover:underline">Certificate</a>{/if}
					</li>
				{/each}
			</ul>
			{#if hist.rows.length > 5}<button type="button" class="mt-2 text-xs font-semibold text-primary hover:underline" onclick={() => (allHistory = !allHistory)}>{allHistory ? 'Show fewer' : `Show all ${hist.rows.length}`}</button>{/if}
		{:else}
			<p class="text-sm text-text-muted">No completed training in the last five years.</p>
		{/if}
	</section>
	</div>

	<div class="space-y-8 py-8" data-guide="mdp-lines">
	<div class="grid gap-8 lg:grid-cols-2">
	<div class="min-w-0 space-y-8">
		<h2 class="text-base font-bold text-text-primary">Your training skills</h2>
	{#each CATS as k (k)}
		{@const rule = cycle.rules[k]}
		{@const mine = linesOf(k)}
		{@const min = minimumFor(cycle, who, done, mdp, k)}
		{@const opts = optionsFor(k)}
		<section data-error={errors[`cat.${k}`] ? '' : undefined}>
			<div class="mb-3 flex flex-wrap items-center gap-2">
				<h3 class="text-sm font-bold text-text-primary">{k}</h3>
				<span class="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">{countOf(k)} of {rule.max}</span>
				<span class="text-xs text-text-muted">{rule.min === rule.max ? `pick ${rule.min}` : `pick ${rule.min}–${rule.max}`}{k === 'Functional' && names.cluster ? ` · ${names.cluster}` : ''}</span>
			</div>
			{#if mine.length}
				<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
					{#each mine as l (l.id)}
						<li class="flex items-center gap-3 px-4 py-2.5" data-error={errors[`line.${l.id}`] ? '' : undefined}>
							<span class="min-w-0 flex-1">
								<span class="block truncate text-sm text-text-primary">{offeringOf(l.offeringId)?.title ?? 'No longer offered'}</span>
								{#if errors[`line.${l.id}`]}<span class="block text-xs font-medium text-status-absent" role="alert">{errors[`line.${l.id}`]}</span>{/if}
							</span>
							{#if l.status !== 'Proposed' || mdp.status !== 'draft'}<LineStatus {l} />{/if}
							{#if editing && l.source === 'Self'}<button type="button" class="rounded-lg p-1.5 text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Remove {offeringOf(l.offeringId)?.title}" onclick={() => removeLine(l.id)}><X class="h-4 w-4" /></button>{/if}
						</li>
					{/each}
				</ul>
			{/if}
			{#if editing && countOf(k) < rule.max}
				{#if opts.free.length || opts.completed.length}
					<TrainingPicker placeholder="Search and add a {k} training" items={[...opts.free.map((o) => ({ id: o.id, title: o.title })), ...opts.completed.map((o) => ({ id: o.id, title: o.title, note: `Completed ${formatDate(done.get(o.courseId))}`, disabled: true }))]} onpick={(id) => add(k, id)} />
				{/if}
				{#if !opts.free.length && min < rule.min}<p class="mt-2 text-xs text-text-muted">No more {k} training is open to you this cycle.</p>{/if}
			{/if}
			{#if errors[`cat.${k}`]}<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{errors[`cat.${k}`]}</p>{/if}
		</section>
	{/each}
	<section data-error={errors['cat.Additional'] ? '' : undefined}>
		<div class="mb-1 flex flex-wrap items-center gap-2">
			<h3 class="text-sm font-bold text-text-primary">Additional</h3>
			<span class="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">{countOf('Additional')} of {cycle.rules.Additional.max}</span>
		</div>
		<p class="mb-3 text-xs text-text-muted">A training you need that isn't in the lists above.</p>
		{#each additional as l (l.id)}
			<div class="mb-5 grid gap-2 sm:grid-cols-[1fr_9rem_auto]" data-error={errors[`line.${l.id}`] ? '' : undefined}>
				<input class="{FIELD} w-full" placeholder="Training title" aria-label="Training title" disabled={!editing} value={l.title} onchange={(e) => editAdditional(l.id, { title: e.currentTarget.value })} />
				<select class="{FIELD} w-full" aria-label="In-house or External" disabled={!editing} value={l.type} onchange={(e) => editAdditional(l.id, { type: e.currentTarget.value as CourseSource })}>
					<option value="In-house">In-house</option>
					<option value="External">External</option>
				</select>
				{#if editing}<button type="button" class="justify-self-end rounded-lg p-2 text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Remove" onclick={() => removeLine(l.id)}><X class="h-4 w-4" /></button>{/if}
				<textarea class="{FIELD} h-auto w-full py-2 sm:col-span-3" rows="2" placeholder="Why you need it" aria-label="Justification" disabled={!editing} value={l.justification} onchange={(e) => editAdditional(l.id, { justification: e.currentTarget.value })}></textarea>
				{#if l.status !== 'Proposed'}<div class="sm:col-span-3"><LineStatus {l} /></div>{/if}
				{#if errors[`line.${l.id}`]}<p class="text-xs font-medium text-status-absent sm:col-span-3" role="alert">{errors[`line.${l.id}`]}</p>{/if}
			</div>
		{/each}
		{#if editing && countOf('Additional') < cycle.rules.Additional.max}
			<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={addAdditional}>+ Add a training not in the list</button>
		{/if}
		{#if errors['cat.Additional']}<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{errors['cat.Additional']}</p>{/if}
	</section>
	</div>
	<div class="min-w-0 space-y-8">
		<h2 class="text-base font-bold text-text-primary">Course</h2>
	{#each CATS as k (k)}
		{@const chosen = coursesOf(k)}
		{@const items = courseItems(k)}
		<section data-error={errors[`ccat.${k}`] ? '' : undefined}>
			<div class="mb-3 flex flex-wrap items-center gap-2">
				<h3 class="text-sm font-bold text-text-primary">{k}</h3>
				<span class="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">{chosen.length} of {COURSE_MAX}</span>
				<span class="text-xs text-text-muted">optional</span>
			</div>
			{#if chosen.length}
				<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
					{#each chosen as c (c.id)}
						<li class="flex items-center gap-3 px-4 py-2.5" data-error={errors[`course.${c.id}`] ? '' : undefined}>
							<span class="min-w-0 flex-1">
								<span class="block truncate text-sm text-text-primary">{courseTitle(c)}</span>
								{#if errors[`course.${c.id}`]}<span class="block text-xs font-medium text-status-absent" role="alert">{errors[`course.${c.id}`]}</span>{/if}
							</span>
							{#if courseState(c)}<span class="rounded-md bg-status-present-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-present-text">{courseState(c)}</span>{/if}
							{#if editing}<button type="button" class="rounded-lg p-1.5 text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Remove {courseTitle(c)}" onclick={() => removeCourse(c.id)}><X class="h-4 w-4" /></button>{/if}
						</li>
					{/each}
				</ul>
			{/if}
			{#if editing && chosen.length < COURSE_MAX}
				{#if items.length}
					<TrainingPicker placeholder="Search and add a {k} course" {items} onpick={(id) => addCourse(k, id)} />
				{:else if !chosen.length}
					<p class="text-xs text-text-muted">No {k} course is available to you right now.</p>
				{/if}
			{/if}
			{#if errors[`ccat.${k}`]}<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{errors[`ccat.${k}`]}</p>{/if}
		</section>
	{/each}
	<section data-error={errors['ccat.Additional'] ? '' : undefined}>
		<div class="mb-1 flex flex-wrap items-center gap-2">
			<h3 class="text-sm font-bold text-text-primary">Additional</h3>
			<span class="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">{coursesOf('Additional').length} of {COURSE_MAX}</span>
		</div>
		<p class="mb-3 text-xs text-text-muted">A course you need that isn't in the lists above.</p>
		{#each coursesOf('Additional') as c (c.id)}
			<div class="mb-5 grid gap-2 sm:grid-cols-[1fr_auto]" data-error={errors[`course.${c.id}`] ? '' : undefined}>
				<input class="{FIELD} w-full" placeholder="Course title" aria-label="Course title" disabled={!editing} value={c.title} onchange={(e) => editCourse(c.id, { title: e.currentTarget.value })} />
				{#if editing}<button type="button" class="justify-self-end rounded-lg p-2 text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Remove" onclick={() => removeCourse(c.id)}><X class="h-4 w-4" /></button>{/if}
				<textarea class="{FIELD} h-auto w-full py-2 sm:col-span-2" rows="2" placeholder="Why you need it" aria-label="Justification" disabled={!editing} value={c.justification} onchange={(e) => editCourse(c.id, { justification: e.currentTarget.value })}></textarea>
				{#if courseState(c)}<span class="justify-self-start rounded-md bg-status-present-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-present-text">{courseState(c)}</span>{/if}
				{#if errors[`course.${c.id}`]}<p class="text-xs font-medium text-status-absent sm:col-span-2" role="alert">{errors[`course.${c.id}`]}</p>{/if}
			</div>
		{/each}
		{#if editing && coursesOf('Additional').length < COURSE_MAX}
			<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={addCourseAdditional}>+ Add a course not in the list</button>
		{/if}
		{#if errors['ccat.Additional']}<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{errors['ccat.Additional']}</p>{/if}
	</section>
	</div>
	</div>

	{#if deferred.length}
		<section data-guide="mdp-deferred">
			<h3 class="mb-1 text-sm font-bold text-text-primary">Deferred last cycle</h3>
			<p class="mb-3 text-xs text-text-muted">Trainings HR deferred in the last cycle. Add them again while they are offered to you.</p>
			<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
				{#each deferred as d (d.line.id)}
					<li class="flex flex-wrap items-center gap-3 px-4 py-2.5">
						<span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold text-text-primary">{d.title}</span><span class="block truncate text-xs text-text-muted">{d.line.category} · {d.reason}</span></span>
						{#if d.offering}<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => add(d.offering!.category as Exclude<TnaCategory, 'Additional'>, d.offering!.id)}>Add</button>{:else}<span class="text-xs text-text-muted">Not offered to you this cycle</span>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
	</div>

	{#if mdp.log.length || open}<div class="space-y-6 pt-8">
	{#if mdp.log.length}<LogList log={mdp.log} />{/if}

	{#if open}
		<div class="space-y-3" data-guide="mdp-submit">
			{#if errorCount}<p class="rounded-lg bg-status-absent-bg px-4 py-2 text-sm text-status-absent-text" role="alert">{errorCount} {errorCount === 1 ? 'thing still needs' : 'things still need'} attention.</p>{/if}
			<div class="flex flex-wrap items-center gap-3">
				{#if confirm}
					<span class="text-xs text-text-secondary">{confirm === 'clear' ? 'Remove every training you chose?' : confirm === 'edit' ? 'Take it back to Draft to edit? You must submit it again.' : 'Withdraw it to Draft? Your supervisor will no longer see it.'}</span>
					<Button variant={confirm === 'clear' ? 'danger' : 'primary'} size="sm" onclick={act}>{confirm === 'clear' ? 'Yes, clear' : confirm === 'edit' ? 'Yes, edit' : 'Yes, withdraw'}</Button>
					<Button variant="outline" size="sm" onclick={() => (confirm = null)}>Cancel</Button>
				{:else if editing}
					{#if mdp.lines.length}<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => (confirm = 'clear')}>Clear all</button>{/if}
					<p class="text-xs text-text-muted">Changes are saved as a draft as you go.</p>
					{#if !nominating && !onBehalf}
						<label class="flex basis-full items-center gap-2 text-xs text-text-secondary" data-guide="mdp-ack" data-error={errors.acknowledge ? '' : undefined}>
							<Checkbox bind:checked={confirmed}><span>I confirm this MDP is correct and complete</span></Checkbox>
							{#if errors.acknowledge}<span class="font-medium text-status-absent" role="alert">{errors.acknowledge}</span>{/if}
						</label>
					{/if}
					{#if errors.eligibility}<p class="basis-full text-xs font-medium text-status-absent" role="alert">{errors.eligibility}</p>{/if}
					<div class="ml-auto"><GlowCta size="sm" onclick={submit}>{nominating ? 'Nominate and send to HR' : onBehalf ? 'Submit for them' : mdp.status === 'returned' ? 'Submit again' : 'Submit'}</GlowCta></div>
				{:else if mdp.status === 'pending-supervisor' && actor === mdp.employeeId}
					<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => (confirm = 'withdraw')}>Withdraw</button>
					<div class="ml-auto"><Button variant="outline" size="sm" onclick={() => (confirm = 'edit')}>Edit</Button></div>
				{/if}
			</div>
		</div>
	{/if}
	</div>{/if}
	</div>
</div>
