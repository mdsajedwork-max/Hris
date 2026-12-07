<script lang="ts">
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	const supervisor = $derived(store.employee(store.currentUser.supervisorId));
	const weights = $derived(store.cycle.weights);
	const weightRows = $derived([
		{ label: 'Self', value: weights.self, color: 'bg-status-holiday' },
		{ label: 'Supervisor', value: weights.supervisor, color: 'bg-primary' },
		{ label: 'Corp', value: weights.corp, color: 'bg-status-movement' }
	]);
</script>

<!-- Compact scoring context for the "Needs you" panel: who rates me and how the score splits -->
<div class="space-y-2 border-t border-status-late/30 pt-4">
	<p class="text-xs text-text-muted">Rated by <span class="font-semibold text-text-primary">{supervisor?.name ?? '-'}</span></p>
	<div class="flex h-1.5 w-full overflow-hidden rounded-full bg-border-default">
		{#each weightRows as w (w.label)}
			<div class={w.color} style="width: {w.value}%"></div>
		{/each}
	</div>
	<p class="flex flex-wrap gap-x-3 text-[11px] text-text-muted">
		{#each weightRows as w (w.label)}
			<span class="flex items-center gap-1"><span class="h-2 w-2 rounded-[2px] {w.color}"></span>{w.label} {w.value}%</span>
		{/each}
	</p>
</div>
