<!-- A Knowledge Library item opened: its description and the link or file (FR-9.11; ld-learn-explore) -->
<script lang="ts">
	import { Button, Modal } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { getUrl } from '$lib/data/learning-development/media';
	import { attachmentLabel } from '$lib/data/learning-development/library/rules';
	import { libraryStore } from '$lib/data/learning-development/library/store.svelte';
	import type { LibraryItem } from '$lib/data/learning-development/library/types';

	let { item, onclose }: { item: LibraryItem | null; onclose: () => void } = $props();

	let fileUrl = $state('');
	$effect(() => {
		fileUrl = '';
		const a = item?.attachment;
		if (a?.kind === 'file') getUrl(a.fileId).then((u) => (fileUrl = u));
	});
</script>

<Modal open={!!item} title={item?.title} subtitle={item ? libraryStore.categoryName(item.categoryId) : ''} maxWidth="lg" reveal="dots" {onclose}>
	{#if item}
		<p class="whitespace-pre-line text-sm text-text-secondary">{item.description || item.shortDesc}</p>
	{/if}
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={onclose}>Close</Button>
		{#if item?.attachment?.kind === 'link'}
			<GlowCta size="sm" onclick={() => item?.attachment?.kind === 'link' && window.open(item.attachment.url, '_blank', 'noopener')}>Open link</GlowCta>
		{:else if item?.attachment?.kind === 'file'}
			<GlowCta size="sm" disabled={!fileUrl} onclick={() => window.open(fileUrl, '_blank')}>Open {attachmentLabel(item.attachment)}</GlowCta>
		{/if}
	{/snippet}
</Modal>
