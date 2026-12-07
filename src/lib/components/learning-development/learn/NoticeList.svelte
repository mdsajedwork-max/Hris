<!-- Circulars addressed to the learner, All or Circulars only (FR-9.12; ld-learn-explore) -->
<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { pill } from '$lib/components/learning-development/learn/pill';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { Circular } from '$lib/data/learning-development/engagement/types';

	/** fresh: ids published in the last 14 days, marked New */
	let { notices, fresh = new Set() }: { notices: Circular[]; fresh?: Set<string> } = $props();

	let circularsOnly = $state(false);
	const shown = $derived(notices.filter((c) => !circularsOnly || c.category === 'Circular'));
</script>

<div class="mb-4 flex gap-2" role="tablist" aria-label="Show">
	<button type="button" role="tab" aria-selected={!circularsOnly} class={pill(!circularsOnly)} onclick={() => (circularsOnly = false)}>All <span class="text-text-muted">{notices.length}</span></button>
	<button type="button" role="tab" aria-selected={circularsOnly} class={pill(circularsOnly)} onclick={() => (circularsOnly = true)}>Circulars <span class="text-text-muted">{notices.filter((c) => c.category === 'Circular').length}</span></button>
</div>
{#if shown.length}
	<CellGrid cols="">
		{#each shown as c (c.id)}
			<article class="bg-surface p-5">
				<div class="flex items-start justify-between gap-3">
					<h3 class="min-w-0 text-sm font-bold text-text-primary">
						{#if fresh.has(c.id)}<span class="mr-1.5 rounded-full bg-primary px-1.5 py-0.5 align-middle text-[10px] font-bold text-white">New</span>{/if}{c.title}
					</h3>
					<span class="shrink-0 text-xs font-bold text-primary">{c.category}</span>
				</div>
				<p class="text-[11px] text-text-muted">{formatDate(c.at)}</p>
				<p class="mt-3 whitespace-pre-line text-sm text-text-secondary">{c.body}</p>
				{#if c.link}<a href={c.link} class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Related <ExternalLink class="h-3.5 w-3.5" /></a>{/if}
			</article>
		{/each}
	</CellGrid>
{:else}
	<p class="text-sm text-text-muted">No notices for you.</p>
{/if}
