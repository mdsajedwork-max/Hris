<script lang="ts">
	import { Info } from '@lucide/svelte';
	import { Table } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { isValidRating } from '$lib/appraisal/scoring';
	import { inputClass } from '../styles';

	const locked = $derived(store.isAtOrAfter('result-published'));

	// Raw text per employee so invalid input stays visible without being saved
	let drafts = $state<Record<string, string>>({});
	let errors = $state<Record<string, string>>({});

	const rows = $derived(
		Object.values(store.appraisals).map((a) => ({ id: a.employeeId, employee: store.employee(a.employeeId)!, corp: a.corpPercent }))
	);

	const columns = [
		{ key: 'employee', label: 'Employee' },
		{ key: 'department', label: 'Department' },
		{ key: 'corp', label: 'Corp score', width: '220px' }
	];

	function onInput(empId: string, text: string) {
		drafts[empId] = text;
		if (text.trim() === '') {
			errors[empId] = '';
			store.setCorpPercent(empId, undefined);
			return;
		}
		const n = Number(text);
		if (!isValidRating(n)) {
			errors[empId] = 'Whole number from 0 to 100';
			return;
		}
		errors[empId] = '';
		store.setCorpPercent(empId, n);
	}
</script>

<div class="space-y-4">
	<div class="flex items-start gap-2.5 p-3 rounded-lg bg-inset text-sm text-text-secondary">
		<Info class="w-4 h-4 mt-0.5 shrink-0 text-text-muted" />
		{#if locked}
			Results are published, so Corp scores are locked.
		{:else}
			Enter each employee's Corp score as a whole percentage. It counts for {store.cycle.weights.corp}% of the final score. Leave empty if no Corp score is available; its weight is then shared across self and supervisor.
		{/if}
	</div>

	<Table {columns} {rows} hoverable={false}>
		{#snippet cell({ row, column })}
			{#if column.key === 'employee'}
				<p class="text-sm font-semibold text-text-primary">{row.employee.name}</p>
				<p class="text-xs text-text-muted">{row.employee.code} · {row.employee.designation}</p>
			{:else if column.key === 'department'}
				<span class="text-text-secondary">{row.employee.department}</span>
			{:else if locked}
				<span class="font-semibold">{row.corp != null ? `${row.corp}%` : '—'}</span>
			{:else}
				{@const err = errors[row.id]}
				<div class="relative flex items-center max-w-[160px]">
					<input
						type="number"
						inputmode="numeric"
						min="0"
						max="100"
						step="1"
						aria-label="Corp score for {row.employee.name}"
						aria-invalid={!!err}
						value={drafts[row.id] ?? (row.corp != null ? String(row.corp) : '')}
						oninput={(e) => onInput(row.id, e.currentTarget.value)}
						class="{inputClass(!!err)} h-9 pr-8"
					/>
					<span class="absolute right-3 text-sm text-text-muted pointer-events-none">%</span>
				</div>
				{#if err}<p class="mt-1 text-xs text-status-absent font-medium">{err}</p>{/if}
			{/if}
		{/snippet}
	</Table>
</div>
