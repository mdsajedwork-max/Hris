<!-- Course categories (read only here; edited in the Course & training lister): one card per category with its sub-categories -->
<script lang="ts">
	import { ExternalLink, FolderOpen, Info } from '@lucide/svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	const used = (n: number) => `${n} training${n === 1 ? '' : 's'}`;
</script>

{#snippet status(active: boolean)}
	<span class="inline-flex items-center gap-1.5 text-[11px] font-semibold {active ? 'text-status-present-text' : 'text-text-muted'}"><span class="h-1.5 w-1.5 rounded-full {active ? 'bg-status-present-text' : 'bg-text-muted'}"></span>{active ? 'Active' : 'Inactive'}</span>
{/snippet}

<div class="space-y-5">
	<!-- What this is, and where to change it -->
	<div class="flex flex-wrap items-center gap-3 rounded-lg bg-surface-alt px-4 py-3">
		<Info class="h-4 w-4 shrink-0 text-primary" />
		<p class="min-w-0 flex-1 text-xs text-text-secondary">Inactive categories and sub-categories are not offered for new trainings. Add or change them in the Course &amp; training lister.</p>
		<a href="/learning-development/tna?view=lister" class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline">Open the lister <ExternalLink class="h-3.5 w-3.5" /></a>
	</div>
	{#if store.draft}<p class="rounded-lg bg-status-late-bg px-4 py-2.5 text-xs font-medium text-status-late-text" role="status">The Course &amp; training lister has changes that are not published yet. This list shows what is live.</p>{/if}

	{#if store.categories.length}
		<div class="grid gap-4 lg:grid-cols-2">
			{#each store.categories as c (c.id)}
				<section class="overflow-hidden rounded-xl border border-border-default bg-surface">
					<header class="flex items-center gap-3 border-b border-border-default px-5 py-4">
						<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><FolderOpen class="h-4 w-4" /></span>
						<div class="min-w-0 flex-1">
							<p class="truncate text-sm font-bold text-text-primary">{c.name}</p>
							<p class="text-[11px] text-text-muted">{c.subs.length} sub-categor{c.subs.length === 1 ? 'y' : 'ies'} · {used(store.categoryUse(c.id))}</p>
						</div>
						{@render status(c.active)}
					</header>
					{#if c.subs.length}
						<ul class="divide-y divide-border-default">
							{#each c.subs as s (s.id)}
								<li class="flex items-center gap-3 px-5 py-2.5 odd:bg-surface even:bg-surface-alt">
									<span class="min-w-0 flex-1 truncate text-sm text-text-primary">{s.name}</span>
									<span class="shrink-0 text-xs text-text-muted">{used(store.subUse(s.id))}</span>
									<span class="w-16 shrink-0 text-right">{@render status(s.active)}</span>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="px-5 py-3 text-xs text-text-muted">No sub-categories.</p>
					{/if}
				</section>
			{/each}
		</div>
	{:else}
		<p class="text-sm text-text-muted">No categories yet.</p>
	{/if}
</div>
