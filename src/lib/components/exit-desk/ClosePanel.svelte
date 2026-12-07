<!-- FRD step 12: close the case after payment: mark inactive, release letter, archive, certificate request -->
<script lang="ts">
	import { Button, Checkbox } from '$lib/components/ui';
	import { close, closing, decideRecovery, issueCertificate } from '$lib/data/exit-cases/hrActions';
	import { CLOSING_ITEMS, closingDone } from '$lib/data/exit-cases/hrValidation';
	import { formatDate } from '$lib/data/offboardingDates';
	import { money } from '$lib/data/self-exit/format';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c }: { c: ExitRequest } = $props();

	const net = $derived(c.topSheets.at(-1)?.estimate.net ?? 0);
	const recoverable = $derived(net < 0);
	const paid = $derived(c.approvals.find((a) => a.id === 'payment')?.state === 'done');
	const ready = $derived(c.stage === 6 && paid);
</script>

{#if c.closed && !c.withdrawn}
	<div class="space-y-3">
		<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text"><StatusMark status="confirmed" />Closed {formatDate(c.closedAt)}</p>
		{#if c.certificateRequested}
			{#if c.certificateIssued}
				<p class="text-xs text-text-secondary">Experience certificate issued.</p>
			{:else}
				<div class="flex items-center gap-3">
					<p class="text-xs text-text-secondary">The employee requested an experience certificate.</p>
					<Button size="sm" onclick={() => issueCertificate(c.ownerId)}>Issue certificate</Button>
				</div>
			{/if}
		{/if}
	</div>
{:else if !ready}
	<p class="text-sm text-text-muted">Closing opens after Finance records the payment.</p>
{:else}
	<div class="space-y-6">
		{#if recoverable}
			<div class="space-y-3 border-l-2 border-status-late py-1 pl-4">
				<p class="text-sm font-semibold text-text-primary">Recoverable: {money(-net)} is owed by the employee</p>
				<p class="text-xs text-text-secondary">Finance raises the recovery. Head of HR and GCPO decide on write-off or follow-up.</p>
				{#if c.recovery}
					<p class="text-xs font-semibold text-text-primary">Decision: {c.recovery.decision === 'writeOff' ? 'Written off' : 'Follow up'}</p>
				{:else}
					<div class="flex gap-2">
						<Button size="sm" variant="outline" onclick={() => decideRecovery(c.ownerId, 'writeOff')}>Write off</Button>
						<Button size="sm" variant="outline" onclick={() => decideRecovery(c.ownerId, 'followUp')}>Follow up</Button>
					</div>
				{/if}
			</div>
		{/if}

		<div class="space-y-3">
			{#each CLOSING_ITEMS as item (item.id)}
				<Checkbox label={item.label} bind:checked={() => !!c.closing?.[item.id], (v) => closing(c.ownerId, item.id, v)} />
			{/each}
		</div>
		<Button size="lg" disabled={!closingDone(c) || (recoverable && !c.recovery)} onclick={() => close(c.ownerId)}>Close case</Button>
	</div>
{/if}
