<!-- A checklist department's clearance (clearance-checklist-templates): the employee's checklist, then the release decision.
	 Admin, Store, Canteen, AEFPS and Legal (twice for a nominated director) work through this. -->
<script lang="ts">
	import { releaseClearance } from '$lib/data/exit-cases/departmentActions';
	import { isReleased, releaseBlocker } from '$lib/data/self-exit/clearance';
	import { money } from '$lib/data/self-exit/format';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ChecklistEditor from '$lib/components/exit-cases/ChecklistEditor.svelte';
	import ClearanceDecision from '$lib/components/exit-cases/ClearanceDecision.svelte';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c, clearanceId, by }: { c: ExitRequest; clearanceId: string; by: string } = $props();
	const task = $derived(c.clearances.find((t) => t.id === clearanceId));
</script>

{#if task}
	<div class="space-y-4">
		<ChecklistEditor {c} {clearanceId} {by} />
		{#if isReleased(task)}
			<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text">
				<StatusMark status="confirmed" />Released{task.status === 'dues' && task.duesAmount ? ` with dues of ${money(task.duesAmount)}` : ''}
			</p>
		{:else}
			{#if task.status === 'rejected'}<p class="text-xs text-status-absent-text">Rejected: {task.comment}. It reopens when the employee answers.</p>{/if}
			<ClearanceDecision label="{task.label} clearance" blocker={releaseBlocker(task)} disabled={c.closed || task.status === 'rejected'} onrelease={(result) => releaseClearance(c.ownerId, clearanceId, result)} />
		{/if}
	</div>
{/if}
