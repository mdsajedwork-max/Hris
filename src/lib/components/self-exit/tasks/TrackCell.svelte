<!-- One of the parallel exit-task tracks: title, status mark with text, supporting lines, optional link (a #hash, or
	 `onopen` to jump to the full section on another tab) -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { MarkStatus } from '$lib/data/self-exit/types';
	import StatusMark from '../shared/StatusMark.svelte';

	interface Props {
		title: string;
		mark: MarkStatus;
		status: string;
		href?: string;
		onopen?: () => void;
		linkLabel?: string;
		children?: Snippet;
	}
	let { title, mark, status, href, onopen, linkLabel, children }: Props = $props();

	const tone = $derived(mark === 'confirmed' ? 'text-status-present-text' : mark === 'rejected' ? 'text-status-absent-text' : mark === 'dues' ? 'text-status-late-text' : 'text-text-muted');
	const link = 'mt-3 inline-block text-xs font-semibold text-primary hover:underline';
</script>

<div class="bg-surface px-6 py-5">
	<p class="text-sm font-bold text-text-primary">{title}</p>
	<p class="mt-2 flex items-center gap-1.5 text-xs font-semibold {tone}"><StatusMark status={mark} />{status}</p>
	{#if children}<div class="mt-2 space-y-0.5 text-xs text-text-secondary">{@render children()}</div>{/if}
	{#if linkLabel && onopen}<button type="button" class={link} onclick={onopen}>{linkLabel}</button>
	{:else if linkLabel && href}<a {href} class={link}>{linkLabel}</a>{/if}
</div>
