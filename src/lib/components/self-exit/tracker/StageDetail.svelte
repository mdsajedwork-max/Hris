<script lang="ts">
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { STAGES, stageText } from '$lib/data/self-exit/stages';
	import { formatDate } from '$lib/data/offboardingDates';
	import { EDGE_GRID } from '../shared/edge';

	/** `heading` is false when the stepper already shows this stage's title and description */
	let { index, heading = true }: { index: number; heading?: boolean } = $props();

	const stage = $derived(STAGES[index]);
	const COLS: Record<number, string> = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4', 5: 'sm:grid-cols-5' };
	const cells = $derived.by(() => {
		const out: [string, string][] = [];
		// Sales originals carry two signatures collected by Sales Admin (FRD step 2)
		const req = x.current;
		if (stage.key === 'routing' && req?.route === 'Sales' && req.routing) {
			const sig = req.routing.signatures;
			out.push(['Unit Director', sig?.unitDirector ? `${sig.unitDirector.by}, ${formatDate(sig.unitDirector.at)}` : 'Pending'], ['Sales Head', sig?.salesHead ? `${sig.salesHead.by}, ${formatDate(sig.salesHead.at)}` : 'Pending']);
		}
		return out;
	});
</script>

{#if heading || cells.length}
<div>
	{#if heading}
		<h3 class="text-base font-bold text-text-primary">{stage.label}</h3>
		<p class="mt-1 text-xs text-text-secondary">{x.current ? stageText(stage, x.current.route) : stage.text}</p>
	{/if}
	{#if cells.length}
	<dl class="{EDGE_GRID} {COLS[cells.length]} {heading ? 'mt-4' : ''}">
		{#each cells as [label, value] (label)}
			<div class="bg-surface px-6 py-4">
				<dt class="text-xs text-text-muted">{label}</dt>
				<dd class="mt-0.5 text-sm font-semibold text-text-primary">{value}</dd>
			</div>
		{/each}
	</dl>
	{/if}
</div>
{/if}
