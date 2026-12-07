<!-- Tiny status glyph instead of a pill: hollow = pending, half = in progress, check = done, ! = dues, x = rejected -->
<script lang="ts">
	import type { MarkStatus } from '$lib/data/self-exit/types';

	let { status, class: className = '' }: { status: MarkStatus; class?: string } = $props();
</script>

<svg viewBox="0 0 16 16" class="h-3.5 w-3.5 shrink-0 {className}" aria-hidden="true">
	{#if status === 'pending'}
		<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5" />
	{:else if status === 'estimate'}
		<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5" />
		<path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
	{:else if status === 'confirmed'}
		<circle cx="8" cy="8" r="6.5" fill="currentColor" />
		<path d="M5 8.2l2 2L11 6" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
	{:else if status === 'dues'}
		<circle cx="8" cy="8" r="6.5" fill="currentColor" />
		<path d="M8 4.8v3.8M8 11v.1" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round" />
	{:else}
		<circle cx="8" cy="8" r="6.5" fill="currentColor" />
		<path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" />
	{/if}
</svg>
