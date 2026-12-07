<script lang="ts">
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ArrowLeft } from '@lucide/svelte';
	import { Badge, Button } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { teamStatus } from '$lib/appraisal/status';
	import TeamList from '$lib/components/appraisal/team/TeamList.svelte';
	import SupervisorRatingView from '$lib/components/appraisal/team/SupervisorRatingView.svelte';
	import DisputeResolution from '$lib/components/appraisal/team/DisputeResolution.svelte';
	import { Alert02Icon, CheckmarkCircle02Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
	import AppraisalShell from '$lib/components/appraisal/AppraisalShell.svelte';
	import StageTracker from '$lib/components/appraisal/StageTracker.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';

	// ?emp=<id> opens a direct report; anything else shows the list
	const empId = $derived(page.url.searchParams.get('emp'));
	const selected = $derived(empId && store.isMyReport(empId) ? store.employee(empId) : undefined);
	const appraisal = $derived(selected ? store.appraisals[selected.id] : undefined);
	const status = $derived(appraisal ? teamStatus(appraisal, store.cycle.stage) : undefined);

	const toRate = $derived(store.teamWaiting.filter((r) => r.status.action === 'rate').length);
	const concerns = $derived(store.directReports.filter((e) => store.appraisals[e.id].dispute?.status === 'open').length);
	const stats = $derived([
		{ label: 'Direct reports', value: store.directReports.length },
		{ label: 'Waiting for my rating', value: toRate, tone: toRate ? ('late' as const) : ('plain' as const) },
		{ label: 'Open concerns', value: concerns, tone: concerns ? ('absent' as const) : ('plain' as const) },
		{ label: 'Rated', value: store.directReports.filter((e) => store.appraisals[e.id].supervisor.submitted).length }
	]);

	function open(id: string) {
		goto(`?emp=${id}`, { noScroll: false });
	}

	function back() {
		goto(page.url.pathname);
	}
</script>

<AppraisalShell
	title="Team Appraisals"
	fancyTitle
	sub="Rate your direct reports and resolve their concerns."
	{stats}
	panelTitle="Needs you"
	panelSub="Reports waiting on you."
	panelFooter="Talk to your HR partner if a rating or concern looks wrong."
>
	{#snippet panel()}
		{#each store.teamWaiting as r (r.employee.id)}
			<AttentionItem
				icon={r.status.action === 'resolve' ? Alert02Icon : PencilEdit02Icon}
				title={r.employee.name}
				text={r.status.label}
				meta="Due {store.currentStage.end}"
				actionLabel={r.status.action === 'resolve' ? 'Resolve concern' : 'Rate now'}
				href="?emp={r.employee.id}"
			/>
		{:else}
			<AttentionItem icon={CheckmarkCircle02Icon} title="Nothing needs you right now" text="Reports appear here when they are ready for your rating." />
		{/each}
	{/snippet}

	<StageTracker />

	{#if selected && appraisal && status}
		<div class="space-y-4">
			<Button variant="outline" size="sm" onclick={back}>
				{#snippet leadingIcon()}<ArrowLeft class="w-4 h-4" />{/snippet}
				Back to team
			</Button>

			{#if appraisal.dispute}
				<Section title="Concern from {selected.name}" sub="Respond per topic: update your rating with a reason, or keep it with an explanation">
					<DisputeResolution empId={selected.id} />
				</Section>
			{/if}

			<Section title={selected.name} sub="{selected.designation} · {selected.code}">
				{#snippet action()}
					<Badge status={status.tone} label={status.label} dot />
				{/snippet}
				<SupervisorRatingView empId={selected.id} />
			</Section>
		</div>
	{:else}
		<TeamList onOpen={open} />
	{/if}
</AppraisalShell>
