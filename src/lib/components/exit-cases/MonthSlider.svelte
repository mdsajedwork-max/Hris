<!-- Month slider for the case boards: previous / next arrows around the month name.
	 `square`: the Desk Page Pattern v3 row-end control (56px, no radius, a divider on the left). -->
<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';
	import { monthLabel, shiftMonth } from '$lib/data/exit-cases/calendar';

	let { month = $bindable(), class: className = '', square = false }: { month: string; class?: string; square?: boolean } = $props();

	const btn = 'flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25';
	const frame = $derived(square ? 'h-14 border-l border-border-default px-2' : 'rounded-xl border border-border-default px-1');
</script>

<div class="flex items-center gap-1 bg-surface {frame} {className}">
	<button type="button" class={btn} aria-label="Previous month" onclick={() => (month = shiftMonth(month, -1))}><ChevronLeft class="h-4 w-4" /></button>
	<p class="min-w-[8.5rem] text-center text-sm font-bold text-text-primary" aria-live="polite">{monthLabel(month)}</p>
	<button type="button" class={btn} aria-label="Next month" onclick={() => (month = shiftMonth(month, 1))}><ChevronRight class="h-4 w-4" /></button>
</div>
