<!-- Training Needs Analysis (ld-tna-one-page; LMS_TNA_Workflow_Plan §3): one page for the whole TNA. Master data (levels, clusters,
	 the course lister) and, per cycle, four stages in the doc's order: Setup, Collect, Plan, Deliver. The address is ?view= (and
	 ?cycle=); section and stage come from the view. Stages the cycle has not reached stay visible, locked, saying why. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ChevronRight } from '@lucide/svelte';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import TnaNav from '$lib/components/learning-development/tna/TnaNav.svelte';
	import LockedStage from '$lib/components/learning-development/tna/LockedStage.svelte';
	import LevelsTab from '$lib/components/learning-development/needs/LevelsTab.svelte';
	import ClustersTab from '$lib/components/learning-development/needs/ClustersTab.svelte';
	import CourseListerTab from '$lib/components/learning-development/CourseListerTab.svelte';
	import DemandTab from '$lib/components/learning-development/needs/DemandTab.svelte';
	import CycleEditor from '$lib/components/learning-development/cycles/CycleEditor.svelte';
	import HrReview from '$lib/components/learning-development/approvals/HrReview.svelte';
	import MdpsTab from '$lib/components/learning-development/admin/MdpsTab.svelte';
	import DashboardTab from '$lib/components/learning-development/admin/DashboardTab.svelte';
	import DemandReport from '$lib/components/learning-development/admin/DemandReport.svelte';
	import CalendarTab from '$lib/components/learning-development/calendar/CalendarTab.svelte';
	import PlanTab from '$lib/components/learning-development/batches/PlanTab.svelte';
	import DeliveryReport from '$lib/components/learning-development/delivery/DeliveryReport.svelte';
	import MasterImport from '$lib/components/learning-development/needs/MasterImport.svelte';
	import { Button } from '$lib/components/ui';
	import { pill } from '$lib/components/learning-development/learn/pill';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { hrQueue } from '$lib/data/learning-development/tna/approvals';
	import { courseSummary } from '$lib/data/learning-development/tna/batches';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { accessStore } from '$lib/data/learning-development/tna/access.svelte';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { isOpen } from '$lib/data/learning-development/tna/cycle';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { resolve, stageOpen } from '$lib/data/learning-development/tna/workspace';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';

	const BASE = '/learning-development/tna';
	onMount(() => (groupStore.ensure(), cycleStore.ensure(), cycleStore.refreshDelivery()));

	const today = todayIso();
	const place = $derived(resolve(page.url.searchParams, cycleStore.cycles));
	const cycle = $derived(place.cycle);
	const locked = $derived(!!cycle && !!place.stage && place.stage !== 'setup' && !stageOpen(place.stage, cycle.status));
	const showReport = $derived(cycle?.status === 'closed' && page.url.searchParams.get('show') === 'report');

	const inCycle = $derived(cycle ? cycleStore.visibleMdps.filter((m) => m.cycleId === cycle.id) : []);
	const queueCount = $derived(cycle && cycle.status !== 'draft' ? hrQueue(inCycle, EMPLOYEES, today, cycleStore.closedIds).length : 0);
	const demandTypes = $derived(cycle && cycle.status !== 'draft' ? (cycleStore.demandFor(cycle.id)?.tree ?? []).reduce((n, c) => n + c.subs.reduce((m, s) => m + s.types.length, 0), 0) : undefined);
	const counts = $derived({ level: groupStore.levels.length, cluster: groupStore.clusters.length, lister: trainingStore.trainings.length, review: cycle?.status === 'draft' ? undefined : queueCount, demand: demandTypes });
	const list = $derived([...cycleStore.cycles].sort((a, b) => b.period.localeCompare(a.period)));
	const submitted = (id: string) => cycleStore.visibleMdps.filter((m) => m.cycleId === id && m.status !== 'draft').length;
	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
	const STATUS = { draft: 'Draft', published: 'Published', closed: 'Closed' } as const;

	/** Bumped on reset so open level and cluster editors start over */
	let version = $state(0);
	function resetGroups() {
		if (!confirm('Replace all levels and clusters with the sample groups from the master sheet?')) return;
		groupStore.resetAll();
		version++;
	}
	// Import Master Sheet (ld-tna-master-import); ?import=sample opens it with the guide's sample sheet
	let importOpen = $state(false);
	const sampleAsked = $derived(page.url.searchParams.get('import') === 'sample');
	const importing = $derived(importOpen || sampleAsked);
	function closeImport() {
		importOpen = false;
		if (sampleAsked) goto(`${BASE}?view=${place.view}`, { replaceState: true });
	}

	function create() {
		goto(`${BASE}?cycle=${cycleStore.createCycle(today)}&view=setup`);
	}
</script>

<svelte:head>
	<title>Training Needs Analysis — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero title="Training Needs Analysis" eyebrow="Learning &amp; Development · Manage{accessStore.scope ? ` · Scope: ${accessStore.scope.join(', ')}` : ''}" sub="Run each year\'s training needs: collect MDPs, plan trainings and courses, and follow delivery." />

	<div class="-mt-12 overflow-clip rounded-b-xl bg-surface">

		<section class="min-w-0 p-6 pt-6" aria-label="Training Needs Analysis">
			{#if cycleStore.ready && groupStore.ready}
				<TnaNav base={BASE} section={place.section} view={place.view} stage={place.stage} {cycle} cycles={cycleStore.cycles} {counts} oncreate={create} />

				<div class="mt-5" data-guide="tna-content">
					{#if place.section === 'master'}
						{#if place.view === 'level' || place.view === 'cluster'}<div class="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2"><p class="min-w-60 flex-1 text-sm text-text-secondary">{#if place.view === 'level'}A level belongs to a designation, as in the master sheet. Each employee takes the level of their designation.{:else if place.view === 'cluster'}Clusters decide which Functional courses a person sees. Each person gets the first cluster in this order whose rule matches.{/if}</p><div class="flex shrink-0 items-center gap-3">
							{#if !importing}<Button size="sm" variant="outline" onclick={() => (importOpen = true)}>Import Master Sheet</Button>{/if}
							<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={resetGroups}>Reset to sample groups</button></div>
						</div>{/if}
						{#if importing}<div class="mb-5">{#key sampleAsked}<MasterImport sample={sampleAsked} onclose={closeImport} />{/key}</div>{/if}
						{#key `${place.view}-${version}`}
							{#if place.view === 'level'}<LevelsTab />{:else if place.view === 'cluster'}<ClustersTab />{:else}<CourseListerTab onimport={importing ? undefined : () => (importOpen = true)} />{/if}
						{/key}
					{:else if !cycle}
						{#if place.missing}<p class="mb-4 rounded-lg bg-status-late-bg px-3 py-2 text-xs font-medium text-status-late-text" role="status">That cycle no longer exists.</p>{/if}
						{#if list.length}
							<p class="mb-3 text-sm text-text-secondary">One cycle is published at a time. Employees fill their MDP while it is open.</p>
							<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default">
								{#each list as c (c.id)}
									<li>
										<a href="{BASE}?cycle={c.id}" class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 outline-none transition-colors hover:bg-inset/40 focus-visible:bg-inset/40">
											<span class="min-w-0 flex-1 basis-48">
												<span class="flex items-center gap-2 text-sm font-semibold text-text-primary">
													{c.period}
													<span class="rounded-md px-1.5 py-0.5 text-[11px] font-semibold {c.status === 'published' ? 'bg-primary-soft text-primary' : 'bg-inset text-text-muted'}">{STATUS[c.status]}</span>
												</span>
												<span class="block truncate text-xs text-text-muted">Opens {formatDate(c.opens)} · closes {formatDate(c.closes)}</span>
											</span>
											{#if c.status !== 'draft'}
												<span class="shrink-0 text-xs text-text-muted">{plural(c.offerings.length, 'offering')}</span>
												<span class="shrink-0 rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">{submitted(c.id)} submitted</span>
											{/if}
											<ChevronRight class="h-4 w-4 shrink-0 text-text-muted" />
										</a>
									</li>
								{/each}
							</ul>
						{:else}
							<div class="rounded-xl border border-dashed border-border-default px-6 py-14 text-center">
								<p class="text-sm font-semibold text-text-primary">No cycle yet</p>
								<p class="mt-1 text-xs text-text-muted">Create the first TNA cycle with New cycle: set its dates and rules, then publish it.</p>
							</div>
						{/if}
					{:else if locked && place.stage && place.stage !== 'setup'}
						<LockedStage stage={place.stage} setupHref="{BASE}?cycle={cycle.id}&view=setup" />
					{:else}
						{#key cycle.id}
							{#if place.view === 'review'}<HrReview {cycle} />
							{:else if place.view === 'mdps'}<MdpsTab {cycle} />
							{:else if place.view === 'dashboard'}<DashboardTab {cycle} />
							{:else if place.view === 'demand'}
								{#if cycle.status === 'closed'}
									<div class="mb-4 flex gap-2" role="tablist" aria-label="Demand">
										<a href="{BASE}?cycle={cycle.id}&view=demand" role="tab" aria-selected={!showReport} class={pill(!showReport)}>Folders</a>
										<a href="{BASE}?cycle={cycle.id}&view=demand&show=report" role="tab" aria-selected={showReport} class={pill(showReport)}>Report</a>
									</div>
								{/if}
								{#if showReport}<DemandReport {cycle} />{:else}<DemandTab {cycle} />{/if}
							{:else if place.view === 'calendar'}<CalendarTab {cycle} base={BASE} />
							{:else if place.view === 'plan'}{#key page.url.searchParams.get('course')}<PlanTab {cycle} />{/key}
							{:else if place.view === 'delivery'}<DeliveryReport {cycle} />
							{:else}<CycleEditor {cycle} onback={() => goto(`${BASE}?view=cycles`)} ondeleted={() => goto(`${BASE}?view=cycles`, { replaceState: true })} />
							{/if}
						{/key}
					{/if}
				</div>
			{/if}
		</section>
	</div>
</div>
