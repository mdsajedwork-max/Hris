<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon } from '@hugeicons/core-free-icons';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import OverviewTab from '$lib/components/learning-development/overview/OverviewTab.svelte';
	import CoursesTab from '$lib/components/learning-development/overview/CoursesTab.svelte';
	import CourseAnalytics from '$lib/components/learning-development/overview/CourseAnalytics.svelte';
	import AssessmentsTab from '$lib/components/learning-development/overview/AssessmentsTab.svelte';
	import PeopleTab from '$lib/components/learning-development/overview/PeopleTab.svelte';
	import { todayIso } from '$lib/data/offboardingDates';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { delta, heroFigures, monthly, type Data } from '$lib/data/learning-development/progress/metrics';
	import Sparkline from '$lib/components/learning-development/overview/Sparkline.svelte';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { NO_FILTERS, type PeopleFilters } from '$lib/data/learning-development/progress/metrics';
	import '$lib/components/learning-development/overview/viz.css';
	import { mainTab } from '$lib/components/learning-development/learn/pill';
	import { BookOpen, FileQuestion, LayoutDashboard, Users } from '@lucide/svelte';

	const BASE = '/learning-development/overview';
	const TABS = [
		{ id: 'overview', label: 'Overview', icon: LayoutDashboard },
		{ id: 'courses', label: 'Courses', icon: BookOpen },
		{ id: 'assessments', label: 'Assessments', icon: FileQuestion },
		{ id: 'people', label: 'People', icon: Users }
	] as const;
	const ICON = { overdue: Clock01Icon, behind: Alert02Icon, lowpass: Alert02Icon };

	// Trainings launched since the last visit get records for their people
	onMount(() => progressStore.ensure());

	const today = todayIso();
	const data: Data = $derived({ trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today });
	const hero = $derived(heroFigures(data));
	const months = $derived(monthly(data));
	const kpis = $derived([
		{ label: 'Enrolled people', value: String(hero.enrolled), series: months.map((m) => m.enrolled), change: delta(months.map((m) => m.enrolled)), unit: '', upIsGood: true, color: 'var(--viz-1)' },
		{ label: 'Completion rate', value: `${months.at(-1)?.completionPct ?? 0}%`, series: months.map((m) => m.completionPct), change: delta(months.map((m) => m.completionPct)), unit: '%', upIsGood: true, color: 'var(--viz-good)' },
		{ label: 'Overdue', value: String(hero.overdue), series: months.map((m) => m.overdue), change: delta(months.map((m) => m.overdue)), unit: '', upIsGood: false, color: 'var(--viz-bad)' },
		{ label: 'Pass rate', value: hero.passRate === null ? '—' : `${Math.round(hero.passRate)}%`, series: months.map((m) => m.passRate), change: delta(months.map((m) => m.passRate)), unit: '%', upIsGood: true, color: 'var(--viz-4)' }
	]);

	const courseId = $derived(page.url.searchParams.get('course'));
	const tab = $derived(courseId ? 'courses' : (TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'overview'));
	// Charts and insights link to the People tab with filters in the address
	const peopleFilters = $derived<PeopleFilters>({
		...NO_FILTERS,
		department: page.url.searchParams.get('department') ?? '',
		status: page.url.searchParams.get('status') ?? '',
		trainingId: page.url.searchParams.get('training') ?? '',
		q: page.url.searchParams.get('q') ?? ''
	});
</script>

<svelte:head>
	<title>Learning Overview — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero
		title="Learning Overview"
		eyebrow="Learning &amp; Development · Manage"
		sub="Who is enrolled, how far they have got, and how they score."
	/>

	<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
		<section class="viz min-w-0 p-6 pt-6" aria-label="Learning overview" data-guide="page-main">
			<!-- Main tabs in the Learn style (mainTab): flush under the hero and to the edges, a hairline below -->
			<nav class="-mx-6 flex flex-wrap border-b border-border-default" aria-label="Views">
				{#each TABS as t (t.id)}
					<a
						href="{BASE}?tab={t.id}"
						aria-current={tab === t.id ? 'page' : undefined}
						class={mainTab(tab === t.id)}
					>
						<t.icon class="mr-1 h-4 w-4" />{t.label}
					</a>
				{/each}
			</nav>

			<div class="mt-6">
				{#if courseId}<CourseAnalytics {data} trainingId={courseId} back="{BASE}?tab=courses" />
				{:else if tab === 'overview'}
					<!-- Four KPI cards with a 12-month sparkline and the change since last month, at the top of the Overview tab -->
					<div class="mb-6">
		<div class="viz grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
			{#each kpis as k (k.label)}
				{@const up = k.change !== null && k.change > 0}
				{@const good = k.change === null || k.change === 0 ? null : up === k.upIsGood}
				<div class="rounded-xl border border-border-default bg-surface p-4">
					<p class="text-xs font-semibold text-text-muted">{k.label}</p>
					<div class="mt-1 flex items-end justify-between gap-2">
						<p class="text-2xl font-extrabold leading-none text-text-primary">{k.value}</p>
						{#if k.change !== null}<span class="rounded-full px-1.5 py-0.5 text-[11px] font-bold {good === null ? 'bg-inset text-text-muted' : good ? 'bg-status-present-bg text-status-present-text' : 'bg-status-absent-bg text-status-absent-text'}">{up ? '▲' : k.change < 0 ? '▼' : '•'} {Math.abs(k.change)}{k.unit}</span>{/if}
					</div>
					<div class="mt-3"><Sparkline values={k.series} color={k.color} /></div>
					<p class="mt-1 text-[10px] text-text-muted">vs last month · 12 months</p>
				</div>
			{/each}
		</div>
					</div>
					<OverviewTab {data} base={BASE} leaders />
				{:else if tab === 'courses'}<CoursesTab {data} base={BASE} />
				{:else if tab === 'assessments'}<AssessmentsTab {data} base={BASE} />
				{:else}{#key page.url.search}<PeopleTab {data} initial={peopleFilters} leaders />{/key}{/if}
			</div>
		</section>
	</div>
</div>
