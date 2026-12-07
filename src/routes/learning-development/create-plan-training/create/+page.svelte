<script lang="ts">
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import { beforeNavigate, replaceState } from '$app/navigation';
	import { onMount, untrack } from 'svelte';
	import { fade } from 'svelte/transition';
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import { Button, Card, Stepper } from '$lib/components/ui';
	import DotRipple from '$lib/components/offboarding/DotRipple.svelte';
	import StepCourse from '$lib/components/learning-development/form/StepCourse.svelte';
	import StepLaunch from '$lib/components/learning-development/form/StepLaunch.svelte';
	import StepPeople from '$lib/components/learning-development/form/StepPeople.svelte';
	import StepTrainer from '$lib/components/learning-development/form/StepTrainer.svelte';
	import StepContent from '$lib/components/learning-development/form/StepContent.svelte';
	import StepFinal from '$lib/components/learning-development/form/StepFinal.svelte';
	import TrainingSummary from '$lib/components/learning-development/form/TrainingSummary.svelte';
	import EnrolledPanel from '$lib/components/learning-development/enrolled/EnrolledPanel.svelte';
	import TrainingView from '$lib/components/learning-development/TrainingView.svelte';
	import { SubmitTransition } from '$lib/components/self-exit/submitTransition.svelte';
	import { applyAllDelivery, resizeSessions } from '$lib/data/learning-development/training/draft';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { batchPrefill } from '$lib/data/learning-development/tna/batches';
	import { participantsOf } from '$lib/data/learning-development/requests/needs';
	import { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { STATUS_LABEL, type TrainingStatus } from '$lib/data/learning-development/training/types';
	import { paper } from '$lib/transitions';
	import { todayIso } from '$lib/data/offboardingDates';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { attendanceStore } from '$lib/data/learning-development/attendance/store.svelte';

	const BASE = '/learning-development/create-plan-training';
	// ?edit=<id> edits a training, ?add=<id> adds people to a launched one
	const editId = page.url.searchParams.get('edit');
	const addId = page.url.searchParams.get('add');
	const targetId = editId ?? addId;
	const existing = targetId ? store.byId(targetId) : undefined;
	// "Create course" / "Create live training" on the desk pre-pick the kind
	const askedKind = page.url.searchParams.get('kind');
	// ?need=batch:<id> starts the live training of a TNA batch (ld-tna-batches): its course folder and title, its placed people and dates
	const need = page.url.searchParams.get('need');
	if (browser && !existing && need?.startsWith('batch:')) cycleStore.ensure();
	const batch = !existing && need?.startsWith('batch:') ? cycleStore.batches.find((b) => b.id === need.slice(6) && !b.trainingId) : undefined;
	const prefill = batch && batchPrefill(batch, cycleStore.byId(batch.cycleId), cycleStore.mdps);
	const form = prefill ? new TrainingForm(undefined, false, 'ilt', prefill) : new TrainingForm(existing, !!addId, askedKind === 'elearning' || askedKind === 'ilt' ? askedKind : undefined);
	if (prefill?.online) applyAllDelivery(form.draft, 'online');
	// The batch's trainer and venue (ld-tna-admin-notices)
	if (prefill?.trainer) form.draft.trainer = { ...prefill.trainer };
	if (prefill?.venue) for (const s of form.draft.sessions) if (s.delivery.mode === 'in-person') s.delivery.venue = prefill.venue;
	// A trainer's new training is theirs to teach (D8)
	if (ldRole.role === 'trainer' && form.mode === 'new') form.draft.trainer = { source: 'internal', id: ldRole.personId };
	// New batch opens straight at People (?step=people)
	// ?step=people|content|final opens that step (New batch, Edit content)
	// ?step=launch opens Launch, after the last step; the step follows the address when only it changes (the journey guide)
	const openStep = (s: string | null) => {
		if (s && form.steps.includes(s as (typeof form.steps)[number])) form.step = form.steps.indexOf(s as (typeof form.steps)[number]);
		else if (s === 'launch') form.step = form.steps.length;
	};
	openStep(page.url.searchParams.get('step'));
	let lastStep = page.url.searchParams.get('step');
	$effect(() => {
		const s = page.url.searchParams.get('step');
		if (s !== lastStep) untrack(() => ((lastStep = s), openStep(s)));
	});

	// Edit steps or the people enrolled and how they are doing (?view=enrolled); only for an existing training
	const canView = !!existing && !addId;
	let view = $state<'edit' | 'enrolled'>(canView && page.url.searchParams.get('view') === 'enrolled' ? 'enrolled' : 'edit');
	function show(v: 'edit' | 'enrolled') {
		view = v;
		const u = new URL(page.url);
		if (v === 'enrolled') u.searchParams.set('view', 'enrolled');
		else u.searchParams.delete('view');
		replaceState(u, {});
	}
	onMount(() => progressStore.ensure());
	const enrolledData = $derived({ trainings: store.trainings, records: progressStore.records, employees: EMPLOYEES, today: todayIso() });

	const d = $derived(form.draft);
	const LABEL = { course: 'Course', trainer: 'Trainer', people: 'People', content: 'Content', final: 'Final test' } as const;
	const COPY = {
		course: { title: 'The course', sub: 'What it is, how long it takes, and how learners are tested.' },
		trainer: { title: 'Who teaches it', sub: 'Anyone in the company, or an outside trainer.' },
		people: { title: 'Who must take it', sub: 'Pick individuals, departments or employee types, or upload a CSV. The same start and finish dates for everyone.' },
		content: { title: 'Content', sub: 'Modules and lessons: video, text, audio, quizzes and assignments, with follow-ups and attachments. Changes save as you go.' },
		final: { title: 'Final test', sub: 'The question bank for the pre-test and the final test. Changes save when you save the questions.' },
		launch: { title: 'Launch', sub: 'Check it, then publish and invite, or keep it as a draft.' }
	};
	const STEPS = [...form.steps.map((k) => LABEL[k]), 'Launch'];
	const copy = $derived(COPY[form.key]);

	const live = !!existing && existing.status !== 'draft';
	const canDraft = !existing || existing.status === 'draft';

	// The session rows follow the number of sessions, keeping rows already filled
	$effect(() => {
		const n = d.sessionCount;
		untrack(() => {
			if (d.kind === 'ilt' && d.sessions.length !== Math.max(Math.floor(n) || 0, 0)) d.sessions = resizeSessions(d.sessions, n);
		});
	});

	beforeNavigate((nav) => {
		if (form.dirty && !confirm('Leave this page? What you entered will be lost.')) nav.cancel();
	});

	// Same hand-over as "Create an exit": the hero floods blue, the form slides away, the saved training unrolls
	const t = new SubmitTransition();
	const covered = $derived(t.animating && t.flood.current > 0.9);
	const inverted = $derived(t.animating && t.flood.current > 0.55);

	let savedId = $state('');
	const saved = $derived(savedId ? store.byId(savedId) : undefined);
	// Link a batch's new training, and on every save of a batch's training move its people's MDP lines along
	function syncTna(id: string) {
		cycleStore.ensure();
		if (batch) cycleStore.linkTraining(batch.id, id);
		const tr = store.byId(id);
		if (tr) cycleStore.syncBatch(id, participantsOf(tr), tr.status === 'published');
	}
	function finish(status: TrainingStatus) {
		// A new e-learning course saved as a draft opens straight in the editor on Content, which needs a saved course (ld-course-editor).
		// A full load, since this page reads the course it edits once.
		if (!existing && status === 'draft' && form.draft.kind === 'elearning') {
			const id = form.save('draft');
			if (id) {
				syncTna(id);
				location.href = `${BASE}/create?edit=${id}&step=content`;
			}
			return;
		}
		return t.run(
			() => {
				savedId = form.save(status) ?? '';
				if (savedId) syncTna(savedId);
				return savedId;
			},
			() => {}
		);
	}

	const heading = form.mode === 'add' ? `Add people to ${existing?.title}` : existing ? `Edit ${existing.title}` : 'Create training';
	const intro = $derived(
		form.mode === 'add'
			? `${existing?.participants.length} people are already in. The ones you add get the enrollment email.`
			: existing
				? `${existing.code} · ${STATUS_LABEL[existing.status]}. Changes are recorded in its history.`
				: 'Four steps: the course, who teaches it, who must take it, then launch.'
	);
</script>

<svelte:head>
	<title>{heading} — HRIS Enterprise</title>
</svelte:head>

{#if targetId && !existing}
	<div class="rounded-xl border border-border-default bg-surface p-8">
		<h1 class="text-lg font-bold text-text-primary">Training not found</h1>
		<a href={BASE} class="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Back to all trainings</a>
	</div>
{:else}
	<div class="space-y-6">
		<Card variant="elevated" padding="none" class="relative z-10 min-h-[220px] overflow-hidden px-16 py-14 !shadow-[0_3px_12px_rgba(15,23,42,0.05)] transition-colors duration-500 {covered ? '!bg-primary' : ''}">
			<DotRipple flood={t.animating ? t.flood.current : undefined} />
			<div class="relative z-10 max-w-4xl transition-colors duration-[400ms] {inverted ? 'text-white' : 'text-text-primary'}">
				{#if t.heroMode === 'form'}
					<div out:fade={{ duration: 200 }}>
						<a href={existing ? `${BASE}?training=${existing.id}` : askedKind === 'ilt' ? `${BASE}?tab=live` : BASE} class="inline-flex items-center gap-1.5 text-xs font-semibold {inverted ? 'text-white/80' : 'text-text-muted hover:text-text-primary'}"><ArrowLeft class="h-3.5 w-3.5" /> {existing ? 'Back to the training' : 'Back to all trainings'}</a>
						<h1 class="mt-4 text-[clamp(1.5rem,3vw,2.5rem)] font-bold leading-tight">{heading}</h1>
						<p class="mt-3 max-w-xl text-base {inverted ? 'text-white/90' : 'text-text-secondary'}">{intro}</p>
					</div>
				{:else if t.heroMode === 'result' && saved}
					<div in:fade={{ duration: 300 }}>
						<h1 class="text-[clamp(1.5rem,3vw,2.5rem)] font-bold leading-tight">{saved.title} {saved.status === 'published' && !live ? 'is live' : 'saved'}</h1>
						<p class="mt-3 text-base {inverted ? 'text-white/90' : 'text-text-secondary'}">{saved.code} · {STATUS_LABEL[saved.status]} · {saved.participants.length} people</p>
					</div>
				{/if}
			</div>
		</Card>

		{#if t.showForm}
			<div out:paper={{ duration: 380, drift: 48 }} class="-mt-12 grid overflow-hidden rounded-b-xl bg-surface lg:grid-cols-[var(--desk-panel-w)_1fr]">
				<TrainingSummary {form} />
				<section class="min-w-0 p-6 pt-12" aria-live="polite">
					{#if canView}
						<div class="mb-4 flex gap-2" role="tablist">
							{#each [['edit', 'Edit'], ['enrolled', 'Enrolled']] as const as [id, label] (id)}
								<button type="button" role="tab" aria-selected={view === id} class="rounded-full px-4 py-1.5 text-sm font-semibold {view === id ? 'bg-primary text-white' : 'bg-inset text-text-secondary hover:text-text-primary'}" onclick={() => show(id)}>{label}</button>
							{/each}
						</div>
					{/if}
					{#if view === 'enrolled' && existing}
						<EnrolledPanel t={existing} data={enrolledData} planned={form.people} marks={attendanceStore.sheets[existing.id]?.marks} base={BASE} onpeople={() => { show('edit'); form.goTo(form.steps.indexOf('people')); }} />
					{:else}
					<div data-guide="editor-steps"><Stepper steps={STEPS} current={form.step} reached={form.reached} title={copy.title} subtitle={copy.sub} onselect={(i) => form.goTo(i)} /></div>

					<div class="mt-6 min-w-0" data-guide="editor-body">
						{#if form.key === 'course'}<StepCourse {form} />
						{:else if form.key === 'trainer'}<StepTrainer {form} />
						{:else if form.key === 'people'}<StepPeople {form} />
						{:else if form.key === 'content' && existing}<StepContent id={existing.id} />
						{:else if form.key === 'final' && existing}<StepFinal id={existing.id} />
						{:else}<StepLaunch {form} />{/if}
					</div>

					<div class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-5">
						<Button variant="outline" size="lg" disabled={form.step === 0 || t.busy} onclick={() => form.back()}>
							{#snippet leadingIcon()}<ArrowLeft class="h-4 w-4" />{/snippet}
							Back
						</Button>
						<div class="flex flex-wrap gap-2" data-guide="editor-finish">
							{#if canDraft && form.mode !== 'add'}
								<Button variant="outline" size="lg" disabled={t.busy} onclick={() => finish('draft')}>Save as draft</Button>
							{/if}
							{#if form.key !== 'launch'}
								<Button size="lg" onclick={() => form.next()}>
									Continue
									{#snippet trailingIcon()}<ArrowRight class="h-4 w-4" />{/snippet}
								</Button>
							{:else if form.mode === 'add'}
								<Button size="lg" disabled={t.busy} onclick={() => finish('published')}>Add {form.people.length} {form.people.length === 1 ? 'person' : 'people'}</Button>
							{:else if existing && existing.status !== 'draft' && existing.status !== 'pending'}
								<Button size="lg" disabled={t.busy} onclick={() => finish(existing.status)}>Save changes</Button>
							{:else}
								{#if existing?.status === 'pending'}<Button variant="outline" size="lg" disabled={t.busy} onclick={() => finish('pending')}>Save changes</Button>{/if}
								{#if ldRole.canPublish}
									<Button size="lg" disabled={t.busy} onclick={() => finish('published')}>Publish & invite</Button>
								{:else if existing?.status !== 'pending'}
									<!-- A trainer hands it to the L&D Admin, who publishes and invites -->
									<Button size="lg" disabled={t.busy} onclick={() => finish('pending')}>Submit for review</Button>
								{/if}
							{/if}
						</div>
					</div>
					{/if}
				</section>
			</div>
		{/if}

		{#if t.showResult && saved}
			<div in:paper={{ duration: 560, drift: 16 }} class="-mt-12 grid overflow-hidden rounded-b-xl bg-surface lg:grid-cols-[var(--desk-panel-w)_1fr]">
				<TrainingSummary {form} />
				<section class="min-w-0 p-6 pt-12" aria-label="Saved training"><TrainingView t={saved} base={BASE} /></section>
			</div>
		{/if}
	</div>
{/if}
