<!-- Library categories (FR-7.1): add, rename, activate, delete when unused. Same pattern as the training categories. -->
<script lang="ts">
	import { ArrowLeft, Trash2 } from '@lucide/svelte';
	import { Button, Toggle } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { libraryStore as store } from '$lib/data/learning-development/library/store.svelte';

	let { back }: { back: string } = $props();

	let newName = $state('');
	/** One message per row (category id, or 'new') */
	let errors = $state<Record<string, string>>({});

	function run(key: string, result: string | void) {
		errors[key] = result ?? '';
		return !result;
	}

	function rename(id: string, el: HTMLInputElement, current: string) {
		if (el.value === current) return;
		if (!run(id, store.renameCategory(id, el.value))) el.value = current;
	}
</script>

<div class="space-y-4">
	<a href={back} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />All library items</a>
	<div>
		<p class="text-sm font-bold text-text-primary">Library categories</p>
		<p class="text-xs text-text-muted">Inactive categories are not offered for new items. A category that an item uses cannot be deleted.</p>
	</div>

	<form
		class="flex flex-wrap items-start gap-2"
		onsubmit={(e) => {
			e.preventDefault();
			if (run('new', store.addCategory(newName))) newName = '';
		}}
	>
		<div>
			<input class="{FIELD} w-64" placeholder="New category name" aria-label="New category name" bind:value={newName} />
			{#if errors.new}<p class="mt-1 text-xs font-medium text-status-absent" role="alert">{errors.new}</p>{/if}
		</div>
		<Button type="submit" size="sm" class="h-10">Add category</Button>
	</form>

	<CellGrid cols="grid-cols-1">
		{#each store.categories as c (c.id)}
			<div class="bg-surface px-5 py-4">
				<div class="flex flex-wrap items-center gap-3">
					<input class="{FIELD} w-64 font-semibold" aria-label="Category name" value={c.name} onchange={(e) => rename(c.id, e.currentTarget, c.name)} />
					<span class="text-xs text-text-muted">{store.categoryUse(c.id)} items</span>
					<Toggle bind:checked={() => c.active, () => store.toggleCategory(c.id)} label={c.active ? 'Active' : 'Inactive'} />
					<button type="button" class="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-status-absent" aria-label="Delete {c.name}" onclick={() => run(c.id, store.deleteCategory(c.id))}><Trash2 class="h-4 w-4" /></button>
				</div>
				{#if errors[c.id]}<p class="mt-1 text-xs font-medium text-status-absent" role="alert">{errors[c.id]}</p>{/if}
			</div>
		{:else}
			<p class="bg-surface px-5 py-4 text-sm text-text-muted">No categories yet.</p>
		{/each}
	</CellGrid>
</div>
