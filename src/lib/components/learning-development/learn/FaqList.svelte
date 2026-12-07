<!-- The active FAQ entries in order, each opening to its answer (FR-8.2; ld-learn-explore) -->
<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import type { Faq } from '$lib/data/learning-development/engagement/types';

	let { faqs }: { faqs: Faq[] } = $props();
</script>

{#if faqs.length}
	<div class="overflow-hidden rounded-xl border border-border-default">
		{#each faqs as f (f.id)}
			<details class="group border-b border-border-default bg-surface last:border-0">
				<summary class="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-text-primary hover:bg-inset">
					{f.question}
					<ChevronDown class="h-4 w-4 shrink-0 text-text-muted transition-transform group-open:rotate-180" />
				</summary>
				<p class="whitespace-pre-line px-5 pb-4 text-sm text-text-secondary">{f.answer}</p>
			</details>
		{/each}
	</div>
{:else}
	<p class="text-sm text-text-muted">No questions yet.</p>
{/if}
