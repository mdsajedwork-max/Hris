<!-- Library (ld-knowledge-library): All, Published, Drafts and Categories as Learn-style tabs flush under the hero, as on Enrollment and
	 Certificates, with Add item flush right. The status tab is in the address (?status=). -->
<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { FilePen, FolderTree, Globe, Library, Plus } from '@lucide/svelte';
	import { Input, Select } from '$lib/components/ui';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import ItemEditor from '$lib/components/learning-development/library/ItemEditor.svelte';
	import ItemView from '$lib/components/learning-development/library/ItemView.svelte';
	import LibraryCard from '$lib/components/learning-development/library/LibraryCard.svelte';
	import LibraryCategories from '$lib/components/learning-development/library/LibraryCategories.svelte';
	import { isEveryone } from '$lib/data/learning-development/library/rules';
	import { libraryStore as store } from '$lib/data/learning-development/library/store.svelte';
	import type { LibraryItem } from '$lib/data/learning-development/library/types';

	const BASE = '/learning-development/knowledge-library';
	const CHIPS = [
		{ id: 'all', label: 'All', icon: Library },
		{ id: 'published', label: 'Published', icon: Globe },
		{ id: 'draft', label: 'Drafts', icon: FilePen }
	] as const;

	const chip = $derived(CHIPS.find((c) => c.id === page.url.searchParams.get('status'))?.id ?? 'all');
	let category = $state('');
	let search = $state('');
	/** Editor: null closed, { item: null } new, { item } edit */
	let editing = $state<{ item: LibraryItem | null } | null>(null);
	let openAfter = '';

	// The layout loads the library; load here too in case this page mounted first (e.g. after a code reload)
	onMount(() => {
		if (!store.ready) store.load();
	});

	const items = $derived(store.items);
	const count = (id: string) => (id === 'all' ? items.length : items.filter((i) => i.status === id).length);
	const shown = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return items
			.filter((i) => (chip === 'all' || i.status === chip) && (!category || i.categoryId === category) && (!q || i.title.toLowerCase().includes(q)))
			.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
	});

	const itemId = $derived(page.url.searchParams.get('item'));
	const selected = $derived(itemId ? store.byId(itemId) : undefined);
	const settingsOpen = $derived(page.url.searchParams.get('view') === 'settings');

	// A new item opens on its own page once the editor has dissolved
	function closed() {
		editing = null;
		if (openAfter) goto(`${BASE}?item=${openAfter}`);
		openAfter = '';
	}
</script>

<svelte:head>
	<title>{selected ? `${selected.title} · Library` : 'Library'} — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero
		title="Library"
		eyebrow="Learning &amp; Development · Manage"
		sub="Policies, guides and documents, each shown to the people it is for."
		stats={[
			{ label: 'Drafts', value: count('draft'), tone: count('draft') ? 'late' : 'plain' },
			{ label: 'Items', value: items.length },
			{ label: 'Published', value: count('published') },
			{ label: 'Categories', value: store.categories.length },
			{ label: 'Visible to everyone', value: items.filter((i) => i.status === 'published' && isEveryone(i.audience)).length }
		]}
	/>

	<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
		<section class="min-w-0 p-6 pt-6" aria-label="Library">
			<!-- Main tabs in the Learn style, flush under the hero; Add item full height, flush right, square -->
			<nav class="-mx-6 mb-6 flex flex-wrap items-stretch border-b border-border-default" aria-label="Library">
				{#each CHIPS as c (c.id)}
					<a href={c.id === 'all' ? BASE : `${BASE}?status=${c.id}`} aria-current={!itemId && !settingsOpen && chip === c.id ? 'page' : undefined} class={mainTab(!itemId && !settingsOpen && chip === c.id)}>
						<c.icon class="mr-1 h-4 w-4" />{c.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(!itemId && !settingsOpen && chip === c.id)}>{count(c.id)}</span>
					</a>
				{/each}
				<a href="{BASE}?view=settings" aria-current={settingsOpen ? 'page' : undefined} class={mainTab(settingsOpen)}>
					<FolderTree class="mr-1 h-4 w-4" />Categories <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(settingsOpen)}>{store.categories.length}</span>
				</a>
				<button type="button" class="ml-auto inline-flex h-14 items-center gap-1.5 bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90" onclick={() => (editing = { item: null })}><Plus class="h-4 w-4" />Add item</button>
			</nav>

			{#if itemId}
				{#if selected}
					<ItemView item={selected} back={BASE} onedit={() => (editing = { item: selected })} />
				{:else}
					<p class="text-sm font-semibold text-text-primary">Item not found.</p>
					<a href={BASE} class="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Back to the library</a>
				{/if}
			{:else if settingsOpen}
				<LibraryCategories back={BASE} />
			{:else}
				<div class="grid gap-3 md:grid-cols-[1fr_220px]">
					<Input placeholder="Search by title" aria-label="Search the library" bind:value={search} />
					<Select options={[{ value: '', label: 'All categories' }, ...store.categories.map((c) => ({ value: c.id, label: c.name }))]} bind:value={category} aria-label="Library category" />
				</div>

				{#if shown.length}
					<div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
						{#each shown as item (item.id)}
							<LibraryCard {item} href="{BASE}?item={item.id}" />
						{/each}
					</div>
				{:else}
					<p class="mt-6 text-sm text-text-muted">{items.length ? 'Nothing matches these filters.' : 'The library is empty. Add the first item.'}</p>
				{/if}
			{/if}
		</section>
	</div>
</div>

{#if editing}
	<ItemEditor item={editing.item} onsaved={(id) => (openAfter = editing?.item ? '' : id)} onclose={closed} />
{/if}
