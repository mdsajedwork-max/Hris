<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { LayoutDashboard, Workflow } from '@lucide/svelte';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	// Two workspaces, kept in the URL: Dashboard (monitor) and Manage cycle (setup + work)
	const view = $derived(page.url.searchParams.get('view') === 'manage' ? 'manage' : 'dashboard');

	const needsAction = $derived(
		store.cycle.stage === 'setup'
			? store.launchBlockers.length
			: store.cycle.stage === 'topic-review'
				? store.adminProgress.pendingRequests.length
				: 0
	);

	const tabs = [
		{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ id: 'manage', label: 'Manage cycle', icon: Workflow }
	] as const;

	function go(id: string) {
		goto(id === 'manage' ? '?view=manage' : page.url.pathname, { noScroll: true, keepFocus: true });
	}
</script>

<div role="tablist" aria-label="Appraisal admin workspaces" class="flex flex-wrap items-center gap-2">
	{#each tabs as t (t.id)}
		{@const active = view === t.id}
		<button
			type="button"
			role="tab"
			aria-selected={active}
			onclick={() => go(t.id)}
			class="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {active
				? 'bg-primary-soft text-primary'
				: 'text-text-secondary hover:bg-inset'}"
		>
			<t.icon class="w-3.5 h-3.5" />
			{t.label}
			{#if t.id === 'manage' && needsAction > 0}
				<span class="rounded-full bg-primary px-1.5 text-[10px] font-bold leading-4 text-white">{needsAction}</span>
			{/if}
		</button>
	{/each}
</div>
