<!-- One team member's case for the supervisor: three small steps, one panel at a time (FRD steps 2, 5, 6a) -->
<script lang="ts">
	import { Stepper } from '$lib/components/ui';
	import { SUPERVISOR_CLEARANCES } from '$lib/data/exit-cases/selectors';
	import { isReleased } from '$lib/data/self-exit/clearance';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CaseHeader from '$lib/components/exit-cases/CaseHeader.svelte';
	import Timeline from '$lib/components/self-exit/tracker/Timeline.svelte';
	import ClearancePanel from './ClearancePanel.svelte';
	import ForwardPanel from './ForwardPanel.svelte';
	import HandoverPanel from './HandoverPanel.svelte';

	let { c, today, back }: { c: ExitRequest; today: string; back: string } = $props();

	const STEPS = ['Forward', 'Handover', 'Clearance'];
	const SUBTITLE = [
		'Review the resignation and send it on.',
		'Read the handover and sign that you have received it.',
		'Release your clearance for this employee.'
	];

	// Once the case is past the exit tasks (or finished) the supervisor's steps are over, whatever was recorded
	const past = $derived(c.closed || c.withdrawn || c.stage >= 4);
	const done = $derived([
		!!c.routing || c.stage > 1,
		past || c.exitType === 'Death' || !!c.handover.supervisorAck,
		past || (c.clearances.filter((t) => SUPERVISOR_CLEARANCES.includes(t.id)).every(isReleased) && c.clearances.length > 0)
	]);
	const first = $derived(done.findIndex((d) => !d));
	const current = $derived(first === -1 ? STEPS.length : first);
	// Handover and clearance open once HR accepts
	const reached = $derived(c.accepted ? 2 : 0);

	let picked = $state<number | null>(null);
	const viewed = $derived(Math.min(picked ?? current, STEPS.length - 1));
	const finished = $derived(c.closed || c.withdrawn);
</script>

<div class="space-y-8">

	<CaseHeader {c} eyebrow="Team Exits" {back} backLabel="All team cases" />


	<Stepper steps={STEPS} {current} {reached} title={STEPS[viewed]} subtitle={SUBTITLE[viewed]} onselect={(i) => (picked = i)} />

	{#if finished}
		<p class="text-sm text-text-muted">This case is {c.withdrawn ? 'withdrawn' : 'closed'}. Nothing more is needed from you.</p>
	{:else if viewed === 0}<ForwardPanel {c} {today} />
	{:else if viewed === 1}<HandoverPanel {c} />
	{:else}<ClearancePanel {c} />{/if}

	<Timeline events={c.events} />
</div>
