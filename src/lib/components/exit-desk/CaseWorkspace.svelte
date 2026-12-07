<!-- One case for HR: a six-step stepper, one panel at a time, finished steps stay readable (FRD steps 3, 4, 8, 12) -->
<script lang="ts">
	import { Stepper } from '$lib/components/ui';
	import { gateOpen } from '$lib/data/self-exit/clearance';
	import { planSla } from '$lib/data/self-exit/sla';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CaseHeader from '$lib/components/exit-cases/CaseHeader.svelte';
	import CaseSummary from './CaseSummary.svelte';
	import Timeline from '$lib/components/self-exit/tracker/Timeline.svelte';
	import AcceptPanel from './AcceptPanel.svelte';
	import ApprovalsPanel from './ApprovalsPanel.svelte';
	import ClearanceWatch from './ClearanceWatch.svelte';
	import ClosePanel from './ClosePanel.svelte';
	import ExceptionCards from './ExceptionCards.svelte';
	import InterviewPanel from './InterviewPanel.svelte';
	import TopSheetPanel from './TopSheetPanel.svelte';

	let { c, today, back }: { c: ExitRequest; today: string; back: string } = $props();

	const STEPS = ['Accept', 'Interview', 'Clearances', 'Top Sheet', 'Approvals', 'Close'];
	const SUBTITLE = [
		'Set the last working day and notice decision.',
		'Schedule and record the exit interview.',
		'Watch the clearances and cross-check documents.',
		'Prepare and publish the settlement Top Sheet.',
		'Follow the approvals and fix returned files.',
		'Archive the file and close the case.'
	];

	const plan = $derived(planSla(c));
	const done = $derived([
		!!c.accepted || !!c.rejection,
		c.exitType === 'Death' || c.exitInterview.status === 'done',
		!!c.accepted && gateOpen(c),
		c.topSheets.length > 0,
		c.approvals.find((a) => a.id === 'payment')?.state === 'done',
		c.closed && !c.withdrawn
	]);
	const first = $derived(done.findIndex((d) => !d));
	const current = $derived(first === -1 ? STEPS.length : first);

	let picked = $state<number | null>(null);
	const viewed = $derived(Math.min(picked ?? current, STEPS.length - 1));
</script>

<div class="space-y-8">

	<div>
		<CaseHeader {c} eyebrow="Exit Desk" {back} />
		<CaseSummary {c} />
	</div>
	<ExceptionCards {c} />

	<Stepper steps={STEPS} {current} reached={STEPS.length - 1} title={STEPS[viewed]} subtitle={SUBTITLE[viewed]} onselect={(i) => (picked = i)} />

	{#if viewed === 0}<AcceptPanel {c} {today} />
	{:else if viewed === 1}<InterviewPanel {c} {today} />
	{:else if viewed === 2}<ClearanceWatch {c} {plan} {today} />
	{:else if viewed === 3}<TopSheetPanel {c} />
	{:else if viewed === 4}<ApprovalsPanel {c} {plan} />
	{:else}<ClosePanel {c} />{/if}

	<Timeline events={c.events} />
</div>
