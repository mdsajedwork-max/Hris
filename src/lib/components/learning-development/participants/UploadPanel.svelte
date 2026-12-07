<!-- Bulk attendance (FR-6.3): upload a CSV of employee ID, session number, status; bad rows are listed, not applied -->
<script lang="ts">
	import { Download, Upload } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { parseAttendanceCsv, templateCsv, type UploadProblem } from '$lib/data/learning-development/attendance/rules';
	import { attendanceStore as att } from '$lib/data/learning-development/attendance/store.svelte';
	import type { IltTraining } from '$lib/data/learning-development/training/types';

	let { t, today }: { t: IltTraining; today: string } = $props();

	let input = $state<HTMLInputElement>();
	let applied = $state<number | null>(null);
	let problems = $state<UploadProblem[]>([]);

	async function upload(f: File) {
		const { rows, problems: bad } = parseAttendanceCsv(await f.text(), t, today);
		att.applyRows(t.id, rows);
		applied = rows.length;
		problems = bad;
	}

	function template() {
		const url = URL.createObjectURL(new Blob([templateCsv(t, today)], { type: 'text/csv;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `attendance-${t.code}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<div>
	<div class="flex flex-wrap gap-2">
		<Button variant="outline" size="sm" onclick={template}>
			{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
			Template
		</Button>
		<Button variant="outline" size="sm" onclick={() => input?.click()}>
			{#snippet leadingIcon()}<Upload class="h-3.5 w-3.5" />{/snippet}
			Upload CSV
		</Button>
	</div>
	<input
		bind:this={input}
		type="file"
		accept=".csv,text/csv"
		class="hidden"
		onchange={(e) => {
			const f = e.currentTarget.files?.[0];
			if (f) upload(f);
			e.currentTarget.value = '';
		}}
	/>
	{#if applied !== null}
		<p class="mt-3 text-xs font-semibold text-status-present-text">{applied} row{applied === 1 ? '' : 's'} applied.</p>
	{/if}
	{#if problems.length}
		<ul class="mt-2 space-y-1 text-xs" aria-label="Rows not applied">
			{#each problems as p (p.line)}
				<li class="text-status-late-text">Line {p.line}: {p.reason} <span class="font-mono text-text-muted">({p.text})</span></li>
			{/each}
		</ul>
	{/if}
</div>
