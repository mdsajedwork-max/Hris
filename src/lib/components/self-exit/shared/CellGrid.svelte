<!-- Merged-border grid: cells share one-pixel borders. Children are the cells (give each `bg-surface`). -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { cols = 'sm:grid-cols-2 xl:grid-cols-3', as = 'div', class: className = '', children }: { cols?: string; as?: 'div' | 'ul' | 'dl'; class?: string; children: Snippet } = $props();
	const base = $derived(`grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default ${cols} ${className}`);
</script>

{#if as === 'ul'}
	<ul class={base}>{@render children()}</ul>
{:else if as === 'dl'}
	<dl class={base}>{@render children()}</dl>
{:else}
	<div class={base}>{@render children()}</div>
{/if}
