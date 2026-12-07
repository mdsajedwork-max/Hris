<!-- A Knowledge Library item as a cell (FR-9.11): cover, title, category and attachment, with the favorite star (ld-learn-explore) -->
<script lang="ts">
	import { Library, Star } from '@lucide/svelte';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { attachmentLabel } from '$lib/data/learning-development/library/rules';
	import { libraryStore } from '$lib/data/learning-development/library/store.svelte';
	import type { LibraryItem } from '$lib/data/learning-development/library/types';
	import { engagementStore } from '$lib/data/learning-development/engagement/store.svelte';

	let { item: i, onview }: { item: LibraryItem; onview: () => void } = $props();

	const fav = $derived(engagementStore.isFavorite(ldRole.personId, i.id));
	const hue = (id: string) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);
</script>

<div class="relative bg-surface">
	<button type="button" onclick={onview} class="flex h-full w-full flex-col text-left outline-none transition-colors hover:bg-inset focus-visible:bg-inset">
		<div class="relative aspect-video w-full shrink-0 overflow-hidden">
			{#if i.imageId}<MediaImg id={i.imageId} class="h-full w-full object-cover" />{:else}<div class="h-full w-full" style="background: linear-gradient(135deg, hsl({hue(i.categoryId)} 55% 48%), hsl({(hue(i.categoryId) + 40) % 360} 60% 62%))"><Library class="absolute left-3 top-3 h-6 w-6 text-white/30" /></div>{/if}
		</div>
		<div class="flex flex-1 flex-col p-5">
			<p class="truncate text-sm font-bold text-text-primary">{i.title}</p>
			<p class="truncate text-[11px] text-text-muted">{libraryStore.categoryName(i.categoryId)} · {attachmentLabel(i.attachment)}</p>
			<p class="mt-3 line-clamp-2 text-xs text-text-secondary">{i.shortDesc}</p>
		</div>
	</button>
	<button
		type="button"
		aria-pressed={fav}
		aria-label="{fav ? 'Remove from' : 'Add to'} favorites: {i.title}"
		onclick={() => engagementStore.toggleFavorite(ldRole.personId, i.id)}
		class="absolute right-2 top-2 rounded-full bg-black/40 p-1.5 text-white hover:bg-black/60"
	>
		<Star class="h-4 w-4 {fav ? 'fill-amber-400 text-amber-400' : ''}" />
	</button>
</div>
