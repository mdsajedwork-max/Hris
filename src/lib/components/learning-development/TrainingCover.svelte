<!-- A training's 16:9 cover: its banner, else a cover tinted by category so grids still read as a catalogue.
	 `children` renders overlays (such as a Mandatory tag) on top of the cover. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BookOpen } from '@lucide/svelte';
	import type { Training } from '$lib/data/learning-development/training/types';
	import { coverOf } from '$lib/data/learning-development/training/covers';

	let { t, children }: { t: Training; children?: Snippet } = $props();

	const hue = $derived([...t.categoryId].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7));
	const banner = $derived(coverOf(t));
</script>

<div class="relative aspect-video shrink-0 overflow-hidden">
	{#if banner}
		<img src={banner} alt="" loading="lazy" class="h-full w-full object-cover" />
	{:else}
		<div class="h-full w-full" style="background: linear-gradient(135deg, hsl({hue} 60% 50%), hsl({(hue + 40) % 360} 65% 62%))">
			<BookOpen class="absolute right-3 top-3 h-6 w-6 text-white/30" />
		</div>
	{/if}
	{@render children?.()}
</div>
