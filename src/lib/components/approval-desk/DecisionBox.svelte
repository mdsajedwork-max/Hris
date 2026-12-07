<!-- The one decision a lane makes on a file: approve (or acknowledge / instruct), return to HR with a comment, or reject with a reason -->
<script lang="ts">
	import { Textarea } from '$lib/components/ui';
	import DecisionBar from '$lib/components/exit-cases/DecisionBar.svelte';
	import { approve, reject, returnToHr } from '$lib/data/exit-cases/approvalActions';
	import { ROLE_LABEL, type Role } from '$lib/data/exit-cases/roles';
	import { stepFor } from '$lib/data/self-exit/lifecycle/lanes';
	import type { ExitRequest } from '$lib/data/self-exit/types';

	let { c, role }: { c: ExitRequest; role: Role } = $props();

	/** What approving means for each step */
	const APPROVE_LABEL: Record<string, string> = {
		billing: 'Confirm billing',
		iac: 'Approve the review',
		headIac: 'Acknowledge and route',
		headHrCfo: 'Acknowledge',
		gcpo: 'Give the payment instruction'
	};

	const step = $derived(stepFor(c, role));
	let text = $state('');
	let error = $state('');

	function run(action: 'approve' | 'return' | 'reject') {
		error =
			(action === 'approve' ? approve(c.ownerId, role) : action === 'return' ? returnToHr(c.ownerId, role, text) : reject(c.ownerId, role, text)) ?? '';
		if (!error) text = '';
	}
</script>

{#if step}
	<section class="-mx-6 space-y-4 border-y border-border-default bg-surface px-6 py-5" aria-label="Your decision">
		<div>
			<p class="text-sm font-bold text-text-primary">{step.label}</p>
			<p class="text-xs text-text-muted">Your decision as {ROLE_LABEL[role]}. A comment is needed to return or reject.</p>
		</div>
		<Textarea label="Comment or reason (needed to return or reject)" rows={3} bind:value={text} />
		{#if error}<p class="text-xs font-medium text-status-absent" role="alert">{error}</p>{/if}
		<DecisionBar
			actions={[
				{ label: APPROVE_LABEL[step.id] ?? 'Approve', run: () => run('approve') },
				{ label: 'Return to HR', run: () => run('return') },
				{ label: 'Reject', danger: true, confirm: 'Reject this file? HR is told with your reason.', run: () => run('reject') }
			]}
		/>
	</section>
{:else}
	<p class="text-sm text-text-muted">Nothing is waiting for {ROLE_LABEL[role]} on this file.</p>
{/if}
