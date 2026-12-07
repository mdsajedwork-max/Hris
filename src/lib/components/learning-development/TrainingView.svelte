<!-- One training opened on the desk (?training=<id>): every field, its rules or session plan, status actions and history -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { ArrowLeft, Copy, Layers, Pencil, UserPlus } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import RecordingsPanel from './RecordingsPanel.svelte';
	import TrainingCover from './TrainingCover.svelte';
	import CourseOutline from './CourseOutline.svelte';
	import EnrolledPanel from './enrolled/EnrolledPanel.svelte';
	import { onMount } from 'svelte';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { attendanceStore } from '$lib/data/learning-development/attendance/store.svelte';
	import { todayIso } from '$lib/data/offboardingDates';
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';
	import { toDraft } from '$lib/data/learning-development/training/draft';
	import { TRANSITIONS } from '$lib/data/learning-development/training/lifecycle';
	import { orgName } from '$lib/data/learning-development/training/orgs';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { placeOf, KIND_LABEL, STATUS_LABEL, totalHours, type Training } from '$lib/data/learning-development/training/types';
	import { validatePublish, validateSubmit } from '$lib/data/learning-development/training/validation';
	import { ldRole } from '$lib/data/learning-development/role.svelte';

	let { t, base }: { t: Training; base: string } = $props();

	onMount(() => progressStore.ensure());
	const enrolledData = $derived({ trainings: store.trainings, records: progressStore.records, employees: EMPLOYEES, today: todayIso() });

	const yes = (b: boolean) => (b ? 'Yes' : 'No');
	const trainer = $derived(store.trainerInfo(t.trainer));
	const facts = $derived<[string, string][]>([
		['Hours', `${totalHours(t)} h`],
		['Trainer', trainer ? `${trainer.name}${trainer.active ? '' : ' (Inactive)'}` : 'Not chosen'],
		['People', t.status === 'published' || t.status === 'archived' ? `${t.participants.length} enrolled` : `${t.audience.chips.length ? 'Picked, invited at launch' : 'None picked'}`],
		['Dates', t.audience.startDate && t.audience.endDate ? `${formatDate(t.audience.startDate)} to ${formatDate(t.audience.endDate)}` : 'Not set']
	]);
	const ctx = $derived({ trainings: store.trainings, categories: store.categories, editingId: t.id });
	const missing = $derived(Object.keys(validateSubmit(toDraft(t), ctx)).length);
	/** Publishing from Pending needs everything, and people for a mandatory training */
	const publishErrors = $derived(validatePublish(toDraft(t), ctx));
	const publishBlocked = $derived(Object.keys(publishErrors).length > 0);

	const rows = $derived.by(() => {
		const common: { label: string; value: string }[] = [];
		if (t.kind === 'ilt')
			return [
				...common,
				{ label: 'Training type', value: t.trainingType },
				{ label: 'Target audience', value: t.targetAudience || '—' },
				{ label: 'Sessions', value: `${t.sessionCount} × ${t.sessionHours} h = ${totalHours(t)} h` },
				{ label: 'Certification', value: t.certified ? 'Certified' : 'Non-certified' }
			];
		const v = t.visibility;
		return [
			...common,
			{ label: 'Language · Level', value: `${t.language} · ${t.difficulty}` },
			{ label: 'Serial', value: String(t.serial) },
			{ label: 'Visibility', value: v.mode === 'public' ? 'Public, all organizations' : `${v.mode === 'private' ? 'Private' : 'Selected'}: ${v.orgIds.map(orgName).join(', ')}` },
			{ label: 'Certificate required', value: yes(t.flags.certificate) },
			{ label: 'Feedback mandatory', value: yes(t.flags.feedback) },
			{ label: 'Pre-assessment', value: yes(t.flags.preAssessment) },
			{ label: 'Final assessment', value: yes(t.flags.finalAssessment) }
		];
	});

	const about = $derived(t.kind === 'elearning' ? t.longDesc || t.shortDesc : t.learn);
	let allHistory = $state(false);
	const H = 'text-sm font-bold text-text-primary';
	const CARD = 'rounded-xl border border-border-default bg-surface p-5';
	const PART = 'bg-surface p-5';

	function newBatch() {
		const id = store.newBatch(t.id);
		if (id) goto(`${base}/create?edit=${id}&step=people`);
	}

	function duplicate() {
		const id = store.duplicate(t.id);
		if (id) goto(`${base}?training=${id}`);
	}
</script>

<!-- An opened training in the learner course page's layout (ld-manage-course-view): header card with cover, details and
	 actions; then content (or the session plan); learners; rules, email and settings; history collapsed -->
<div class="space-y-6">
	<a href="{base}{t.kind === 'ilt' ? '?tab=live' : ''}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />{t.kind === 'ilt' ? 'All live trainings' : 'All courses'}</a>

	<div class="grid overflow-hidden rounded-xl border border-border-default bg-surface md:grid-cols-[minmax(0,2fr)_3fr]">
		<TrainingCover {t} />
		<div class="flex flex-col p-6">
			<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{store.categoryName(t.categoryId)} · {store.subName(t.categoryId, t.subCategoryId)} · {t.code}</p>
			<h1 class="mt-1 text-xl font-bold text-text-primary">{t.title}</h1>
			<div class="mt-3 flex flex-wrap items-center gap-2 text-xs">
				<span class="rounded-full bg-primary-soft px-2.5 py-0.5 font-semibold text-primary">{KIND_LABEL[t.kind]}</span>
				<span class="rounded-full bg-inset px-2.5 py-0.5 font-semibold text-text-secondary">{STATUS_LABEL[t.status]}</span>
				<span class="rounded-full px-2.5 py-0.5 font-semibold {t.mandatory ? 'bg-status-late-bg text-status-late-text' : 'bg-inset text-text-secondary'}">{t.mandatory ? 'Mandatory' : 'Optional'}</span>
			</div>
			<!-- The key facts as one line -->
			<p class="mt-3 text-xs text-text-secondary">{facts.map(([label, value]) => `${label}: ${value}`).join(' · ')}</p>
			{#if about}
				<p class="mt-4 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{t.kind === 'ilt' ? 'What you will learn' : 'About this course'}</p>
				<p class="mt-1 line-clamp-4 whitespace-pre-line text-sm text-text-secondary">{about}</p>
			{/if}

			{#if t.status === 'pending' && publishErrors.content && ldRole.canPublish}
				<p class="mt-2 text-right text-xs font-medium text-status-late-text">{publishErrors.content}. <a href="/learning-development/create-plan-training/create?edit={t.id}&step=content" class="font-semibold underline">Edit content</a></p>
			{/if}
			{#if t.status === 'draft' && missing}
				<p class="mt-2 text-right text-xs font-medium text-status-late-text">{missing} field{missing === 1 ? '' : 's'} still to fill before review. Use Edit.</p>
			{/if}
			<div class="h-5"></div>
			<!-- Actions as a bar along the bottom of the details: flush to its edges, square, hairline dividers -->
			<div class="-mx-6 -mb-6 mt-auto flex flex-wrap items-stretch divide-x divide-border-default border-t border-border-default pt-0">
				<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset" onclick={() => goto(`${base}/create?edit=${t.id}`)}><Pencil class="h-4 w-4" />Edit</button>
				<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset" onclick={duplicate}><Copy class="h-4 w-4" />Duplicate</button>
				{#if t.status === 'published' || t.status === 'archived'}<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset" onclick={newBatch}><Layers class="h-4 w-4" />New batch</button>{/if}
				{#if t.status === 'published'}<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 text-text-primary hover:bg-inset" onclick={() => goto(`${base}/create?add=${t.id}`)}><UserPlus class="h-4 w-4" />Add people</button>{/if}
				<span class="flex-1 !border-l-0"></span>
				<!-- Publishing and archiving are the L&D Admin's; going for review needs every field and session filled -->
				{#each TRANSITIONS[t.status].filter((tr) => ldRole.canPublish || (tr.to !== 'published' && tr.to !== 'archived')) as tr (tr.to)}
					{@const outline = tr.to === 'archived' || (t.status === 'pending' && tr.to === 'draft')}
					<button type="button" class="inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 {outline ? 'text-text-primary hover:bg-inset' : '!border-l-0 bg-primary text-white hover:bg-primary/90'}" disabled={(tr.to === 'pending' && missing > 0) || (tr.to === 'published' && publishBlocked)} onclick={() => store.setStatus(t.id, tr.to)}>{tr.label}</button>
				{/each}
			</div>
		</div>
	</div>

	{#if t.kind === 'elearning'}
		<section>
			<div class="mb-3 flex items-baseline justify-between gap-2">
				<h2 class={H}>Course content</h2>
				<a href="/learning-development/create-plan-training/create?edit={t.id}&step=content" class="text-xs font-semibold text-primary hover:underline">Edit content</a>
			</div>
			<CourseOutline course={t} />
		</section>
	{:else}
		<section>
			<h2 class="mb-3 {H}">Session plan</h2>
			<div class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default bg-surface">
				{#each t.sessions as s, i (i)}
					<div class="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3">
						<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{i + 1}</span>
						<p class="min-w-0 flex-1 text-sm font-semibold text-text-primary">{s.date ? `${formatDate(s.date)} · ${s.start}` : 'Date not set'}</p>
						<p class="text-xs text-text-secondary">{s.delivery.mode === 'online' ? `Online · ${s.delivery.link || 'link not set'}` : placeOf(s)}</p>
					</div>
				{/each}
			</div>
		</section>
		<RecordingsPanel {t} />
	{/if}

	<EnrolledPanel {t} data={enrolledData} planned={t.participants} marks={attendanceStore.sheets[t.id]?.marks} {base} onpeople={() => goto(`${base}/create?edit=${t.id}&step=people`)} />

	<!-- Rules, email, settings and history in one compact card: sections split by hairlines, no gaps between them -->
	<div class="overflow-hidden rounded-xl border border-border-default bg-surface">
		<div class="grid gap-px bg-border-default {t.kind === 'elearning' ? 'lg:grid-cols-3' : ''}">
			{#if t.kind === 'elearning'}
				<section class={PART}>
					<h2 class="mb-3 {H}">Assessment rules</h2>
					{#if t.assessment}
						{@const a = t.assessment}
						<dl class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
							{#each [['Type', a.type === 'all-lessons' ? 'After all lessons' : 'After each module'], ['Questions', a.questions], ['Full mark', a.fullMark], ['Pass mark', `${a.passPct}%`], ['Time limit', `${a.minutes} min`], ['Max attempts', a.maxAttempts], ['Extra attempts', yes(a.extraAttempts)], ['Show answers', yes(a.showAnswers)]] as [label, value] (label)}
								<div><dt class="text-[11px] text-text-muted">{label}</dt><dd class="font-semibold text-text-primary">{value}</dd></div>
							{/each}
						</dl>
					{:else}
						<p class="text-sm text-text-muted">No assessment.</p>
					{/if}
				</section>
				<section class={PART}>
					<h2 class="mb-3 {H}">Notification email</h2>
					<p class="text-sm font-semibold text-text-primary">{t.email.subject}</p>
					<p class="mt-2 line-clamp-6 whitespace-pre-line text-sm text-text-secondary">{t.email.body}</p>
				</section>
			{/if}
			<section class={PART}>
				<h2 class="mb-3 {H}">Settings</h2>
				<dl class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
					{#each rows as r (r.label)}
						<div><dt class="text-[11px] text-text-muted">{r.label}</dt><dd class="font-semibold text-text-primary">{r.value}</dd></div>
					{/each}
				</dl>
			</section>
		</div>
		<!-- History: the latest change, the rest on request -->
		<section class="border-t border-border-default bg-surface-alt px-5 py-3">
			<div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
				<h2 class={H}>History</h2>
				{#if !allHistory && t.history.length}
					{@const h = t.history[t.history.length - 1]}
					<p class="min-w-0 flex-1 truncate text-xs text-text-secondary"><span class="font-semibold text-text-primary">{h.text}</span> · {h.by} · {formatDateTime(h.at)}</p>
				{/if}
				{#if t.history.length > 1}<button type="button" class="ml-auto text-xs font-semibold text-primary hover:underline" onclick={() => (allHistory = !allHistory)}>{allHistory ? 'Show less' : `Show ${t.history.length} changes`}</button>{/if}
			</div>
			{#if allHistory}
				<ol class="mt-2 space-y-1.5">
					{#each [...t.history].reverse() as h, i (i)}
						<li class="text-xs text-text-secondary"><span class="font-semibold text-text-primary">{h.text}</span> · {h.by} · {formatDateTime(h.at)}</li>
					{/each}
				</ol>
			{/if}
		</section>
	</div>
</div>
