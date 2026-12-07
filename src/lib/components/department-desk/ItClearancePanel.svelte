<!-- FRD step 6 (FR-CLR-07): IT works its checklist (access revoked and the rest), records any gadget damage, then releases -->
<script lang="ts">
	import { Input } from '$lib/components/ui';
	import { releaseClearance } from '$lib/data/exit-cases/departmentActions';
	import { validateItRelease } from '$lib/data/exit-cases/departmentValidation';
	import { CLEARANCE_MARK, CLEARANCE_TEXT, isReleased, releaseBlocker } from '$lib/data/self-exit/clearance';
	import { money } from '$lib/data/self-exit/format';
	import type { ClearanceResult } from '$lib/data/self-exit/lifecycle/exitTasks';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ChecklistEditor from '$lib/components/exit-cases/ChecklistEditor.svelte';
	import ClearanceDecision from '$lib/components/exit-cases/ClearanceDecision.svelte';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c }: { c: ExitRequest } = $props();

	const task = $derived(c.clearances.find((t) => t.id === 'it')!);
	let damage = $state<string | number>('');
	let errors = $state<{ damage?: string }>({});

	function release(result: ClearanceResult) {
		const n = Number(damage) || 0;
		// Damage means the employee owes it, so a plain "cleared" becomes cleared with dues
		const status = result.status === 'cleared' && n > 0 ? 'dues' : result.status;
		errors = validateItRelease({ status, damage: n });
		if (errors.damage) return;
		const details = { damageValue: n || undefined };
		if (status === 'dues') releaseClearance(c.ownerId, 'it', { status: 'dues', amount: n, comment: result.status === 'dues' ? result.comment : 'Gadget damage', details });
		else if (status === 'rejected') releaseClearance(c.ownerId, 'it', { status: 'rejected', comment: result.status === 'rejected' ? result.comment : '', details });
		else releaseClearance(c.ownerId, 'it', { status: 'cleared', details });
	}
</script>

{#if isReleased(task) || task.status === 'rejected'}
	<div class="space-y-3 rounded-xl border border-border-default bg-surface p-5">
		<p class="flex items-center gap-1.5 text-sm font-semibold {task.status === 'rejected' ? 'text-status-absent-text' : 'text-status-present-text'}">
			<StatusMark status={CLEARANCE_MARK[task.status]} />{CLEARANCE_TEXT[task.status]}{task.duesAmount ? ` · ${money(task.duesAmount)}` : ''}
		</p>
		{#if task.comment}<p class="text-xs text-text-secondary">{task.comment}</p>{/if}
		{#if task.status === 'rejected'}<p class="text-xs text-text-muted">Waiting for {c.profile.fullName} to respond.</p>{/if}
		<ChecklistEditor {c} clearanceId="it" by="IT" />
	</div>
{:else}
	<div class="space-y-5">
		<ChecklistEditor {c} clearanceId="it" by="IT" />
		<div class="max-w-xs">
			<Input label="Gadget damage value (৳, optional)" type="number" min="0" bind:value={damage} error={errors.damage} helperText="Becomes a deduction in the settlement." />
		</div>
		<ClearanceDecision label="IT clearance" hideAmount blocker={releaseBlocker(task)} disabled={c.closed} onrelease={release} />
	</div>
{/if}
