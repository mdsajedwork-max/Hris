<!-- Learner dashboard (FDD-02 FR-9.1 to 9.3), in the offboarding frame like the Exit Process page (ld-page-shell):
	 hero with figures and Continue Learning, the Action Center as the amber panel, then courses, timeline and charts -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { ArrowRight, BookOpen } from '@lucide/svelte';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import TrainingCell from '$lib/components/learning-development/learn/TrainingCell.svelte';
	import PastTrainingCell from '$lib/components/learning-development/learn/PastTrainingCell.svelte';
	import LearningTimeline from '$lib/components/learning-development/learn/LearningTimeline.svelte';
	import LearnCalendar from '$lib/components/learning-development/learn/LearnCalendar.svelte';
	import ProgressGlance from '$lib/components/learning-development/learn/ProgressGlance.svelte';
	import { ACTION_ICON, ICON } from '$lib/components/learning-development/learn/panelIcon';
	import { diffDays, formatDate } from '$lib/data/offboardingDates';
	import { coverOf } from '$lib/data/learning-development/training/covers';
	import { assignmentStore, SUBMISSION_LABEL } from '$lib/data/learning-development/assignments/store.svelte';
	import { actionCenter, continueLearning, myTrainings, pastTrainings, learnerFigures, nextLesson, timeline } from '$lib/data/learning-development/progress/learner';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { dueOf } from '$lib/data/learning-development/progress/metrics';
	import { me } from '$lib/data/learning-development/progress/me';
	import { attemptsLeft, pendingResult } from '$lib/data/learning-development/progress/test';
	import { engagementStore } from '$lib/data/learning-development/engagement/store.svelte';
	import { circularsFor, quoteOfDay } from '$lib/data/learning-development/engagement/rules';
	import { onMount } from 'svelte';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { eligibleFor } from '$lib/data/learning-development/tna/cycle';
	import { cycleBanner, decisionNotices } from '$lib/data/learning-development/tna/notices';
	import { whoOf } from '$lib/data/learning-development/training/seenBy';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { slaOf, waitingFor } from '$lib/data/learning-development/tna/approvals';

	const BASE = '/learning-development/learn';
	const COURSES = `${BASE}/courses`;

	const m = $derived(me());
	const actions = $derived(actionCenter(m.mine, m.today, (c, p) => attemptsLeft(c, p, 'final') > 0 && !pendingResult(p)));
	const fig = $derived(learnerFigures(m.mine, m.certs, actions.length));
	const events = $derived(timeline(m.mine, m.certs, 40));
	// Every event, for the learning-year grid in Learning at a glance
	const allEvents = $derived(timeline(m.mine, m.certs, Infinity));
	const cont = $derived(continueLearning(m.mine));
	const contLesson = $derived(cont && cont.t.kind === 'elearning' ? nextLesson(cont.t, cont.p) : undefined);
	const quote = $derived(quoteOfDay(engagementStore.quotes, m.today));
	// Circulars addressed to the person in the last 14 days (FR-9.12; ld-learn-explore), newest first
	const circulars = $derived(ldRole.person ? circularsFor(ldRole.person, engagementStore.circulars).filter((c) => diffDays(c.at.slice(0, 10), m.today) <= 14).slice(0, 5) : []);
	// Live trainings with a session to come, the next session first
	const trainings = $derived(myTrainings(m.mine, m.today));
	// Finished live trainings with recordings this person may watch (ld-training-recordings)
	const past = $derived(pastTrainings(m.data.trainings, ldRole.personId));

	// TNA reminder (ld-tna-cycle-mdp): the open cycle, for someone who can take part and hasn't submitted
	onMount(() => (groupStore.ensure(), cycleStore.ensure(), cycleStore.refreshDelivery(), assignmentStore.ensure()));
	// Assignments graded or returned since the learner last looked (ld-lesson-types-followups)
	const graded = $derived(assignmentStore.items.filter((x) => x.employeeId === ldRole.personId && x.status !== 'submitted' && !x.seen));
	const gradedHref = (x: { trainingId: string; key: string }) => `${COURSES}/${x.trainingId}?lesson=${x.key.replace(/:f$/, '')}${x.key.endsWith(':f') ? '&check=1' : ''}`;
	// After TNA training (ld-tna-delivery): sessions tomorrow, team no-shows and reviews due
	const delivery = $derived(cycleStore.ready ? cycleStore.remindersFor(ldRole.personId, m.today) : []);
	// The open cycle while the person can still submit, counting down in the last week (ld-tna-admin-notices)
	const tna = $derived.by(() => {
		const c = cycleStore.published;
		const p = ldRole.person;
		if (!c || !p || !groupStore.ready) return null;
		const ok = eligibleFor(c, p, whoOf(p.id, groupStore.levelAssignment, groupStore.clusterAssignment).level);
		return cycleBanner(c, cycleStore.mdpOf(c.id, p.id), ok, m.today);
	});
	// What happened to the person's MDPs since they last opened them
	const notices = $derived(cycleStore.mdps.filter((x) => x.employeeId === ldRole.personId).flatMap((x) => decisionNotices(x).map((n) => ({ ...n, mdpId: x.id }))));

	// Team MDPs waiting for the acting person (ld-tna-mdp-approvals)
	const teamWaiting = $derived(cycleStore.published ? waitingFor(ldRole.personId, cycleStore.mdps.filter((x) => x.cycleId === cycleStore.published!.id), EMPLOYEES, m.today) : []);
	const teamLate = $derived(teamWaiting.filter((x) => slaOf(x, m.today)?.state !== 'ok').length);

	const hue = (id: string) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);
	const H = 'text-lg font-bold text-text-primary';
	const SUB = 'mt-0.5 text-xs text-text-muted';
</script>

<DeskShell
	title="My Learning"
	eyebrow="Learning &amp; Development · Learn"
	sub="Your courses, what to do next, and how far you have got."
	stats={[
		{ label: 'Assigned', value: fig.assigned },
		{ label: 'In progress', value: fig.ongoing },
		{ label: 'Completed', value: fig.completed },
		{ label: 'Certificates', value: fig.certificates },
		{ label: 'Overall progress', value: `${fig.overallPct}%` }
	]}
	base={BASE}
>
	{#snippet heroBelowSub()}
		{#if quote}
			<!-- The daily quote sits under the description, quieter than it, before the figures -->
			<figure class="max-w-xl border-l-2 border-primary/60 pl-3">
				<blockquote class="text-sm italic text-text-secondary">“{quote.text}”</blockquote>
				{#if quote.author}<figcaption class="mt-0.5 text-[11px] text-text-muted">{quote.author}</figcaption>{/if}
			</figure>
		{/if}
	{/snippet}

	{#snippet grid()}
		<!-- Two columns: what to do on the left; the calendar on the right from the top, in view while scrolling
			 (ld-dashboard-calendar). On narrow screens the calendar comes right after Up next. -->
		<div class="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
			<div class="min-w-0 space-y-10">
			{#if cont}
				<!-- Continue learning: the course to pick up now -->
				<section aria-label="Continue learning">
					<div class="grid overflow-hidden rounded-xl border border-border-default bg-surface sm:grid-cols-[240px_1fr]">
						<!-- Thumbnail: the course banner, else its first module's image, else a cover tinted by category -->
						<div class="relative aspect-video sm:aspect-auto sm:min-h-full">
							{#if coverOf(cont.t)}
								<img src={coverOf(cont.t)} alt="" class="absolute inset-0 h-full w-full object-cover" />
							{:else if cont.t.kind === 'elearning' && cont.t.content.modules[0]?.thumbId}
								<MediaImg id={cont.t.content.modules[0].thumbId} class="absolute inset-0 h-full w-full object-cover" />
							{:else}
								<div class="absolute inset-0" style="background: linear-gradient(135deg, hsl({hue(cont.t.categoryId)} 60% 50%), hsl({(hue(cont.t.categoryId) + 40) % 360} 65% 62%))">
									<BookOpen class="absolute right-3 top-3 h-7 w-7 text-white/40" />
								</div>
							{/if}
						</div>
						<div class="p-5">
						<div class="flex flex-wrap items-start justify-between gap-3">
							<div class="min-w-0">
								<p class="truncate text-base font-bold text-text-primary">{cont.t.title}</p>
								<p class="text-xs text-text-muted">{contLesson ? `Next: ${contLesson.l.title}` : 'All lessons done'}{dueOf(cont) ? ` · complete by ${formatDate(dueOf(cont))}` : ''}</p>
							</div>
							<span class="text-2xl font-extrabold tabular-nums text-text-primary">{cont.p.pct}%</span>
						</div>
						<div class="mt-4 h-1.5 overflow-hidden rounded-full bg-border-default" role="progressbar" aria-valuenow={cont.p.pct} aria-valuemin={0} aria-valuemax={100} aria-label="{cont.p.pct}% done">
							<div class="h-full rounded-full bg-primary" style="width: {cont.p.pct}%"></div>
						</div>
						<div class="mt-5">
							<GlowCta size="md" onclick={() => goto(`${COURSES}/${cont.t.id}${contLesson ? `?lesson=${contLesson.l.id}` : ""}`)}>
								{cont.p.status === 'in-progress' ? 'Resume' : 'Start'} course
								{#snippet trailing()}<ArrowRight class="h-4 w-4" />{/snippet}
							</GlowCta>
						</div>
						</div>
					</div>
				</section>
			{/if}

			{#if m.mine.length}
				<ProgressGlance part="glance" mine={m.mine} events={allEvents} today={m.today} coursesHref={COURSES} />
			{/if}
				{#if m.mine.length}
					<ProgressGlance part="upnext" mine={m.mine} events={allEvents} today={m.today} coursesHref={COURSES} />
				{/if}
				<!-- On narrow screens the calendar sits right after Up next -->
				<div class="lg:hidden"><LearnCalendar mine={m.mine} today={m.today} coursesHref={COURSES} /></div>
			<section aria-labelledby="trainings">
				<!-- At most 3 cards each; the rest are on Courses & Trainings -->
				<div class="flex items-baseline justify-between gap-3"><h2 id="trainings" class={H}>Your trainings</h2>{#if trainings.length > 3}<a href="{COURSES}?tab=trainings" class="text-xs font-semibold text-primary hover:underline">See all {trainings.length}</a>{/if}</div>
				{#if trainings.length}
					<CellGrid class="mt-4" cols="sm:grid-cols-2 2xl:grid-cols-3">
						{#each trainings.slice(0, 3) as r (r.t.id)}<TrainingCell t={r.t} p={r.x.p} next={r.next} index={r.index} today={m.today} href="{COURSES}/{r.t.id}" />{/each}
					</CellGrid>
				{:else}
					<p class="mt-4 text-sm text-text-muted">No trainings coming up.</p>
				{/if}
			</section>
				{#if m.mine.length}
				<section aria-labelledby="timeline">
					<h2 id="timeline" class={H}>Learning timeline</h2>
					<p class="{SUB} mb-4">What you have done, newest first.</p>
					<LearningTimeline {events} />
				</section>
				{/if}
			</div>
			<!-- Wide screens: the calendar is its own column, scrolling with the page so its top stays level with the first card -->
			<aside class="hidden lg:block">
				<LearnCalendar mine={m.mine} today={m.today} coursesHref={COURSES} />
			</aside>
		</div>
	{/snippet}
</DeskShell>
