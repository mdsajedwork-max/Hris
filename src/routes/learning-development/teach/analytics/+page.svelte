<!-- Teaching Analytics (design D8) in the offboarding desk frame (ld-page-shell): the Learning Overview tabs over the acting
	 trainer's trainings only; what needs attention (overdue, behind, low pass rates) in the amber panel; ?course= drills down -->
<script lang="ts">
	import { page } from '$app/state';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import OverviewTab from '$lib/components/learning-development/overview/OverviewTab.svelte';
	import CoursesTab from '$lib/components/learning-development/overview/CoursesTab.svelte';
	import CourseAnalytics from '$lib/components/learning-development/overview/CourseAnalytics.svelte';
	import AssessmentsTab from '$lib/components/learning-development/overview/AssessmentsTab.svelte';
	import PeopleTab from '$lib/components/learning-development/overview/PeopleTab.svelte';
	import '$lib/components/learning-development/overview/viz.css';
	import { ICON } from '$lib/components/learning-development/learn/panelIcon';
	import { pill } from '$lib/components/learning-development/learn/pill';
	import { isAdmin, ldRole } from '$lib/data/learning-development/role.svelte';
	import { me } from '$lib/data/learning-development/progress/me';
	import { attention, heroFigures, NO_FILTERS, type PeopleFilters } from '$lib/data/learning-development/progress/metrics';
	import { courseRating } from '$lib/data/learning-development/progress/learner';
	import { scopeData } from '$lib/data/learning-development/teach/scope';

	const BASE = '/learning-development/teach/analytics';
	const TABS = [
		{ id: 'overview', label: 'Overview' },
		{ id: 'courses', label: 'Courses' },
		{ id: 'assessments', label: 'Assessments' },
		{ id: 'people', label: 'People' }
	];

	const data = $derived(scopeData(me().data, ldRole.personId, isAdmin(ldRole.role)));
	const hero = $derived(heroFigures(data));
	const alerts = $derived(attention(data));
	const ratings = $derived(data.trainings.map((t) => courseRating(data.records, t.id)).filter((r) => r !== null));
	const avgRating = $derived(ratings.length ? (ratings.reduce((n, r) => n + r.avg * r.n, 0) / ratings.reduce((n, r) => n + r.n, 0)).toFixed(1) : '—');

	const courseId = $derived(page.url.searchParams.get('course') ?? undefined);
	const tab = $derived(courseId ? 'courses' : (TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'overview'));
	const peopleFilters = $derived<PeopleFilters>({
		...NO_FILTERS,
		department: page.url.searchParams.get('department') ?? '',
		status: page.url.searchParams.get('status') ?? '',
		trainingId: page.url.searchParams.get('training') ?? ''
	});
	const ALERT_ICON = { overdue: ICON.overdue, behind: ICON.alert, lowpass: ICON.alert };
</script>

<DeskShell
	title="Teaching Analytics"
	eyebrow="Learning &amp; Development · Teach"
	sub="How the learners in your own trainings are doing."
	stats={[
		{ label: 'Overdue', value: hero.overdue, tone: 'absent' },
		{ label: 'Learners', value: hero.enrolled },
		{ label: 'Completed', value: hero.completed },
		{ label: 'Pass rate', value: hero.passRate === null ? '—' : `${Math.round(hero.passRate)}%` },
		{ label: 'Avg rating', value: avgRating },
		{ label: 'Hours delivered', value: hero.manHours }
	]}
	panelTitle="Needs attention"
	panelSub="Overdue learners, trainings behind schedule, and low pass rates."
	panelFooter="Remind learners through their manager before the finish date."
	base={BASE}
	selected={courseId}
>
	{#snippet panel()}
		{#each alerts as a (a.id)}
			<AttentionItem icon={ALERT_ICON[a.kind]} title={a.title} text={a.text} actionLabel="Open" href="{BASE}?course={a.trainingId}" />
		{:else}
			<AttentionItem icon={ICON.done} title="Nothing waiting" text={data.trainings.length ? 'No one is overdue and every assessment passes well.' : 'You do not teach any training yet.'} />
		{/each}
	{/snippet}

	{#snippet tabs()}
		{#each TABS as t (t.id)}
			<a href="{BASE}?tab={t.id}" role="tab" aria-selected={tab === t.id} class={pill(tab === t.id)}>{t.label}</a>
		{/each}
	{/snippet}

	{#snippet grid()}
		<section class="viz mt-6 min-w-0" aria-label="Teaching analytics">
			{#if !data.trainings.length}
				<p class="text-sm text-text-muted">You do not teach any training yet.</p>
			{:else if tab === 'overview'}<OverviewTab {data} base={BASE} />
			{:else if tab === 'courses'}<CoursesTab {data} base={BASE} />
			{:else if tab === 'assessments'}<AssessmentsTab {data} base={BASE} />
			{:else}{#key page.url.search}<PeopleTab {data} initial={peopleFilters} />{/key}{/if}
		</section>
	{/snippet}

	{#snippet caseView(id)}
		<section class="viz min-w-0" aria-label="Course analytics">
			{#if data.trainings.some((t) => t.id === id)}
				<CourseAnalytics {data} trainingId={id} back="{BASE}?tab=courses" />
			{:else}
				<p class="text-sm font-semibold text-text-primary">Course not found among your trainings.</p>
				<a href="{BASE}?tab=courses" class="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Back to your courses</a>
			{/if}
		</section>
	{/snippet}
</DeskShell>
