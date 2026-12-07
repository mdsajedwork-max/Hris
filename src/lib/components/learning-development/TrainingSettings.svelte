<!-- Desk settings (?view=settings): course categories and outside trainers, with the main tabs in the Learn style -->
<script lang="ts">
	import { ArrowLeft, FolderTree, UserRound } from '@lucide/svelte';
	import CategoriesTab from './CategoriesTab.svelte';
	import TrainersTab from './TrainersTab.svelte';
	import { mainCount, mainTab } from './learn/pill';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	let { base }: { base: string } = $props();

	let tab = $state<'categories' | 'trainers'>('categories');
	const TABS = $derived([
		{ id: 'categories' as const, label: 'Categories', icon: FolderTree, n: store.categories.length },
		{ id: 'trainers' as const, label: 'Outside trainers', icon: UserRound, n: store.facilitators.length }
	]);
</script>

<div>
	<!-- Tabs flush under the hero and to the edges, the way back on the right -->
	<div class="-mx-6 -mt-6 flex flex-wrap border-b border-border-default" role="tablist" aria-label="Settings">
		{#each TABS as t (t.id)}
			<button type="button" role="tab" aria-selected={tab === t.id} onclick={() => (tab = t.id)} class={mainTab(tab === t.id)}>
				<t.icon class="mr-1 h-4 w-4" />{t.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === t.id)}>{t.n}</span>
			</button>
		{/each}
		<a href={base} class="ml-auto inline-flex items-center gap-1.5 self-center pr-6 text-sm font-semibold text-text-secondary hover:text-primary"><ArrowLeft class="h-4 w-4" />Back to all trainings</a>
	</div>
	<div class="mt-6">
		{#if tab === 'categories'}<CategoriesTab />{:else}<TrainersTab />{/if}
	</div>
</div>
