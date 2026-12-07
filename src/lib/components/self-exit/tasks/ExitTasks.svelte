<!-- Exit tasks stage: exit interview, handover and clearances run in parallel; settlement waits for all (FR-CLR-11).
	 summary (Progress tab, right-hand column): only the three status cards, stacked; the working sections sit beside them.
	 Otherwise (Overview, view only): the cards, the handover status and the clearance board, nothing to edit. -->
<script lang="ts">
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { releasedCount } from '$lib/data/self-exit/clearance';
	import { formatDate } from '$lib/data/offboardingDates';
	import { EDGE_GRID } from '../shared/edge';
	import Section from '../shared/Section.svelte';
	import { openSection } from '../tracker/openSection';
	import ClearanceBoard from './ClearanceBoard.svelte';
	import ExitInterviewCard from './ExitInterviewCard.svelte';
	import HandoverForm from './HandoverForm.svelte';
	import TrackCell from './TrackCell.svelte';

	let { summary = false }: { summary?: boolean } = $props();
	const req = $derived(x.current!);
	const win = $derived(x.window!);
	const count = $derived(releasedCount(req));
	const handoverText = $derived(
		win.state === 'done' ? 'Submitted' : win.state === 'overdue' ? 'Overdue' : win.state === 'open' ? 'Due now' : 'Opens later'
	);
	/** On Progress the cards jump to the working sections on the same tab */
	const open = (id: string) => (summary ? () => openSection(id, 'progress') : undefined);
</script>

<div class="space-y-8">
	<Section title="Exit tasks" sub={summary ? 'All three must be done before settlement.' : 'Three things happen at once. Your settlement starts when all of them are done.'}>
		<div class={summary ? 'grid gap-px border border-border-default bg-border-default' : `${EDGE_GRID} sm:grid-cols-3`}>
			<ExitInterviewCard onopen={open('exit-interview')} />
			<TrackCell
				title="Handover and clearance form"
				mark={win.state === 'done' ? 'confirmed' : win.state === 'overdue' ? 'rejected' : 'estimate'}
				status={handoverText}
				href="#handover"
				onopen={open('handover')}
				linkLabel={win.state === 'done' ? undefined : 'Open handover'}
			>
				<p>{win.state === 'done' ? 'Signed and with HR' : `Due ${formatDate(win.dueOn)}`}</p>
			</TrackCell>
			<TrackCell title="Department clearances" mark={count.done === count.total ? 'confirmed' : 'estimate'} status="{count.done} of {count.total} released" href="#clearance-board" onopen={open('clearance-board')} linkLabel="See departments" />
		</div>

		{#if x.blockers.length && !req.gateException}
			<p class="mt-3 border-l-2 border-border-default py-0.5 pl-3 text-xs text-text-secondary">
				Settlement starts after: <span class="font-semibold text-text-primary">{x.blockers.join(', ')}</span>.
			</p>
		{:else if req.gateException}
			<p class="mt-3 border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">Head of HR allowed settlement to start early: {req.gateException.reason}</p>
		{/if}
	</Section>

	{#if !summary}
		<HandoverForm readonly />
		<div inert><ClearanceBoard /></div>
	{/if}
</div>
