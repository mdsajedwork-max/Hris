<!-- One library item (?item=): header and facts like a training, the description, the attachment, and its actions -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { ArrowLeft, Download, ExternalLink, Pencil, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import { formatDateTime } from '$lib/data/offboardingDates';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { getUrl } from '$lib/data/learning-development/media';
	import { attachmentLabel, audienceText, isEveryone, reach } from '$lib/data/learning-development/library/rules';
	import { libraryStore as store } from '$lib/data/learning-development/library/store.svelte';
	import { LIBRARY_STATUS_LABEL, type LibraryItem } from '$lib/data/learning-development/library/types';

	let { item, back, onedit }: { item: LibraryItem; back: string; onedit: () => void } = $props();

	let fileUrl = $state('');
	$effect(() => {
		fileUrl = '';
		if (item.attachment?.kind === 'file') getUrl(item.attachment.fileId).then((u) => (fileUrl = u));
	});

	const facts = $derived<[string, string][]>([
		['Category', store.categoryName(item.categoryId)],
		['Audience', audienceText(item.audience)],
		['Reach', isEveryone(item.audience) ? `Everyone (${EMPLOYEES.length})` : `${reach(item.audience, EMPLOYEES)} people`],
		['Attachment', item.attachment?.kind === 'file' ? `${attachmentLabel(item.attachment)} · ${item.attachment.name}` : attachmentLabel(item.attachment)],
		['Status', LIBRARY_STATUS_LABEL[item.status]],
		['Last edited', `${formatDateTime(item.updatedAt)} · ${item.updatedBy}`]
	]);
	const isPdf = $derived(item.attachment?.kind === 'file' && item.attachment.mime === 'application/pdf');

	function remove() {
		if (!confirm(`Delete "${item.title}"? Its file and image are removed too.`)) return;
		store.deleteItem(item.id);
		goto(back);
	}
</script>

<div class="space-y-8">
	<div>
		<a href={back} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />All library items</a>

		<!-- Same header as a training: name, one muted line, then facts in a merged-border grid -->
		<h2 class="mt-4 text-lg font-bold text-text-primary">{item.title}</h2>
		<p class="mt-0.5 text-xs text-text-muted">{store.categoryName(item.categoryId)} · {LIBRARY_STATUS_LABEL[item.status]} · {item.shortDesc}</p>
		<CellGrid as="dl" cols="sm:grid-cols-2 xl:grid-cols-3" class="mt-4">
			{#each facts as [label, value] (label)}
				<div class="bg-surface p-4">
					<dt class="text-xs text-text-muted">{label}</dt>
					<dd class="mt-0.5 text-sm font-semibold text-text-primary">{value}</dd>
				</div>
			{/each}
		</CellGrid>

		<div class="mt-4 flex flex-wrap items-center justify-between gap-2">
			<div class="flex flex-wrap gap-2">
				<Button variant="outline" size="sm" onclick={onedit}>
					{#snippet leadingIcon()}<Pencil class="h-3.5 w-3.5" />{/snippet}
					Edit
				</Button>
				<Button variant="outline" size="sm" onclick={remove}>
					{#snippet leadingIcon()}<Trash2 class="h-3.5 w-3.5" />{/snippet}
					Delete
				</Button>
			</div>
			{#if item.status === 'draft'}
				<Button size="sm" onclick={() => store.setStatus(item.id, 'published')}>Publish</Button>
			{:else}
				<Button variant="outline" size="sm" onclick={() => store.setStatus(item.id, 'draft')}>Unpublish</Button>
			{/if}
		</div>
	</div>

	{#if item.imageId || item.description}
		<div class="flex flex-wrap gap-6">
			{#if item.imageId}<MediaImg id={item.imageId} class="aspect-video w-full max-w-sm rounded-xl object-cover" />{/if}
			{#if item.description}<p class="min-w-60 flex-1 whitespace-pre-line text-sm text-text-primary">{item.description}</p>{/if}
		</div>
	{/if}

	<section>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Attachment</h3>
		{#if !item.attachment}
			<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No file or link yet. Use Edit to add one.</p>
		{:else if item.attachment.kind === 'link'}
			<a href={item.attachment.url} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 rounded-lg border border-border-default px-4 py-3 text-sm font-semibold text-primary hover:bg-inset">
				<ExternalLink class="h-4 w-4" />{item.attachment.url}
			</a>
		{:else if !fileUrl}
			<p class="text-sm text-text-muted">This file is not stored in this browser.</p>
		{:else}
			<div class="space-y-3">
				<a href={fileUrl} download={item.attachment.name} class="inline-flex items-center gap-2 rounded-lg border border-border-default px-4 py-2 text-sm font-semibold text-primary hover:bg-inset">
					<Download class="h-4 w-4" />Download {item.attachment.name}
				</a>
				{#if isPdf}<iframe src={fileUrl} title={item.attachment.name} class="h-[70vh] w-full rounded-xl border border-border-default"></iframe>{/if}
			</div>
		{/if}
	</section>
</div>
