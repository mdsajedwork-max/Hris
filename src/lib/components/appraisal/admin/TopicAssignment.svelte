<script lang="ts">
	
	import { Badge, Button, Modal, Table } from '$lib/components/ui';
	import type { Topic } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { cloneTopics, topicsValid, weightTotal } from '$lib/appraisal/topics';
	import TopicListEditor from './TopicListEditor.svelte';

	interface Props {
		editable: boolean;
		onToast: (message: string) => void;
	}

	let { editable, onToast }: Props = $props();

	const selectClass =
		'h-9 pl-3 pr-8 rounded-lg border border-border-default bg-surface dark:bg-surface-alt text-xs font-medium text-text-primary outline-none cursor-pointer transition-all hover:border-slate-300 dark:hover:border-slate-600 focus:border-primary focus:ring-3 focus:ring-primary/25 disabled:opacity-60 disabled:cursor-not-allowed';

	const rows = $derived(
		Object.values(store.appraisals).map((a) => ({
			id: a.employeeId,
			employee: store.employee(a.employeeId)!,
			appraisal: a,
			total: weightTotal(a.topics),
			valid: topicsValid(a.topics)
		}))
	);

	const columns = [
		{ key: 'employee', label: 'Employee' },
		{ key: 'template', label: 'Template', width: '190px' },
		{ key: 'topics', label: 'Topics', align: 'center' as const, width: '130px' },
		{ key: 'action', label: '', align: 'right' as const, width: '90px' }
	];

	// Bulk assign
	let bulkTpl = $state('');
	let bulkField = $state<'designation' | 'department'>('department');
	let bulkValue = $state('');
	const bulkOptions = $derived([...new Set(rows.map((r) => r.employee[bulkField]))].sort());

	function applyBulk() {
		const n = store.bulkAssign(bulkTpl, bulkField, bulkValue);
		const tpl = store.templates.find((t) => t.id === bulkTpl);
		onToast(`${tpl?.name} assigned to ${n} employee${n === 1 ? '' : 's'} (${bulkValue})`);
	}

	// Individual adjustment
	let editing = $state<{ empId: string; topics: Topic[] } | null>(null);
	let editOpen = $state(false);
	let attempted = $state(false);

	function openEdit(empId: string) {
		editing = { empId, topics: cloneTopics(store.appraisals[empId].topics) };
		attempted = false;
		editOpen = true;
	}

	function saveEdit() {
		attempted = true;
		if (editing && store.saveEmployeeTopics(editing.empId, editing.topics)) {
			onToast(`Topics customised for ${store.employee(editing.empId)?.name}`);
			editOpen = false;
		}
	}
</script>

<div class="space-y-4">
		{#if editable}
			<!-- Bulk assign bar -->
			<div class="flex flex-wrap items-end gap-2 border-b border-border-default pb-4">
				<label class="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
					Template
					<select class={selectClass} bind:value={bulkTpl}>
						<option value="" disabled>Select…</option>
						{#each store.templates as t (t.id)}<option value={t.id}>{t.name}</option>{/each}
					</select>
				</label>
				<label class="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
					To everyone with
					<select class={selectClass} bind:value={bulkField} onchange={() => (bulkValue = '')}>
						<option value="department">Department</option>
						<option value="designation">Designation</option>
					</select>
				</label>
				<label class="flex flex-col gap-1 text-xs font-semibold text-text-secondary min-w-[200px]">
					{bulkField === 'department' ? 'Department' : 'Designation'}
					<select class={selectClass} bind:value={bulkValue}>
						<option value="" disabled>Select…</option>
						{#each bulkOptions as o (o)}<option value={o}>{o}</option>{/each}
					</select>
				</label>
				<Button size="sm" disabled={!bulkTpl || !bulkValue} onclick={applyBulk}>Assign</Button>
			</div>
		{/if}

		<Table {columns} {rows} hoverable={false}>
			{#snippet cell({ row, column })}
				{#if column.key === 'employee'}
					<p class="text-sm font-semibold text-text-primary">{row.employee.name}</p>
					<p class="text-xs text-text-muted">{row.employee.designation} · {row.employee.department}</p>
				{:else if column.key === 'template'}
					{#if editable}
						<select
							class={selectClass}
							aria-label="Template for {row.employee.name}"
							value={row.appraisal.templateId ?? ''}
							onchange={(e) => store.assignTemplate(row.id, e.currentTarget.value)}
						>
							<option value="" disabled>Not assigned</option>
							{#each store.templates as t (t.id)}<option value={t.id}>{t.name}</option>{/each}
						</select>
					{:else}
						<span class="text-sm text-text-secondary">{store.templates.find((t) => t.id === row.appraisal.templateId)?.name ?? '—'}</span>
					{/if}
					{#if row.appraisal.customised}
						<Badge status="Movement" label="Customised" class="mt-1" />
					{/if}
				{:else if column.key === 'topics'}
					{#if row.appraisal.topics.length === 0}
						<span class="text-xs font-medium text-status-absent-text">No topics</span>
					{:else}
						<span class="text-sm font-semibold">{row.appraisal.topics.length}</span>
						<span class="text-xs {row.valid ? 'text-text-muted' : 'text-status-absent-text font-medium'}"> · {row.total}%</span>
					{/if}
				{:else}
					<Button size="sm" variant="outline" disabled={row.appraisal.topics.length === 0} onclick={() => openEdit(row.id)}>
						{editable ? 'Adjust' : 'View'}
					</Button>
				{/if}
			{/snippet}
	</Table>
</div>

<Modal bind:open={editOpen} title="Topics for {editing ? store.employee(editing.empId)?.name : ''}" subtitle={editable ? 'Changes mark this employee as Customised; template edits will no longer apply' : 'Read-only after Setup'} maxWidth="xl">
	{#if editing}
		{#if editable}
			<TopicListEditor bind:topics={editing.topics} idPrefix="emp-{editing.empId}" showErrors={attempted} />
		{:else}
			<ul class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default">
				{#each editing.topics as t (t.id)}
					<li class="bg-surface p-3">
						<p class="text-sm font-semibold text-text-primary">{t.title} <span class="text-xs text-text-muted">{t.weight}%</span></p>
						<p class="text-xs text-text-muted">{t.description}</p>
					</li>
				{/each}
			</ul>
		{/if}
	{/if}
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (editOpen = false)}>{editable ? 'Cancel' : 'Close'}</Button>
		{#if editable}
			<Button size="sm" disabled={attempted && !!editing && !topicsValid(editing.topics)} onclick={saveEdit}>Save topics</Button>
		{/if}
	{/snippet}
</Modal>
