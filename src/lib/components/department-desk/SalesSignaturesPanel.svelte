<!-- FRD step 2 (Sales): Sales Admin records the Unit Director and Sales Head signatures, then sends the original to HR -->
<script lang="ts">
	import { Button, Input } from '$lib/components/ui';
	import { sendToHr, signSales } from '$lib/data/exit-cases/salesActions';
	import { formatDate } from '$lib/data/offboardingDates';
	import { SIGNER_LABEL, type SalesSigner } from '$lib/data/self-exit/lifecycle/routing';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c }: { c: ExitRequest } = $props();

	const SIGNERS: SalesSigner[] = ['unitDirector', 'salesHead'];
	const sigs = $derived(c.routing?.signatures ?? {});
	const outstanding = $derived(SIGNERS.filter((s) => !sigs[s]).length);
	let names = $state<Record<SalesSigner, string>>({ unitDirector: '', salesHead: '' });
	let error = $state('');

	function send() {
		error = sendToHr(c.ownerId) ?? '';
	}
</script>

<div class="space-y-5">
	<p class="text-xs text-text-secondary">
		Sent by {c.routing?.by} on {formatDate(c.routing?.at)}. The original needs two signatures before it goes to HR.{c.routing?.note ? ` Note: ${c.routing.note}` : ''}
	</p>

	<div class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default sm:grid-cols-2">
		{#each SIGNERS as s (s)}
			<div class="space-y-3 bg-surface p-5">
				<p class="text-sm font-bold text-text-primary">{SIGNER_LABEL[s]}</p>
				{#if sigs[s]}
					<p class="flex items-center gap-1.5 text-xs font-semibold text-status-present-text"><StatusMark status="confirmed" />Signed by {sigs[s]!.by}, {formatDate(sigs[s]!.at)}</p>
				{:else}
					<Input label="Name of signer" bind:value={names[s]} />
					<Button size="sm" variant="outline" disabled={!names[s].trim()} onclick={() => signSales(c.ownerId, s, names[s])}>Record signature</Button>
				{/if}
			</div>
		{/each}
	</div>

	<div class="space-y-2">
		<Button size="lg" onclick={send}>Send to HR</Button>
		{#if outstanding}<p class="text-xs text-text-muted">{outstanding} signature{outstanding === 1 ? '' : 's'} still needed.</p>{/if}
		{#if error}<p class="text-xs font-medium text-status-absent" role="alert">{error}</p>{/if}
	</div>
</div>
