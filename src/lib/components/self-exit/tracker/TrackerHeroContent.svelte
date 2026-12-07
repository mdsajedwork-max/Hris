<!-- Headline, reference line and hint inside the tracker hero. Actions live at the end of the tab row (Desk Page Pattern v3). -->
<script lang="ts">
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { summarize } from '$lib/data/self-exit/summary';

	let { inverted = false }: { inverted?: boolean } = $props();

	const s = $derived(x.current ? summarize(x.current, x.today) : null);
</script>

{#if x.current && s}
	<h1 id="tracker-heading" tabindex="-1" class="text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-tight outline-none">{s.headline}</h1>
	<p class="mt-3 max-w-xl text-base {inverted ? 'font-medium text-white/90' : 'text-text-secondary'}">{s.sub}</p>
	{#if s.hint}<p class="mt-3 text-sm {inverted ? 'text-white/80' : 'text-text-muted'}">{s.hint}</p>{/if}
{/if}
