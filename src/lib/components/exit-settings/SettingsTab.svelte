<!-- Frame every settings tab shares: title, the form, Save and Restore defaults, and a quiet "Saved" note -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '$lib/components/ui';

	interface Props {
		title: string;
		sub: string;
		/** Errors from the last save attempt; shown as a summary above the buttons */
		errors?: Record<string, string>;
		saved?: boolean;
		onsave: () => void;
		onrestore: () => void;
		children: Snippet;
	}
	let { title, sub, errors = {}, saved = false, onsave, onrestore, children }: Props = $props();

	let confirming = $state(false);
	const count = $derived(Object.keys(errors).length);
</script>

<div class="space-y-6">
	<div>
		<h3 class="text-lg font-bold text-text-primary">{title}</h3>
		<p class="mt-0.5 text-xs text-text-muted">{sub}</p>
	</div>

	{@render children()}

	<div class="flex flex-wrap items-center gap-3 border-t border-border-default pt-5">
		<Button size="lg" onclick={onsave}>Save</Button>
		{#if confirming}
			<span class="text-xs text-text-secondary">Return {title.toLowerCase()} to the shipped defaults?</span>
			<Button size="sm" variant="danger" onclick={() => ((confirming = false), onrestore())}>Yes, restore</Button>
			<Button size="sm" variant="outline" onclick={() => (confirming = false)}>Keep my values</Button>
		{:else}
			<Button size="lg" variant="outline" onclick={() => (confirming = true)}>Restore defaults</Button>
		{/if}
		{#if saved && !count}<span class="text-xs font-semibold text-status-present-text" role="status">Saved</span>{/if}
		{#if count}<span class="text-xs font-semibold text-status-absent-text" role="alert">{count} value{count === 1 ? '' : 's'} need fixing. Nothing was saved.</span>{/if}
	</div>
</div>
