<!-- FRD step 6 (FR-CLR-08): Sales Admin verifies and signs the final Sales clearance, after RSM/ASM -->
<script lang="ts">
	import { releaseClearance } from '$lib/data/exit-cases/departmentActions';
	import { validateSalesAdminRelease } from '$lib/data/exit-cases/departmentValidation';
	import { CLEARANCE_MARK, CLEARANCE_TEXT, isReleased } from '$lib/data/self-exit/clearance';
	import { money } from '$lib/data/self-exit/format';
	import type { ClearanceResult } from '$lib/data/self-exit/lifecycle/exitTasks';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ChecklistEditor from '$lib/components/exit-cases/ChecklistEditor.svelte';
	import ClearanceDecision from '$lib/components/exit-cases/ClearanceDecision.svelte';
	import { releaseBlocker } from '$lib/data/self-exit/clearance';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c }: { c: ExitRequest } = $props();

	const task = $derived(c.clearances.find((t) => t.id === 'sales_admin')!);
	const rsmReleased = $derived(c.clearances.some((t) => t.id === 'rsm_asm' && isReleased(t)));
	const dist = $derived(c.clearances.find((t) => t.id === 'distributor'));
	let blocked = $state('');

	function release(result: ClearanceResult) {
		blocked = validateSalesAdminRelease({ rsmReleased }).order ?? '';
		if (!blocked) releaseClearance(c.ownerId, 'sales_admin', result);
	}
</script>

{#if isReleased(task) || task.status === 'rejected'}
	<div class="space-y-2 rounded-xl border border-border-default bg-surface p-5">
		<p class="flex items-center gap-1.5 text-sm font-semibold {task.status === 'rejected' ? 'text-status-absent-text' : 'text-status-present-text'}">
			<StatusMark status={CLEARANCE_MARK[task.status]} />{CLEARANCE_TEXT[task.status]}{task.duesAmount ? ` · ${money(task.duesAmount)}` : ''}
		</p>
		{#if task.comment}<p class="text-xs text-text-secondary">{task.comment}</p>{/if}
	</div>
	<div class="mt-4"><ChecklistEditor {c} clearanceId="sales_admin" by="Sales Admin" /></div>
{:else}
	<div class="space-y-5">
		<p class="flex items-center gap-1.5 text-xs text-text-secondary">
			<StatusMark status={rsmReleased ? 'confirmed' : 'estimate'} />
			{rsmReleased ? 'RSM/ASM has released their clearance' : 'Waiting for RSM/ASM to release their clearance'}
			{#if dist?.verification?.state === 'verified'} · distributor letter verified by {dist.verification.by}{/if}
		</p>
		{#if blocked}<p class="text-xs font-medium text-status-absent" role="alert">{blocked}</p>{/if}
		<ChecklistEditor {c} clearanceId="sales_admin" by="Sales Admin" />
		<ClearanceDecision label="Sales Admin clearance" blocker={releaseBlocker(c.clearances.find((t) => t.id === 'sales_admin'))} hideAmount disabled={c.closed || !rsmReleased} onrelease={release} />
	</div>
{/if}
