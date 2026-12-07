<!-- A library item as a catalogue card, in the same card language as the training catalogue -->
<script lang="ts">
	import { FileText, Link as LinkIcon, Library, Users } from '@lucide/svelte';
	import { Badge } from '$lib/components/ui';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { attachmentLabel, isEveryone, reach } from '$lib/data/learning-development/library/rules';
	import { libraryStore as store } from '$lib/data/learning-development/library/store.svelte';
	import { LIBRARY_STATUS_LABEL, type LibraryItem } from '$lib/data/learning-development/library/types';

	let { item, href }: { item: LibraryItem; href: string } = $props();

	// No image: a cover tinted by library category, as training cards are
	const hue = $derived([...item.categoryId].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7));
	const kind = $derived(attachmentLabel(item.attachment));
</script>

<a
	{href}
	class="group flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25 dark:shadow-none"
>
	<div class="relative aspect-video shrink-0 overflow-hidden">
		{#if item.imageId}
			<MediaImg id={item.imageId} class="h-full w-full object-cover" />
		{:else}
			<div class="h-full w-full" style="background: linear-gradient(135deg, hsl({hue} 55% 48%), hsl({(hue + 40) % 360} 60% 62%))">
				<Library class="absolute right-3 top-3 h-6 w-6 text-white/30" />
			</div>
		{/if}
		<span class="absolute bottom-2 left-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white">
			{#if item.attachment?.kind === 'link'}<LinkIcon class="h-3 w-3" />{:else}<FileText class="h-3 w-3" />{/if}{kind}
		</span>
	</div>

	<div class="flex flex-1 flex-col p-4">
		<div class="flex items-start justify-between gap-2">
			<p class="truncate text-[11px] text-text-muted">{store.categoryName(item.categoryId)}</p>
			<Badge status={item.status === 'published' ? 'Present' : 'neutral'} label={LIBRARY_STATUS_LABEL[item.status]} class="shrink-0" />
		</div>
		<h3 class="mt-1 line-clamp-2 text-sm font-bold leading-snug text-text-primary">{item.title}</h3>
		<p class="mt-1 line-clamp-2 text-xs text-text-secondary">{item.shortDesc}</p>
		<div class="mt-auto flex items-center gap-1.5 pt-3 text-[11px] text-text-muted">
			<Users class="h-3 w-3" />
			{isEveryone(item.audience) ? 'Everyone' : `${reach(item.audience, EMPLOYEES)} people`}
		</div>
	</div>
</a>
