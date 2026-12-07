<script lang="ts">
	import { Lock } from '@lucide/svelte';
	import { Badge } from '$lib/components/ui';
	import { STAGE_ORDER, type StageId } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import CycleSettings from './CycleSettings.svelte';
	import TemplateManager from './TemplateManager.svelte';
	import TopicAssignment from './TopicAssignment.svelte';
	import TopicRequestQueue from './TopicRequestQueue.svelte';
	import CorpScores from './CorpScores.svelte';
	import ResultsPreview from './ResultsPreview.svelte';
	import PendingBySupervisor from './PendingBySupervisor.svelte';
	import KpiRow from './KpiRow.svelte';
	import StepBar from './StepBar.svelte';
	import StageTracker from '../StageTracker.svelte';
	import SubTabs from './SubTabs.svelte';

	interface Props {
		/** Selected step from the URL; defaults to the current stage */
		step: StageId | null;
		/** Selected sub-tab from the URL; each step has a default */
		tab: string | null;
		onSelect: (step: StageId, tab?: string) => void;
		onToast: (message: string) => void;
	}

	let { step, tab, onSelect, onToast }: Props = $props();

	const selected = $derived<StageId>(step && STAGE_ORDER.includes(step) ? step : store.cycle.stage);
	const selectedStage = $derived(store.cycle.stages.find((s) => s.id === selected)!);
	const state = $derived(store.stageState(selected));
	const editable = $derived(state === 0);

	// Steps with more than one job use sub-tabs; the first is the default
	const subTabs = $derived<{ id: string; label: string; count?: number }[]>(
		selected === 'setup'
			? [
					{ id: 'assign', label: 'Assign topics', count: state === 0 ? store.launchBlockers.length : 0 },
					{ id: 'templates', label: 'Templates' },
					{ id: 'details', label: 'Cycle details' }
				]
			: selected === 'calculation'
				? [
						{ id: 'corp', label: 'Corp scores' },
						{ id: 'preview', label: 'Preview' }
					]
				: []
	);
	const activeTab = $derived(subTabs.find((t) => t.id === tab)?.id ?? subTabs[0]?.id ?? '');

	const summary = $derived.by(() => {
		const list = Object.values(store.appraisals);
		const p = store.adminProgress;
		switch (selected) {
			case 'setup':
				return `${store.templates.length} templates · ${list.filter((a) => a.topics.length > 0).length}/${p.total} employees have topics`;
			case 'topic-review':
				return `${p.topicsConfirmed}/${p.total} topics confirmed`;
			case 'self-rating':
				return `${p.selfSubmitted}/${p.total} self-ratings submitted`;
			case 'supervisor-rating':
				return `${p.supervisorSubmitted}/${p.total} supervisor ratings submitted`;
			case 'calculation':
				return `${list.filter((a) => a.corpPercent != null).length}/${p.total} Corp scores entered`;
			case 'result-published':
				return `${list.filter((a) => a.resultStatus === 'accepted').length}/${p.total} results accepted`;
			case 'dispute-window':
				return `${list.filter((a) => a.dispute).length} concern(s) raised`;
			default:
				return 'Cycle closed';
		}
	});

	const concerns = $derived(
		Object.values(store.appraisals)
			.filter((a) => a.dispute)
			.map((a) => ({ empId: a.employeeId, dispute: a.dispute! }))
	);
</script>

<div class="space-y-3">
	<!-- Full-width action bar for the current stage; the stepper and step content sit under it -->
	{#if store.cycle.stage !== 'closed'}
		<StepBar {onToast} onAdvanced={(s) => onSelect(s)} />
	{/if}

<div class="space-y-5">
	<StageTracker {selected} {onSelect} />

	<!-- Step panel: only the selected stage's work -->
	<div class="space-y-3 min-w-0">
		{#if state !== 0}
			<div class="flex flex-wrap items-center justify-between gap-2 px-1">
				<h2 class="text-base font-bold text-text-primary">{selectedStage.name}</h2>
				{#if state === -1}
					<Badge status="Present" dot label="Completed · read-only" />
				{:else}
					<Badge status="neutral" dot label="Upcoming" />
				{/if}
			</div>
		{/if}

		{#if state === -1}
			<p class="px-1 text-xs text-text-muted">{summary}</p>
		{/if}

		{#if state === 1}
			<div>
				<div class="flex flex-col items-center text-center py-6 gap-2">
					<Lock class="w-5 h-5 text-text-muted" />
					<p class="text-sm font-semibold text-text-primary">Opens on {selectedStage.start}</p>
					<p class="text-xs text-text-muted max-w-sm">Finish {store.currentStage.name} first. This step becomes available when the cycle reaches {selectedStage.name}.</p>
				</div>
			</div>
		{:else}
			{#if subTabs.length > 0}
				<SubTabs tabs={subTabs} active={activeTab} label="{selectedStage.name} views" onSelect={(id) => onSelect(selected, id)} />
			{/if}

			{#if selected === 'setup'}
				<div>
					{#if activeTab === 'assign'}
						<TopicAssignment {editable} {onToast} />
					{:else if activeTab === 'templates'}
						<TemplateManager {editable} {onToast} />
					{:else}
						<CycleSettings />
					{/if}
				</div>
			{:else if selected === 'topic-review'}
				<div>
					<TopicRequestQueue {onToast} readonly={!editable} />
				</div>
			{:else if selected === 'self-rating' || selected === 'supervisor-rating'}
				<KpiRow />
				{#if editable}
					<PendingBySupervisor {onToast} />
				{/if}
			{:else if selected === 'calculation'}
				<div>
					{#if activeTab === 'corp'}
						<CorpScores />
					{:else}
						<ResultsPreview />
					{/if}
				</div>
			{:else if selected === 'result-published'}
				<div>
					<ResultsPreview />
				</div>
			{:else if selected === 'dispute-window'}
				<div>
					{#if concerns.length === 0}
						<p class="py-6 text-center text-sm text-text-muted">No concerns raised. Supervisors respond from Team Appraisals.</p>
					{:else}
						<ul class="divide-y divide-border-subtle border border-border-default rounded-xl">
							{#each concerns as c (c.empId)}
								{@const emp = store.employee(c.empId)}
								<li class="flex items-center justify-between gap-3 px-4 py-3">
									<div class="min-w-0">
										<p class="text-sm font-semibold text-text-primary">{emp?.name}</p>
										<p class="text-xs text-text-muted truncate">Supervisor: {store.employee(emp?.supervisorId)?.name} · {c.dispute.reason}</p>
									</div>
									<Badge status={c.dispute.status === 'open' ? 'Absent' : 'Present'} dot label={c.dispute.status === 'open' ? 'Awaiting supervisor' : 'Resolved'} class="shrink-0" />
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			{:else}
				<div>
					<ResultsPreview />
				</div>
			{/if}
		{/if}
	</div>
</div>
</div>
