<script lang="ts">
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import { Info } from '@lucide/svelte';
	import { Table } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import GradeDistribution from './GradeDistribution.svelte';

	interface Props {
		showDistribution?: boolean;
	}

	let { showDistribution = true }: Props = $props();

	const rows = $derived(store.results.map((r) => ({ id: r.empId, employee: store.employee(r.empId)!, ...r })));

	const columns = [
		{ key: 'employee', label: 'Employee' },
		{ key: 'self', label: 'Self', align: 'center' as const, width: '80px' },
		{ key: 'supervisor', label: 'Supervisor', align: 'center' as const, width: '100px' },
		{ key: 'corp', label: 'Corp', align: 'center' as const, width: '80px' },
		{ key: 'final', label: 'Final', align: 'right' as const, width: '110px' },
		{ key: 'grade', label: 'Grade', align: 'center' as const, width: '80px' }
	];

	const pct = (n: number | null) => (n == null ? '—' : `${Math.round(n * 10) / 10}%`);
</script>

<div class="grid gap-5 items-start {showDistribution ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : ''}">
	<div class="space-y-4 min-w-0">
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-inset text-sm text-text-secondary">
			<Info class="w-4 h-4 mt-0.5 shrink-0 text-text-muted" />
			Scores are calculated from submitted ratings and can't be edited here. To change a result, the supervisor updates their rating.
		</div>
		<Table {columns} {rows} hoverable={false}>
			{#snippet cell({ row, column })}
				{#if column.key === 'employee'}
					<p class="text-sm font-semibold text-text-primary">{row.employee.name}</p>
					<p class="text-xs text-text-muted">Supervisor: {store.employee(row.employee.supervisorId)?.name ?? '—'}</p>
				{:else if column.key === 'self'}
					{pct(row.score.selfAvg)}
				{:else if column.key === 'supervisor'}
					{pct(row.score.supervisorAvg)}
				{:else if column.key === 'corp'}
					{pct(row.score.corp)}
				{:else if !row.rated}
					<span class="text-xs text-status-absent-text font-medium">Not rated</span>
				{:else if column.key === 'final'}
					<span class="font-semibold">{row.score.final.toFixed(2)}</span><span class="text-text-muted"> / 5</span>
				{:else}
					<span class="inline-flex items-center justify-center h-6 px-3 rounded-full text-xs font-semibold bg-primary-soft text-primary">{row.grade.grade}</span>
				{/if}
			{/snippet}
		</Table>
	</div>

	{#if showDistribution}
		<Section title="Grade distribution" sub="Rated employees">
			<GradeDistribution />
		</Section>
	{/if}
</div>
