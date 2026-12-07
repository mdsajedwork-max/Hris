<!-- Everything under the tracker hero (Desk Page Pattern v3): one main tab row (Needs you, with the activity under it · Progress: only the step being read · Overview: every step so far) with
	 "Update request" at its end, an alert strip for an overdue handover, then the open tab -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ArrowRight, Inbox, LayoutList, ListChecks, Undo2 } from '@lucide/svelte';
	import { Stepper } from '$lib/components/ui';
	import { rowAction } from '$lib/components/ui/tabs';
	import NoticesButton from '$lib/components/exit-cases/NoticesButton.svelte';
	import MainTabs, { type MainTabDef } from '$lib/components/exit-cases/MainTabs.svelte';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { STAGES, stageIndex, stageText } from '$lib/data/self-exit/stages';
	import ExitTasks from '../tasks/ExitTasks.svelte';
	import ExitInterviewForm from '../tasks/ExitInterviewForm.svelte';
	import HandoverForm from '../tasks/HandoverForm.svelte';
	import ClearanceBoard from '../tasks/ClearanceBoard.svelte';
	import NoticeTimeline from '../form/NoticeTimeline.svelte';
	import { expectedPaymentDate } from '$lib/data/self-exit/sla';
	import { dateOnly } from '$lib/data/offboardingDates';
	import ApprovalChain from '../settlement/ApprovalChain.svelte';
	import ClosurePanel from '../settlement/ClosurePanel.svelte';
	import PaymentDetails from '../settlement/PaymentDetails.svelte';
	import SettlementStatement from '../settlement/SettlementStatement.svelte';
	import AttentionPanel, { needsItems } from './AttentionPanel.svelte';
	import CommentThread from './CommentThread.svelte';
	import NoticeList from './NoticeList.svelte';
	import StageDetail from './StageDetail.svelte';
	import Timeline from './Timeline.svelte';
	import WithdrawControl from './WithdrawControl.svelte';

	let { onupdate }: { onupdate: () => void } = $props();

	const req = $derived(x.current!);
	const labels = STAGES.map((s) => s.label);
	const complete = $derived(req.closed && !req.withdrawn);

	// The stage being read; follows the live stage unless the employee picks another one
	let picked = $state<number | null>(null);
	let withdrawing = $state(false);
	// The same "You are here" bar as step 2 of the form, on Overview only; uses the accepted last day once HR fixes it
	const lastDay = $derived(req.accepted?.lastDay ?? req.lastDay);
	const viewed = $derived(picked ?? req.stage);
	const viewedKey = $derived(STAGES[viewed].key);
	/** Progress on the Exit tasks step: its status cards sit in a column on the right */
	const live = $derived(viewed === req.stage);
	// The live step's own work, by step only: once the case moves on, that work counts as done and lives on Overview.
	// The exit interview belongs to Routing, the step a request is in right after submit; handover and clearances to Exit tasks.
	const todo = $derived.by(() => {
		const tasks = viewedKey === 'exitTasks' && !!req.accepted;
		return { interview: viewedKey === 'routing' && req.exitType !== 'Death', handover: tasks, clearances: tasks };
	});
	const side = $derived(!req.closed && viewedKey === 'exitTasks' && !!req.accepted);
	$effect(() => {
		req.stage;
		picked = null;
	});

	const returnedIdx = $derived(req.returned ? req.stage : undefined);

	function reply(stage: number) {
		picked = stage;
		x.markRead();
		// ponytail: on the apply page after a submit this navigates to the overview route, which remounts and drops `picked`
		goto('?tab=progress', { noScroll: true, keepFocus: true });
	}

	const needs = $derived(needsItems(onupdate, reply));
	const param = $derived(page.url.searchParams.get('tab'));
	// Activity lives under Needs you; old ?tab=activity links land there
	const tab = $derived(param === 'needs' || param === 'activity' ? 'needs' : param === 'progress' || param === 'overview' ? param : needs.length ? 'needs' : 'progress');
	const tabs = $derived<MainTabDef[]>([
		{ id: 'overview', label: 'Overview', icon: LayoutList, href: '?tab=overview' },
		{ id: 'needs', label: 'Needs you', icon: Inbox, n: needs.length, href: '?tab=needs' },
		{ id: 'progress', label: 'Progress', icon: ListChecks, href: '?tab=progress' }
	]);
	const reached = (key: (typeof STAGES)[number]['key']) => req.stage >= stageIndex(key);
</script>

<div class="overflow-hidden rounded-b-xl bg-surface">
	<section class="min-w-0 p-6 pt-6" aria-label="Request progress">
		<div class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" role="tablist">
			<MainTabs {tabs} active={tab} />
			<span class="ml-auto flex items-stretch">
				<NoticesButton notices={x.window?.state === 'overdue' ? [{ text: 'Your handover is overdue. Sign and submit your clearance form now.', href: '?tab=overview#handover' }] : []} />
				{#if !req.closed}
					{#if req.withdrawal?.state === 'pending'}
						<span class="inline-flex h-14 items-center border-l border-border-default px-5 text-xs font-semibold text-text-muted">Withdrawal asked · HR decides</span>
					{:else}
						<button
							type="button"
							aria-expanded={withdrawing}
							class="inline-flex h-14 items-center gap-1.5 border-l border-border-default px-5 text-sm font-semibold outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25 {withdrawing ? 'bg-inset text-status-absent-text' : 'text-text-secondary hover:text-status-absent-text'}"
							onclick={() => (withdrawing = !withdrawing)}
						>
							<Undo2 class="h-4 w-4" />{req.accepted ? 'Ask HR to withdraw' : 'Withdraw request'}
						</button>
					{/if}
				{/if}
				{#if x.openFixes.length}
					<button type="button" class={rowAction()} onclick={onupdate}>Update request <ArrowRight class="h-4 w-4" /></button>
				{/if}
			</span>
		</div>

		<div class="mt-6 space-y-8">
			<WithdrawControl bind:open={withdrawing} />
			{#if tab === 'needs'}
				<AttentionPanel items={needs} />
				<Timeline events={req.events} />
				{#if !req.events.length}<p class="-mx-6 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">No activity yet.</p>{/if}
			{:else if tab === 'progress'}
				<!-- Exit tasks: the step on the left, its three status cards stacked on the right -->
				<div class={side ? 'grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]' : ''}>
					<div class="min-w-0 space-y-8">
						<Stepper
							steps={labels}
							current={complete ? labels.length : req.stage}
							reached={req.stage}
							returned={returnedIdx}
							title={complete ? 'All steps complete' : STAGES[req.stage].label}
							subtitle={complete ? undefined : stageText(STAGES[req.stage], req.route)}
							onselect={(i) => (picked = i)}
						/>
						<StageDetail index={viewed} heading={viewed !== req.stage || complete} />
						<NoticeList />

						<!-- Only the step being read: what is happening in it now and what it needs from you -->
						{#if req.closed}<ClosurePanel />
						{:else if viewedKey === 'settlement' && reached('settlement')}<SettlementStatement />
						{:else if viewedKey === 'approval' && reached('approval')}<ApprovalChain {req} plan={x.plan} />
						{:else if viewedKey === 'payment' && reached('payment')}<PaymentDetails />
						{/if}

						<!-- The work of the live step happens here (Overview is view only) -->
						{#if live && !req.closed && !req.withdrawn}
							<!-- Only work still waiting on the employee; anything done is on Overview -->
							{#if todo.interview}<ExitInterviewForm />{/if}
							{#if todo.handover}<HandoverForm />{/if}
							{#if todo.clearances}<ClearanceBoard />{/if}
						{/if}

						<CommentThread index={viewed} />
					</div>
					{#if side}<ExitTasks summary />{/if}
				</div>
			{:else}
				<!-- Every step so far, in order -->
				{#if !req.closed && !req.withdrawn && lastDay}
					<NoticeTimeline submission={dateOnly(req.submittedAt)!} {lastDay} payment={req.payment?.paidOn ?? expectedPaymentDate(lastDay)} today={x.today} />
				{/if}
				<ClosurePanel />
				<!-- View only: everything is worked on in Progress -->
				<p class="-mt-4 text-xs text-text-muted">View only. Answer, hand over and respond in the <a href="?tab=progress" class="font-semibold text-primary hover:underline">Progress</a> tab.</p>
				<div inert class="space-y-8">
					{#if !req.withdrawn}<ExitInterviewForm readonly />{/if}
					{#if req.accepted}<ExitTasks />{/if}
					{#if req.accepted}<SettlementStatement />{/if}
					{#if reached('approval')}<ApprovalChain {req} plan={x.plan} />{/if}
					{#if reached('payment')}<PaymentDetails />{/if}
				</div>
			{/if}
		</div>
	</section>
</div>
