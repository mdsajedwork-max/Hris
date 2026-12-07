<!-- Titled block used by every tracker section: bold title, muted subtitle, optional right-hand action -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, sub, action, children, class: className = '' }: { title: string; sub?: string; action?: Snippet; children: Snippet; class?: string } = $props();
</script>

<section class={className}>
	<div class="flex items-start justify-between gap-4">
		<div>
			<h3 class="text-sm font-bold text-text-primary">{title}</h3>
			{#if sub}<p class="mt-0.5 text-xs text-text-muted">{sub}</p>{/if}
		</div>
		{#if action}{@render action()}{/if}
	</div>
	<div class="mt-3">{@render children()}</div>
</section>
