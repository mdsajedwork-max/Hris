<!-- A lesson's attachments in a right-side drawer (ld-lesson-types-followups): Download for files, Open for links.
	 Escape or the backdrop closes it; focus returns to the button that opened it. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { Download, ExternalLink, FileText, Link as LinkIcon, X } from '@lucide/svelte';
	import { getUrl } from '$lib/data/learning-development/media';
	import type { Attachment } from '$lib/data/learning-development/training/types';

	let { open, items, onclose }: { open: boolean; items: Attachment[]; onclose: () => void } = $props();

	let panel = $state<HTMLElement>();
	let opener: Element | null = null;
	let urls = $state<Record<string, string>>({});
	$effect(() => {
		if (!open) return;
		opener = document.activeElement;
		tick().then(() => panel?.focus());
		for (const a of items) if (a.kind === 'file' && !urls[a.id]) getUrl(a.fileId).then((u) => (urls = { ...urls, [a.id]: u }));
		return () => (opener as HTMLElement | null)?.focus?.();
	});
	const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
	const ext = (a: Attachment) => (a.kind === 'link' ? 'Link' : (a.name.split('.').pop() ?? 'File').toUpperCase());
</script>

<svelte:window onkeydown={(e) => open && e.key === 'Escape' && onclose()} />

{#if open}
	<div class="fixed inset-0 z-40 bg-black/30" role="presentation" onclick={onclose}></div>
	<div bind:this={panel} tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="res-title" data-guide="resources-drawer" class="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-surface shadow-2xl outline-none">
		<div class="flex items-center justify-between border-b border-border-default px-5 py-4">
			<h2 id="res-title" class="text-base font-bold text-text-primary">Resources <span class="font-normal text-text-muted">· {items.length}</span></h2>
			<button type="button" class="rounded-md p-1 text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Close" onclick={onclose}><X class="h-5 w-5" /></button>
		</div>
		<ul class="flex-1 divide-y divide-border-default overflow-y-auto">
			{#each items as a (a.id)}
				<li class="flex items-center gap-3 px-5 py-3">
					<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">{#if a.kind === 'link'}<LinkIcon class="h-4 w-4" />{:else}<FileText class="h-4 w-4" />{/if}</span>
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm font-semibold text-text-primary">{a.name}</span>
						<span class="block text-[11px] text-text-muted">{ext(a)}{a.kind === 'file' ? ` · ${size(a.size)}` : ''}</span>
					</span>
					{#if a.kind === 'link'}
						<a href={a.url} target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"><ExternalLink class="h-3.5 w-3.5" />Open</a>
					{:else}
						<a href={urls[a.id] || undefined} download={a.name} aria-disabled={!urls[a.id]} class="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"><Download class="h-3.5 w-3.5" />Download</a>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}
