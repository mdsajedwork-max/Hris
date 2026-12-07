<script lang="ts">
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import type { BadgeStatus } from '$lib/components/ui/Badge.svelte';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { CheckmarkCircle02Icon, Clock01Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
	import type { SectionId } from '$lib/stores/appraisal.svelte';
	import AppraisalShell from '$lib/components/appraisal/AppraisalShell.svelte';
	import StageTracker from '$lib/components/appraisal/StageTracker.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import TopicReviewPanel from '$lib/components/appraisal/TopicReviewPanel.svelte';
	import SelfRatingForm from '$lib/components/appraisal/SelfRatingForm.svelte';
	import ResultCard from '$lib/components/appraisal/ResultCard.svelte';
	import HistoryList from '$lib/components/appraisal/HistoryList.svelte';
	import CycleSummary from '$lib/components/appraisal/CycleSummary.svelte';

	type TabId = SectionId | 'history';

	const a = $derived(store.myAppraisal);
	const stage = $derived(store.cycle.stage);

	// The tab that holds the current action opens by default and follows the cycle stage
	const activeSection = $derived.by<SectionId | null>(() => {
		if (stage === 'topic-review') return 'topics';
		if (stage === 'self-rating') return 'self';
		if (store.isAtOrAfter('supervisor-rating')) return 'result';
		return null;
	});

	let picked = $state<TabId | null>(null);
	$effect(() => {
		activeSection; // reset the manual pick whenever the stage moves
		picked = null;
	});

	function go(section: SectionId) {
		picked = section;
	}

	type Status = { label: string; tone: BadgeStatus };

	const topicsStatus = $derived.by<Status>(() => {
		const s = a.topicReview.status;
		if (s === 'confirmed') return { label: 'Confirmed', tone: 'Present' };
		if (s === 'submitted') return { label: 'Awaiting HR', tone: 'Late' };
		return { label: 'Action needed', tone: 'Late' };
	});

	const selfStatus = $derived.by<Status>(() => {
		if (a.self.submitted) return { label: 'Submitted', tone: 'Present' };
		if (store.isAtOrAfter('supervisor-rating')) return { label: 'Not submitted', tone: 'Absent' };
		const rated = a.topics.filter((t) => a.self.ratings[t.id] != null).length;
		return { label: `${rated} of ${a.topics.length} rated`, tone: 'Late' };
	});

	const resultStatus = $derived.by<Status>(() => {
		if (!store.isAtOrAfter('result-published')) return { label: 'Pending', tone: 'neutral' };
		if (a.resultStatus === 'accepted') return { label: 'Accepted', tone: 'Present' };
		if (a.resultStatus === 'disputed') return { label: 'Concern raised', tone: 'Late' };
		return { label: stage === 'closed' ? 'Final' : 'Published', tone: 'Leave' };
	});

	// Only stages that have started get a tab; History is always there
	const tabs = $derived.by(() => {
		const list: { id: TabId; label: string; status?: Status; title: string; subtitle: string }[] = [];
		if (store.isAtOrAfter('topic-review')) list.push({ id: 'topics', label: 'Topics', status: topicsStatus, title: 'Topic review', subtitle: "Confirm what you'll be rated on" });
		if (store.isAtOrAfter('self-rating')) list.push({ id: 'self', label: 'Self-rating', status: selfStatus, title: 'Self-rating', subtitle: 'Rate each topic as a percentage: pick a preset or enter a custom value' });
		if (store.isAtOrAfter('supervisor-rating')) list.push({ id: 'result', label: 'Result', status: resultStatus, title: 'Result', subtitle: 'Final score, grade and supervisor feedback' });
		list.push({ id: 'history', label: 'History', title: 'Appraisal history', subtitle: 'Previous closed cycles' });
		return list;
	});

	const current = $derived<TabId>(
		(picked && tabs.some((t) => t.id === picked) ? picked : activeSection && tabs.some((t) => t.id === activeSection) ? activeSection : tabs[0].id)
	);
	const currentTab = $derived(tabs.find((t) => t.id === current)!);

	const action = $derived(store.myAction);
	const ACTION_ICON = { action: PencilEdit02Icon, waiting: Clock01Icon, done: CheckmarkCircle02Icon };
	const rated = $derived(a.topics.filter((t) => a.self.ratings[t.id] != null).length);
	// Numbers only, like the other desk heroes; the label carries the context
	const stats = $derived([
		{ label: `Stage of ${store.cycle.stages.length} · ${store.currentStage.name}`, value: store.stageIndex + 1 },
		{ label: 'Topics to rate', value: a.topics.length },
		{ label: 'Topics rated', value: rated, tone: stage === 'self-rating' && !a.self.submitted && rated < a.topics.length ? ('late' as const) : ('plain' as const) },
		...(store.daysLeft != null && stage !== 'closed'
			? [{ label: 'Days left in stage', value: store.daysLeft, tone: action.tone === 'action' && store.daysLeft <= 3 ? ('absent' as const) : ('plain' as const) }]
			: [])
	]);

	const dot: Record<BadgeStatus, string> = {
		Present: 'bg-status-present',
		Late: 'bg-status-late',
		Absent: 'bg-status-absent',
		Leave: 'bg-status-leave',
		Movement: 'bg-status-movement',
		Holiday: 'bg-status-holiday',
		Weekend: 'bg-status-weekend',
		neutral: 'bg-text-muted'
	};
</script>

<AppraisalShell
	title="My Appraisal"
	fancyTitle
	sub="Review your topics, rate yourself and see your result."
	{stats}
	panelTitle="Needs you"
	panelFooter="Ask your supervisor or HR partner."
>
	{#snippet panel()}
		<AttentionItem
			icon={ACTION_ICON[action.tone]}
			title={action.title}
			text={action.detail}
			meta={action.due ? `Due ${action.due}` : undefined}
			actionLabel={action.target ? action.cta : undefined}
			onaction={action.target ? () => go(action.target!) : undefined}
		/>
		<CycleSummary />
	{/snippet}

	<StageTracker />

	<!-- One panel at a time: finished stages stay one click away instead of stacking up -->
	<div>
		<div role="tablist" aria-label="My appraisal sections" class="flex flex-wrap items-center gap-2">
			{#each tabs as t (t.id)}
				{@const on = current === t.id}
				<button
					type="button"
					role="tab"
					aria-selected={on}
					onclick={() => (picked = t.id)}
					class="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {on
						? 'bg-primary-soft text-primary'
						: 'text-text-secondary hover:bg-inset'}"
				>
					{t.label}
					{#if t.status}
						<span class="w-2 h-2 rounded-full {dot[t.status.tone]}" title={t.status.label}></span>
					{/if}
				</button>
			{/each}
		</div>

		<Section class="mt-3" title={currentTab.title} sub={currentTab.subtitle}>
			{#snippet action()}
				{#if currentTab.status}
					<span class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
						<span class="w-2 h-2 rounded-full {dot[currentTab.status.tone]}"></span>{currentTab.status.label}
					</span>
				{/if}
			{/snippet}
			{#if current === 'topics'}
				<TopicReviewPanel />
			{:else if current === 'self'}
				<SelfRatingForm />
			{:else if current === 'result'}
				<ResultCard />
			{:else}
				<HistoryList />
			{/if}
		</Section>
	</div>
</AppraisalShell>
