<!-- Courses & Trainings (FDD-02 FR-9.4, 9.5, 9.7; ld-courses-and-trainings) in the offboarding desk frame (ld-page-shell):
	 Courses (e-learning, enrolled and finished) | Trainings (live: upcoming, and past with attendance) |
	 Explore (optional courses, and Knowledge Library materials; ld-learn-explore). Notices and Help open as modals.
	 The amber panel and hero figures follow the tab. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { Clock, Search } from '@lucide/svelte';
	import { Button, Modal } from '$lib/components/ui';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import TrainingCover from '$lib/components/learning-development/TrainingCover.svelte';
	import CourseCell from '$lib/components/learning-development/learn/CourseCell.svelte';
	import TrainingCell from '$lib/components/learning-development/learn/TrainingCell.svelte';
	import PastTrainingCell from '$lib/components/learning-development/learn/PastTrainingCell.svelte';
	import { mainCount, mainTab, pill, seg, SEG } from '$lib/components/learning-development/learn/pill';
	import { diffDays, formatDate } from '$lib/data/offboardingDates';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { requestStore } from '$lib/data/learning-development/requests/store.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { attendanceStore } from '$lib/data/learning-development/attendance/store.svelte';
	import { totalHours, type ElearningCourse } from '$lib/data/learning-development/training/types';
	import { browsable, lastAccess, myTrainings, pastTrainings, trainingHistory } from '$lib/data/learning-development/progress/learner';
	import { dueOf, isOverdue, type Enrollment } from '$lib/data/learning-development/progress/metrics';
	import { me } from '$lib/data/learning-development/progress/me';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { canSee, whoOf } from '$lib/data/learning-development/training/seenBy';
	import { goto } from '$app/navigation';
	import { BookOpen, CircleHelp, Compass, FileQuestion, Megaphone, Presentation } from '@lucide/svelte';
	import TestCell from '$lib/components/learning-development/learn/TestCell.svelte';
	import RequestCell from '$lib/components/learning-development/learn/RequestCell.svelte';
	import type { InboxItem } from '$lib/data/learning-development/requests/types';
	import { Send } from '@lucide/svelte';
	import { attemptsLeft, attemptsUsed, testState, type TestState } from '$lib/data/learning-development/progress/test';
	import { pctOf } from '$lib/data/learning-development/progress/metrics';
	import type { Attempt } from '$lib/data/learning-development/progress/types';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import MaterialCell from '$lib/components/learning-development/learn/MaterialCell.svelte';
	import MaterialModal from '$lib/components/learning-development/learn/MaterialModal.svelte';
	import NoticeList from '$lib/components/learning-development/learn/NoticeList.svelte';
	import FaqList from '$lib/components/learning-development/learn/FaqList.svelte';
	import { inAudience } from '$lib/data/learning-development/library/rules';
	import { libraryStore } from '$lib/data/learning-development/library/store.svelte';
	import type { LibraryItem } from '$lib/data/learning-development/library/types';
	import { engagementStore } from '$lib/data/learning-development/engagement/store.svelte';
	import { circularsFor } from '$lib/data/learning-development/engagement/rules';

	const BASE = '/learning-development/learn/courses';
	const FILTERS = [
		{ id: 'all', label: 'All', keep: (_: Enrollment) => true },
		{ id: 'mandatory', label: 'Mandatory', keep: (x: Enrollment) => x.t.mandatory },
		{ id: 'optional', label: 'Optional', keep: (x: Enrollment) => !x.t.mandatory },
		{ id: 'in-progress', label: 'In progress', keep: (x: Enrollment) => x.p.status === 'in-progress' },
		{ id: 'completed', label: 'Completed', keep: (x: Enrollment) => x.p.status === 'completed' }
	] as const;

	// Explore holds Browse and the Knowledge Library (ld-learn-explore); ?tab=browse still opens it
	type Tab = 'courses' | 'trainings' | 'exams' | 'explore';
	const tab = $derived<Tab>(page.url.searchParams.get('tab') === 'browse' ? 'explore' : ((['trainings', 'exams', 'explore'] as const).find((t) => t === page.url.searchParams.get('tab')) ?? 'courses'));
	const view = $derived(page.url.searchParams.get('view') === 'materials' ? 'materials' : 'courses');
	// Notices and FAQ open as modals from the address (?show=notices|help), so the dashboard and old Library links land on them
	const show = $derived(page.url.searchParams.get('show'));
	const withParams = (set: Record<string, string | null>) => {
		const u = new URLSearchParams(page.url.searchParams);
		for (const [k, v] of Object.entries(set)) v === null ? u.delete(k) : u.set(k, v);
		const s = u.toString();
		return s ? `${BASE}?${s}` : BASE;
	};
	let query = $state('');
	let filter = $state<(typeof FILTERS)[number]['id']>('all');
	let sort = $state<'due' | 'recent'>('due');
	let when = $state<'upcoming' | 'past'>('upcoming');

	const m = $derived(me());
	// Courses tab: e-learning only; live trainings have their own tab
	const courses = $derived(m.mine.filter((x) => x.t.kind === 'elearning'));
	const shown = $derived.by(() => {
		const q = query.trim().toLowerCase();
		const keep = FILTERS.find((f) => f.id === filter)!.keep;
		const list = courses.filter((x) => keep(x) && (!q || x.t.title.toLowerCase().includes(q) || x.t.code.toLowerCase().includes(q)));
		return sort === 'due'
			? list.sort((a, b) => Number(a.p.status === 'completed') - Number(b.p.status === 'completed') || (dueOf(a) || '9999').localeCompare(dueOf(b) || '9999'))
			: list.sort((a, b) => lastAccess(b).localeCompare(lastAccess(a)));
	});
	const count = (id: (typeof FILTERS)[number]['id']) => courses.filter(FILTERS.find((f) => f.id === id)!.keep).length;

	// Overdue courses, for the hero figure
	const overdue = $derived(courses.filter((x) => x.p.status !== 'completed' && dueOf(x) && isOverdue(x, m.today)));

	// Trainings tab: upcoming (a session to come) and past (all over, with attendance, certificate and recordings)
	const upcoming = $derived(myTrainings(m.mine, m.today));
	const history = $derived(trainingHistory(trainingStore.trainings, attendanceStore.sheets, ldRole.personId));
	const recordingsOf = $derived(new Map(pastTrainings(trainingStore.trainings, ldRole.personId).map((r) => [r.t.id, r.recordings])));
	const certOf = (trainingId: string) => m.certs.find((c) => c.trainingId === trainingId);
	const q = $derived(query.trim().toLowerCase());
	const upcomingShown = $derived(upcoming.filter((r) => !q || r.t.title.toLowerCase().includes(q)));
	const historyShown = $derived(history.filter((h) => !q || h.t.title.toLowerCase().includes(q)));

	// Browse: courses to ask to join, and this person's latest decision on each
	// Only courses whose folders let this person see them (course-lister-folder-audience)
	onMount(() => groupStore.ensure());
	const who = $derived(whoOf(ldRole.personId, groupStore.levelAssignment, groupStore.clusterAssignment));
	const allOthers = $derived(browsable(trainingStore.trainings, ldRole.personId, m.today, (t) => canSee(trainingStore.categories, t, who)));
	const others = $derived(allOthers.filter((t) => !q || t.title.toLowerCase().includes(q)));
	const lastEnrol = (trainingId: string) =>
		requestStore.items.filter((i) => i.kind === 'enrol' && i.trainingId === trainingId && i.employeeId === ldRole.personId).sort((a, b) => b.at.localeCompare(a.at))[0];
	let asking = $state<ElearningCourse | null>(null);
	let reason = $state('');

	// Explore → Materials: library items addressed to this person, with favorites (FR-9.11)
	const items = $derived(ldRole.person ? libraryStore.items.filter((i) => i.status === 'published' && inAudience(ldRole.person!, i.audience)) : []);
	let favOnly = $state(false);
	const materials = $derived(items.filter((i) => (!favOnly || engagementStore.isFavorite(ldRole.personId, i.id)) && (!q || i.title.toLowerCase().includes(q))));
	const favCount = $derived(items.filter((i) => engagementStore.isFavorite(ldRole.personId, i.id)).length);
	let viewing = $state<LibraryItem | null>(null);

	// Notices (FR-9.12) and FAQ (FR-8.2)
	const notices = $derived(ldRole.person ? circularsFor(ldRole.person, engagementStore.circulars) : []);
	const fresh = $derived(notices.filter((c) => diffDays(c.at.slice(0, 10), m.today) <= 14));
	const faqs = $derived(engagementStore.faqs.filter((f) => f.active).sort((a, b) => a.order - b.order));

	// Exams (ld-exams-tab): the learner's pre-tests and final tests, filtered Available / Locked / Completed
	const EXAM_OF: Record<Exclude<TestState, 'none'>, 'available' | 'locked' | 'completed'> = { available: 'available', locked: 'locked', passed: 'completed', taken: 'completed', exhausted: 'completed', pending: 'completed' };
	const examFilter = $derived((['locked', 'completed'] as const).find((f) => f === page.url.searchParams.get('filter')) ?? 'available');
	const exams = $derived(
		m.mine.flatMap((x) => {
			if (x.t.kind !== 'elearning') return [];
			const c = x.t;
			return (['pre', 'final'] as Attempt['kind'][]).flatMap((kind) => {
				const st = testState(c, x.p, kind);
				if (st.state === 'none') return [];
				const done = x.p.attempts.filter((a) => a.kind === kind);
				return [{ c, kind, st, group: EXAM_OF[st.state as Exclude<TestState, 'none'>], used: attemptsUsed(x.p, kind), allowed: attemptsUsed(x.p, kind) + attemptsLeft(c, x.p, kind), best: done.length ? Math.max(...done.map((a) => Math.round(pctOf(a)))) : null, open: x.p.open?.kind === kind }];
			});
		})
	);
	const examCount = (g: string) => exams.filter((r) => r.group === g).length;
	const examsShown = $derived(exams.filter((r) => r.group === examFilter && (!q || r.c.title.toLowerCase().includes(q))));
	const examHref = (r: (typeof exams)[number]) => (r.st.state === 'locked' ? `${BASE}/${r.c.id}` : `${BASE}/${r.c.id}/test?kind=${r.kind}`);

	// Requests to L&D (ld-requests-popup): to join a course, for more time, for another attempt
	const REQ_WHAT: Record<Exclude<InboxItem['kind'], 'rsvp'>, string> = { enrol: 'Join a course', 'extend-batch': 'More time', 'extend-assessment': 'Assessment extension' };
	const requests = $derived(requestStore.items.filter((i) => i.employeeId === ldRole.personId && i.kind !== 'rsvp').sort((a, b) => b.at.localeCompare(a.at)));
	const reqWaiting = $derived(requests.filter((i) => !i.decision).length);
	const reqStatus = (i: InboxItem): [string, 'pending' | 'good' | 'bad'] => (!i.decision ? ['Waiting for L&D', 'pending'] : i.decision.outcome === 'rejected' ? ['Rejected', 'bad'] : ['Approved', 'good']);
	const reqDetail = (i: InboxItem) => (i.extraAttempt ? 'One more final-test attempt' : i.requestedDate ? `Until ${formatDate(i.requestedDate)}` : '');

	const SUB = {
		courses: 'Your e-learning courses, in progress and finished, with due dates.',
		trainings: 'Your live trainings, in person or online: what is coming up and what you attended.',
		exams: 'Pre-tests and final tests in your courses.',
		explore: 'Optional courses you can ask to join, and reference material from L&D.'
	};
	const GRID = 'mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
</script>

<DeskShell
	title="Courses & Trainings"
	eyebrow="Learning &amp; Development · Learn"
	sub={SUB[tab]}
	stats={tab === 'trainings'
		? [
				{ label: 'Upcoming', value: upcoming.length },
				{ label: 'Sessions attended', value: history.reduce((n, h) => n + h.attended, 0) },
				{ label: 'Past trainings', value: history.length },
				{ label: 'Certificates', value: history.filter((h) => certOf(h.t.id)?.status === 'issued').length }
			]
		: tab === 'exams'
			? [
					{ label: 'Available', value: examCount('available'), tone: examCount('available') ? 'late' : 'plain' },
					{ label: 'Passed', value: exams.filter((r) => r.st.state === 'passed').length },
					{ label: 'Pending review', value: exams.filter((r) => r.st.state === 'pending').length },
					{ label: 'No attempts left', value: exams.filter((r) => r.st.state === 'exhausted').length, tone: 'absent' }
				]
		: tab === 'explore'
			? [
					{ label: 'Courses to join', value: allOthers.length },
					{ label: 'Materials', value: items.length },
					{ label: 'Favorites', value: favCount }
				]
			: [
				{ label: 'Overdue', value: overdue.length, tone: 'absent' },
				{ label: 'Courses', value: courses.length },
				{ label: 'In progress', value: count('in-progress') },
				{ label: 'Completed', value: count('completed') }
			]}
	base={BASE}
>
	{#snippet tabs()}
		<a href={BASE} role="tab" aria-selected={tab === 'courses'} class={mainTab(tab === 'courses')}><BookOpen class="mr-1 h-4 w-4" />Courses <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === 'courses')}>{courses.length}</span></a>
		<a href="{BASE}?tab=trainings" role="tab" aria-selected={tab === 'trainings'} class={mainTab(tab === 'trainings')}><Presentation class="mr-1 h-4 w-4" />Trainings <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === 'trainings')}>{upcoming.length + history.length}</span></a>
		<a href="{BASE}?tab=exams" role="tab" aria-selected={tab === 'exams'} class={mainTab(tab === 'exams')}><FileQuestion class="mr-1 h-4 w-4" />Exams <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === 'exams')}>{exams.length}</span></a>
		<a href="{BASE}?tab=explore" role="tab" aria-selected={tab === 'explore'} class={mainTab(tab === 'explore')}><Compass class="mr-1 h-4 w-4" />Explore <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === 'explore')}>{allOthers.length + items.length}</span></a>
	{/snippet}

	{#snippet headerActions()}
		<span class="flex items-center gap-6">
		<a href={withParams({ show: 'notices' })} class="inline-flex items-center gap-1.5 text-sm font-semibold text-text-secondary hover:text-primary"><Megaphone class="h-4 w-4" />Notices {#if fresh.length}<span class="rounded-full bg-primary px-1.5 text-[11px] font-bold text-white">{fresh.length} new</span>{:else}<span class="text-text-muted">{notices.length}</span>{/if}</a>
		<a href={withParams({ show: 'requests' })} class="inline-flex items-center gap-1.5 text-sm font-semibold text-text-secondary hover:text-primary"><Send class="h-4 w-4" />Requests {#if reqWaiting}<span class="rounded-full bg-status-late-bg px-1.5 text-[11px] font-bold text-status-late-text">{reqWaiting} waiting</span>{:else}<span class="text-text-muted">{requests.length}</span>{/if}</a>
		<a href={withParams({ show: 'help' })} class="inline-flex items-center gap-1.5 text-sm font-semibold text-text-secondary hover:text-primary"><CircleHelp class="h-4 w-4" />Help</a>
		</span>
	{/snippet}

	{#snippet belowTabs()}
		<div class="-mx-6 flex flex-wrap items-center gap-3 border-t border-border-default px-6 pt-3">
			<label class="relative min-w-[220px] flex-1 sm:max-w-xs">
				<span class="sr-only">Search</span>
				<Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
				<input class="{FIELD} w-full pl-9" placeholder={tab === 'courses' ? 'Search by title or code' : 'Search by title'} bind:value={query} />
			</label>
			{#if tab === 'courses'}
				<div class={SEG} role="tablist" aria-label="Filter">
					{#each FILTERS as f (f.id)}
						<button type="button" role="tab" aria-selected={filter === f.id} onclick={() => (filter = f.id)} class={seg(filter === f.id)}>
							{f.label} <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{count(f.id)}</span>
						</button>
					{/each}
				</div>
				<label class="ml-auto flex items-center gap-2 text-xs text-text-muted">
					<span class="sr-only">Sort</span>
					<select class="{FIELD} h-9" bind:value={sort}>
						<option value="due">Due date</option>
						<option value="recent">Last accessed</option>
					</select>
				</label>
			{:else if tab === 'trainings'}
				<div class={SEG} role="tablist" aria-label="When">
					<button type="button" role="tab" aria-selected={when === 'upcoming'} onclick={() => (when = 'upcoming')} class={seg(when === 'upcoming')}>Upcoming <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{upcoming.length}</span></button>
					<button type="button" role="tab" aria-selected={when === 'past'} onclick={() => (when = 'past')} class={seg(when === 'past')}>Past <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{history.length}</span></button>
				</div>
			{:else if tab === 'exams'}
				<div class={SEG} role="tablist" aria-label="Show">
					{#each [['available', 'Available'], ['locked', 'Locked'], ['completed', 'Completed']] as [id, label] (id)}
						<a href={withParams({ filter: id === 'available' ? null : id })} role="tab" aria-selected={examFilter === id} class={seg(examFilter === id)}>{label} <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{examCount(id)}</span></a>
					{/each}
				</div>
			{:else if tab === 'explore'}
				<div class={SEG} role="tablist" aria-label="Explore">
					<a href={withParams({ view: null })} role="tab" aria-selected={view === 'courses'} class={seg(view === 'courses')}>Courses <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{allOthers.length}</span></a>
					<a href={withParams({ view: 'materials' })} role="tab" aria-selected={view === 'materials'} class={seg(view === 'materials')}>Materials <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{items.length}</span></a>
				</div>
				{#if view === 'materials'}
					<div class={SEG} role="tablist" aria-label="Show">
						<button type="button" role="tab" aria-selected={!favOnly} class={seg(!favOnly)} onclick={() => (favOnly = false)}>All <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{items.length}</span></button>
						<button type="button" role="tab" aria-selected={favOnly} class={seg(favOnly)} onclick={() => (favOnly = true)}>Favorites <span aria-hidden="true" class="px-1">·</span> <span class="text-text-muted">{favCount}</span></button>
					</div>
				{/if}
			{/if}
		</div>
	{/snippet}

	{#snippet grid()}
		{#if tab === 'trainings'}
			{#if when === 'upcoming'}
				{#if upcomingShown.length}
					<div class={GRID}>
						{#each upcomingShown as r (r.t.id)}
							<div class="overflow-hidden rounded-xl border border-border-default"><TrainingCell t={r.t} p={r.x.p} next={r.next} index={r.index} today={m.today} href="{BASE}/{r.t.id}" /></div>
						{/each}
					</div>
				{:else}
					<p class="mt-6 text-sm text-text-muted">No trainings coming up.</p>
				{/if}
			{:else if historyShown.length}
				<div class={GRID}>
					{#each historyShown as h (h.t.id)}
						<div class="overflow-hidden rounded-xl border border-border-default">
							{#if h.t.kind === 'ilt'}<PastTrainingCell t={h.t} recordings={recordingsOf.get(h.t.id) ?? []} marks={h.marks} certificate={certOf(h.t.id)} href="{BASE}/{h.t.id}" />{/if}
						</div>
					{/each}
				</div>
			{:else}
				<p class="mt-6 text-sm text-text-muted">No past trainings yet.</p>
			{/if}
		{:else if tab === 'exams'}
			{#if examsShown.length}
				<CellGrid class="mt-4" cols="sm:grid-cols-2 2xl:grid-cols-3">
					{#each examsShown as r (r.c.id + r.kind)}
						<TestCell c={r.c} kind={r.kind} state={r.st.state} reason={r.st.reason} used={r.used} allowed={r.allowed} best={r.best} open={r.open} href={examHref(r)} />
					{/each}
				</CellGrid>
			{:else}
				<p class="mt-6 text-sm text-text-muted">{examFilter === 'available' ? 'Nothing to take now. Tests open once you finish a course\'s lessons.' : 'No tests here.'}</p>
			{/if}
		{:else if tab === 'explore' && view === 'materials'}
			{#if materials.length}
				<div data-guide="materials"><CellGrid class="mt-4" cols="sm:grid-cols-2 2xl:grid-cols-3">
					{#each materials as i (i.id)}<MaterialCell item={i} onview={() => (viewing = i)} />{/each}
				</CellGrid></div>
			{:else}
				<p class="mt-6 text-sm text-text-muted">{favOnly ? 'No favorites yet. Star an item to keep it here.' : items.length ? 'No material matches.' : 'Nothing in the library for you yet.'}</p>
			{/if}
		{:else if tab === 'explore'}
			{#if others.length}
				<div class={GRID}>
					{#each others as c (c.id)}
						{@const r = lastEnrol(c.id)}
						<div class="flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none">
							<TrainingCover t={c}>
								{#if c.mandatory}<span class="absolute bottom-2 left-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white">Mandatory</span>{/if}
							</TrainingCover>
							<div class="flex flex-1 flex-col p-4">
								<div class="flex items-start justify-between gap-3">
									<div class="min-w-0">
										<p class="truncate text-sm font-bold text-text-primary">{c.title}</p>
										<p class="truncate text-[11px] text-text-muted">{trainingStore.categoryName(c.categoryId)} · {c.difficulty}</p>
									</div>
									{#if r && !r.decision}<span class="shrink-0 text-xs font-bold text-status-late-text">Requested</span>{/if}
								</div>
								<p class="mt-3 line-clamp-2 text-xs text-text-secondary">{c.shortDesc}</p>
								<p class="mt-2 inline-flex items-center gap-1 text-[11px] text-text-muted"><Clock class="h-3 w-3" /> {totalHours(c)} h{c.audience.endDate ? ` · open until ${formatDate(c.audience.endDate)}` : ''}</p>
								{#if r?.decision?.outcome === 'rejected'}<p class="mt-2 text-xs text-status-absent-text">Not approved{r.decision.note ? `: ${r.decision.note}` : ''}</p>{/if}
							</div>
							{#if !r || r.decision}
								<!-- Full-width CTA flush with the card's edges -->
								<button type="button" onclick={() => ((asking = c), (reason = ''))} class="h-11 w-full shrink-0 bg-primary text-sm font-semibold text-white outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-white/40">Request to join</button>
							{/if}
						</div>
					{/each}
				</div>
			{:else}
				<p class="mt-6 text-sm text-text-muted">No optional courses to join right now.</p>
			{/if}
		{:else if shown.length}
			<div class={GRID}>
				{#each shown as x (x.t.id)}<CourseCell {x} today={m.today} href="{BASE}/{x.t.id}" />{/each}
			</div>
		{:else}
			<p class="mt-6 text-sm text-text-muted">{courses.length ? 'No course matches.' : 'You have no courses yet.'}</p>
		{/if}
	{/snippet}
</DeskShell>

<Modal open={!!asking} title="Request to join" subtitle={asking?.title} maxWidth="sm" reveal="dots" onclose={() => (asking = null)}>
	<label class="block text-sm font-semibold text-text-primary">
		Why you would like to join <span class="font-normal text-text-muted">(optional)</span>
		<textarea class="{FIELD} mt-1 h-auto w-full py-2 font-normal" rows="3" bind:value={reason}></textarea>
	</label>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (asking = null)}>Cancel</Button>
		<GlowCta size="sm" onclick={() => (asking && requestStore.requestEnrol(asking.id, ldRole.personId, reason), (asking = null))}>Send request</GlowCta>
	{/snippet}
</Modal>

<MaterialModal item={viewing} onclose={() => (viewing = null)} />

<Modal open={show === 'notices' || show === 'help'} title={show === 'help' ? 'Help' : 'Notices'} subtitle={show === 'help' ? 'Answers to common questions.' : 'Addressed to you, newest first.'} maxWidth="lg" reveal="dots" onclose={() => goto(withParams({ show: null }), { replaceState: true, noScroll: true })}>
	{#if show === 'help'}<FaqList {faqs} />{:else}<NoticeList {notices} fresh={new Set(fresh.map((c) => c.id))} />{/if}
</Modal>

<!-- My requests to L&D (ld-requests-popup): newest first, with status and L&D's note -->
<Modal open={show === 'requests'} title="My requests" subtitle="Requests you sent to L&D, and their answers." maxWidth="lg" reveal="dots" onclose={() => goto(withParams({ show: null }), { replaceState: true, noScroll: true })}>
	<div class="space-y-4">
		<p class="text-sm text-text-secondary">Need a training that isn't offered? Add it as an Additional training in <a href="/learning-development/learn/mdp" class="font-semibold text-primary hover:underline">My MDP</a>.</p>
		{#if requests.length}
			<CellGrid cols="sm:grid-cols-2">
				{#each requests as i (i.id)}
					{@const st = reqStatus(i)}
					<RequestCell what={REQ_WHAT[i.kind as keyof typeof REQ_WHAT]} about={trainingStore.byId(i.trainingId)?.title ?? '—'} detail={reqDetail(i)} reason={i.reason} at={i.at} status={st[0]} tone={st[1]} decidedAt={i.decision?.at} note={i.decision?.note} />
				{/each}
			</CellGrid>
		{:else}
			<p class="text-sm text-text-muted">No requests yet.</p>
		{/if}
	</div>
</Modal>
