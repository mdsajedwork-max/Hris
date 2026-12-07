<!-- FRD steps 9 to 11: the file moves through IAC, approvers and Finance; HR fixes and resubmits a returned file -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import { resubmit } from '$lib/data/exit-cases/hrActions';
	import { approve } from '$lib/data/exit-cases/approvalActions';
	import { stepFor } from '$lib/data/self-exit/lifecycle/lanes';
	import type { SlaItem } from '$lib/data/self-exit/sla';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ApprovalChain from '$lib/components/self-exit/settlement/ApprovalChain.svelte';

	let { c, plan }: { c: ExitRequest; plan: SlaItem[] } = $props();
	const held = $derived(c.approvals.find((a) => a.state === 'held'));
	// The Head of HR signs the shared step here; the CFO signs it in the Approval Desk
	const hrStep = $derived(stepFor(c, 'hr'));
</script>

{#if !c.approvals.length}
	<p class="text-sm text-text-muted">The approval chain starts when you publish the Top Sheet.</p>
{:else}
	<div class="space-y-5">
		{#if held}
			<div class="space-y-3 border-l-2 border-status-late py-1 pl-4">
				<p class="text-sm font-semibold text-text-primary">{held.heldBy ?? held.owner} {held.rejected ? 'rejected' : 'returned'} the file</p>
				<p class="text-xs text-text-secondary">{held.holdReason}</p>
				{#if held.rejected}
					<p class="text-xs text-text-muted">A rejected file needs a new Top Sheet version. Publish it in the Top Sheet step and the chain restarts.</p>
				{:else}
					<p class="text-xs text-text-muted">Fix it in the Top Sheet step if needed, then resubmit. The clock restarts.</p>
					<Button size="sm" onclick={() => resubmit(c.ownerId)}>Resubmit</Button>
				{/if}
			</div>
		{/if}
		{#if hrStep}
			<div class="space-y-2 rounded-xl border border-border-default bg-surface p-4">
				<p class="text-sm font-semibold text-text-primary">{hrStep.label}</p>
				<p class="text-xs text-text-muted">The step completes when both the Head of HR and the CFO have signed.</p>
				<Button size="sm" onclick={() => approve(c.ownerId, 'hr')}>Sign as Head of HR</Button>
			</div>
		{/if}
		<ApprovalChain req={c} {plan} />
	</div>
{/if}
