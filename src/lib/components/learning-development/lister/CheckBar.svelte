<!-- The course lister's checks before publishing: each count filters the map (course-lister-review-publish) -->
<script lang="ts">
	import { CheckCircle2 } from '@lucide/svelte';
	import type { Checks } from '$lib/data/learning-development/training/catalogueDraft';

	let { found, filter = $bindable(null) }: { found: Checks; filter: keyof Checks | null } = $props();

	const n = (k: keyof Checks) => found[k].length;
	const CHIPS: { id: keyof Checks; label: (n: number) => string; tone: string }[] = [
		{ id: 'noFolder', label: (n) => `${n} ${n === 1 ? 'course' : 'courses'} in no folder`, tone: 'bg-status-absent-bg text-status-absent-text' },
		{ id: 'noType', label: (n) => `${n} not in a type`, tone: 'bg-status-absent-bg text-status-absent-text' },
		{ id: 'empty', label: (n) => `${n} empty ${n === 1 ? 'folder' : 'folders'}`, tone: 'bg-status-late-bg text-status-late-text' },
		{ id: 'unpublished', label: (n) => `${n} not published yet`, tone: 'bg-status-late-bg text-status-late-text' },
		{ id: 'hiddenBy', label: (n) => `${n} hidden by a folder`, tone: 'bg-inset text-text-secondary' }
	];
	const all = $derived(CHIPS.every((c) => !n(c.id)));
</script>

<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Checks">
	{#if all && !filter}
		<span class="flex items-center gap-1.5 rounded-lg bg-status-present-bg px-3 py-1 text-xs font-semibold text-status-present-text"><CheckCircle2 class="h-3.5 w-3.5" />All in place</span>
	{:else}
		{#each CHIPS.filter((c) => n(c.id) || filter === c.id) as c (c.id)}
			<button
				type="button"
				aria-pressed={filter === c.id}
				onclick={() => (filter = filter === c.id ? null : c.id)}
				class="rounded-lg px-3 py-1 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {filter === c.id ? 'bg-primary text-white' : `${c.tone} hover:opacity-80`}"
			>
				{c.label(n(c.id))}
			</button>
		{/each}
		{#if filter}<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => (filter = null)}>Show all</button>{/if}
	{/if}
</div>
