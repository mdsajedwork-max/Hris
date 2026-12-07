<!-- Withdraw confirmation, opened from "Withdraw request" at the end of the tracker's tab row. Before HR accepts the
	 employee withdraws at once; after that they can only ask HR (FR-RES-06). -->
<script lang="ts">
	import { Textarea } from '$lib/components/ui';
	import DecisionBar from '$lib/components/exit-cases/DecisionBar.svelte';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	const req = $derived(x.current!);
	let reason = $state('');
	const accepted = $derived(!!req.accepted);

	function confirm() {
		if (accepted) x.requestWithdrawal(reason);
		else x.withdraw();
		open = false;
		reason = '';
	}
</script>

{#if open && !req.closed && req.withdrawal?.state !== 'pending'}
	<div class="-mx-6 border-y border-status-absent/30 bg-status-absent/5 px-6 py-4">
		{#if req.withdrawal?.state === 'rejected'}
			<p class="mb-2 text-xs text-status-late-text">HR did not approve your earlier withdrawal request.</p>
		{/if}
		<p class="text-sm text-text-primary">
			{accepted ? 'HR has accepted your resignation, so HR must approve a withdrawal. Tell them why.' : 'Withdraw your resignation request? This stops the process.'}
		</p>
		{#if accepted}
			<div class="mt-3"><Textarea label="Reason" rows={2} bind:value={reason} /></div>
		{/if}
		<div class="mt-3">
			<DecisionBar
				size="sm"
				actions={[
					{ label: accepted ? 'Send to HR' : 'Yes, withdraw', danger: true, disabled: accepted && !reason.trim(), run: confirm },
					{ label: 'Keep my request', run: () => (open = false) }
				]}
			/>
		</div>
	</div>
{/if}
