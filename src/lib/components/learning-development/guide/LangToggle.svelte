<!-- EN | বাং for the demo guide (ld-demo-guide-bangla-motion): a pill slides to the chosen language with a small overshoot.
	 Used in the guide bubble and the dev simulator. -->
<script lang="ts">
	import { guide } from '$lib/data/learning-development/guide/guide.svelte';
	import type { Lang } from '$lib/data/learning-development/guide/i18n';

	const OPTIONS: [Lang, string][] = [
		['en', 'EN'],
		['bn', 'বাং']
	];
</script>

<div class="relative inline-grid grid-cols-2 rounded-full bg-neutral-100 p-0.5 text-[11px] font-semibold" role="radiogroup" aria-label="Guide language">
	<span class="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none" style="transform: translateX({guide.lang === 'bn' ? '100%' : '0'})"></span>
	{#each OPTIONS as [l, label] (l)}
		<button type="button" role="radio" aria-checked={guide.lang === l} class="relative z-10 min-w-10 rounded-full px-2 py-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 {guide.lang === l ? 'text-primary' : 'text-neutral-500 hover:text-neutral-800'}" onclick={() => guide.setLang(l)}>{label}</button>
	{/each}
</div>
