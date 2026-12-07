<script lang="ts">
	import { Table } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	const rows = $derived((store.history[store.currentUserId] ?? []).map((h) => ({ id: h.cycleName, ...h })));

	const columns = [
		{ key: 'cycleName', label: 'Cycle' },
		{ key: 'period', label: 'Period' },
		{ key: 'finalScore', label: 'Final score', align: 'right' as const, width: '120px' },
		{ key: 'grade', label: 'Grade', align: 'center' as const, width: '90px' }
	];
</script>

<Table {columns} {rows} hoverable={false} emptyMessage="No previous appraisal cycles">
	{#snippet cell({ row, column })}
		{#if column.key === 'cycleName'}
			<span class="font-semibold">{row.cycleName}</span>
		{:else if column.key === 'period'}
			<span class="text-text-secondary">{row.period}</span>
		{:else if column.key === 'finalScore'}
			<span class="font-semibold">{row.finalScore.toFixed(2)}</span><span class="text-text-muted"> / 5</span>
		{:else}
			<span class="inline-flex items-center justify-center h-6 px-3 rounded-full text-xs font-semibold bg-primary-soft text-primary">{row.grade}</span>
		{/if}
	{/snippet}
</Table>
