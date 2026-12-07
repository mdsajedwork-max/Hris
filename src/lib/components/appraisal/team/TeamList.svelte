<script lang="ts">
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { Badge, Button, Table } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { teamStatus } from '$lib/appraisal/status';
	import { finalScore, gradeFor } from '$lib/appraisal/scoring';

	interface Props {
		onOpen: (empId: string) => void;
	}

	let { onOpen }: Props = $props();

	const published = $derived(store.isAtOrAfter('result-published'));

	const rows = $derived(
		store.directReports.map((e) => {
			const a = store.appraisals[e.id];
			const score = finalScore(a, store.cycle.weights);
			return {
				id: e.id,
				employee: e,
				status: teamStatus(a, store.cycle.stage),
				rated: a.supervisor.submitted,
				score: score.final,
				grade: gradeFor(score.final, store.cycle.gradeScale).grade
			};
		})
	);

	const columns = $derived([
		{ key: 'employee', label: 'Employee' },
		{ key: 'status', label: 'Status', width: '200px' },
		...(published
			? [
					{ key: 'score', label: 'Final score', align: 'right' as const, width: '120px' },
					{ key: 'grade', label: 'Grade', align: 'center' as const, width: '90px' }
				]
			: []),
		{ key: 'action', label: '', align: 'right' as const, width: '150px' }
	]);

	const counts = $derived({
		ready: rows.filter((r) => r.status.action === 'rate').length,
		concerns: rows.filter((r) => r.status.action === 'resolve').length
	});

	const initials = (name: string) =>
		name
			.split(' ')
			.map((p) => p[0])
			.slice(0, 2)
			.join('');
</script>

<Section title="My team" sub="{rows.length} direct report{rows.length === 1 ? '' : 's'}">
	{#snippet action()}
		{#if counts.ready > 0}
			<Badge status="Late" dot label="{counts.ready} to rate" />
		{/if}
		{#if counts.concerns > 0}
			<Badge status="Absent" dot label="{counts.concerns} concern{counts.concerns === 1 ? '' : 's'}" />
		{/if}
	{/snippet}

	{#if rows.length === 0}
		<p class="py-8 text-center text-sm text-text-muted">
			You have no direct reports to appraise.
		</p>
	{:else}
		<Table {columns} {rows} hoverable={false}>
			{#snippet cell({ row, column })}
				{#if column.key === 'employee'}
					<div class="flex items-center gap-3 min-w-0">
						<span class="w-9 h-9 rounded-full bg-primary-soft text-primary text-xs font-bold flex items-center justify-center shrink-0">
							{initials(row.employee.name)}
						</span>
						<div class="min-w-0">
							<p class="text-sm font-semibold text-text-primary truncate">{row.employee.name}</p>
							<p class="text-xs text-text-muted truncate">{row.employee.designation} · {row.employee.code}</p>
						</div>
					</div>
				{:else if column.key === 'status'}
					<Badge status={row.status.tone} label={row.status.label} dot />
				{:else if column.key === 'score' || column.key === 'grade'}
					{#if !row.rated}
						<span class="text-text-muted">—</span>
					{:else if column.key === 'score'}
						<span class="font-semibold">{row.score.toFixed(2)}</span><span class="text-text-muted"> / 5</span>
					{:else}
						<span class="inline-flex items-center justify-center h-6 px-3 rounded-full text-xs font-semibold bg-primary-soft text-primary">{row.grade}</span>
					{/if}
				{:else}
					<Button size="sm" variant={row.status.action === 'view' ? 'outline' : 'primary'} onclick={() => onOpen(row.id)}>
						{row.status.action === 'rate' ? 'Rate' : row.status.action === 'resolve' ? 'Respond' : 'View'}
						{#snippet trailingIcon()}<ArrowRight class="w-4 h-4" />{/snippet}
					</Button>
				{/if}
			{/snippet}
		</Table>
	{/if}
</Section>
