<!-- Admin Overview (offboarding-admin-overview-reports): a read-only dashboard over every exit case, in the desk v3 frame.
	 The tab is in the address (?tab=) so links and reloads keep it. -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { ChartPie, GitBranch, LayoutDashboard, MessageSquareText, Users } from '@lucide/svelte';
	import { mainTab } from '$lib/components/ui/tabs';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { heroFigures } from '$lib/data/exit-cases/analytics';
	import { money } from '$lib/data/self-exit/format';
	import OverviewTab from '$lib/components/admin-overview/OverviewTab.svelte';
	import PipelineTab from '$lib/components/admin-overview/PipelineTab.svelte';
	import ClearancesTab from '$lib/components/admin-overview/ClearancesTab.svelte';
	import InterviewTab from '$lib/components/admin-overview/InterviewTab.svelte';
	import AttritionTab from '$lib/components/admin-overview/AttritionTab.svelte';
	import '$lib/components/learning-development/overview/viz.css';

	onMount(() => registry.load());

	const TABS = [
		{ id: 'overview', label: 'Overview', icon: LayoutDashboard },
		{ id: 'pipeline', label: 'Pipeline', icon: GitBranch },
		{ id: 'clearances', label: 'Clearances', icon: ChartPie },
		{ id: 'interview', label: 'Exit interview', icon: MessageSquareText },
		{ id: 'attrition', label: 'Attrition', icon: Users }
	] as const;
	const tab = $derived(TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'overview');

	const cases = $derived(registry.cases);
	const today = $derived(registry.today);
	const hero = $derived(heroFigures(cases, today));
</script>

<svelte:head>
	<title>Admin Overview — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero
		title="Admin Overview"
		eyebrow="Off boarding"
		sub="How offboarding is going across every case: where cases wait, how fast departments clear, and why people leave."
		stats={[
			{ label: 'Active exits', value: hero.active },
			{ label: 'Overdue items', value: hero.overdue, tone: hero.overdue ? 'late' : 'plain' },
			{ label: 'Avg days to payment', value: hero.avgDaysToPay ?? 'No payments yet' },
			{ label: 'Still to pay', value: money(hero.toPay) }
		]}
	/>

	<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
		<section class="viz min-w-0 p-6 pt-6" aria-label="Admin overview">
			<nav class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" aria-label="Views">
				{#each TABS as t (t.id)}
					<a href="?tab={t.id}" aria-current={tab === t.id ? 'page' : undefined} class={mainTab(tab === t.id)}><t.icon class="mr-1 h-4 w-4" />{t.label}</a>
				{/each}
			</nav>

			<div class="mt-6">
				{#if tab === 'overview'}<OverviewTab {cases} {today} />
				{:else if tab === 'pipeline'}<PipelineTab {cases} {today} />
				{:else if tab === 'clearances'}<ClearancesTab {cases} />
				{:else if tab === 'interview'}<InterviewTab {cases} />
				{:else}<AttritionTab {cases} />{/if}
			</div>
		</section>
	</div>
</div>
