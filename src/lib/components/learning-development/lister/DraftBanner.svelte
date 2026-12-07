<!-- Says the course lister has changes not live yet, with Review and publish, and Discard (course-lister-review-publish) -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	let { count, onreview }: { count: number; onreview: () => void } = $props();

	function discard() {
		if (count && !confirm(`Discard ${count} ${count === 1 ? 'change' : 'changes'}? The catalogue goes back to what is live.`)) return;
		store.discardCatalogue();
	}
</script>

<div class="flex flex-wrap items-center gap-3 rounded-xl bg-status-late-bg px-4 py-3" role="status">
	<p class="flex-1 text-sm text-text-primary">
		<span class="font-semibold">Draft:</span>
		{count ? `${count} ${count === 1 ? 'change' : 'changes'} not live yet` : 'no changes to publish'}
	</p>
	<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={discard}>Discard</button>
	{#if count}<Button size="sm" onclick={onreview}>Review and publish</Button>{/if}
</div>
