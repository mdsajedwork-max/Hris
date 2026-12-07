<!-- "1-25 of 340" with previous/next; renders nothing when everything fits on one page -->
<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';

	let { total, size, page = $bindable(1) }: { total: number; size: number; page: number } = $props();
	const last = $derived(Math.max(Math.ceil(total / size), 1));
	const B = 'flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary outline-none hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25 disabled:opacity-40 disabled:hover:bg-transparent';
</script>

{#if total > size}
	<nav class="mt-3 flex items-center justify-end gap-2 text-xs text-text-muted" aria-label="Pages">
		<span class="tabular-nums">{(page - 1) * size + 1}-{Math.min(page * size, total)} of {total}</span>
		<button type="button" class={B} aria-label="Previous page" disabled={page <= 1} onclick={() => page--}><ChevronLeft class="h-4 w-4" /></button>
		<button type="button" class={B} aria-label="Next page" disabled={page >= last} onclick={() => page++}><ChevronRight class="h-4 w-4" /></button>
	</nav>
{/if}
