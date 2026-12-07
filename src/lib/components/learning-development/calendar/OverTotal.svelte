<!-- The standing flag while planned spend is over the cycle's total budget (ld-tna-period-budget), on Calendar and Plan -->
<script lang="ts">
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { overTotal } from '$lib/data/learning-development/tna/budget';
	import type { Cycle } from '$lib/data/learning-development/tna/types';

	let { cycle }: { cycle: Cycle } = $props();
	const over = $derived(overTotal(cycle, cycleStore.batches, cycleStore.mdps));
</script>

{#if over}
	<p class="bg-status-absent-bg px-4 py-2 text-sm font-medium text-status-absent-text" role="alert">Planned spend is {over.toLocaleString()} over the total budget. Raise the total.</p>
{/if}
