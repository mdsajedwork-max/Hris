<!-- FRD step 11 (FR-APR-05): Accounts records the payment after GCPO's instruction. A negative net is a recovery, not a payment. -->
<script lang="ts">
	import { Button, Input } from '$lib/components/ui';
	import { raiseRecoveryFor, recordPayment } from '$lib/data/exit-cases/departmentActions';
	import { validatePayment } from '$lib/data/exit-cases/departmentValidation';
	import { readyToPay } from '$lib/data/exit-cases/departmentQueue';
	import { formatDate } from '$lib/data/offboardingDates';
	import { estimateForRequest } from '$lib/data/self-exit/estimate';
	import { amountInWords, maskAccount, money } from '$lib/data/self-exit/format';
	import { bankComplete } from '$lib/data/self-exit/profile';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';
	import { untrack } from 'svelte';

	let { c, today }: { c: ExitRequest; today: string } = $props();

	const net = $derived(c.topSheets.at(-1)?.estimate.net ?? estimateForRequest(c).net);
	const online = $derived(c.paymentType === 'Online');
	const bankOk = $derived(bankComplete(c.profile));
	const ready = $derived(readyToPay(c));

	let reference = $state('');
	let paidOn = $state(untrack(() => today));
	let amount = $state<string | number>('');
	let errors = $state<{ reference?: string; amount?: string; bank?: string }>({});
	const amountValue = $derived(amount === '' ? net : Number(amount));

	function record() {
		errors = validatePayment({ reference, amount: amountValue, type: c.paymentType, bankOk });
		if (errors.reference || errors.amount || errors.bank) return;
		recordPayment(c.ownerId, { reference, paidOn, amount: amountValue });
	}

	const facts = $derived<[string, string][]>([
		['Net payable', net < 0 ? `Recoverable ${money(-net)}` : money(net)],
		['Payment type', c.paymentType],
		...(online ? ([['Bank', bankOk ? `${c.profile.bank.bankName}, ${c.profile.bank.branch}` : 'Incomplete'], ['Account', bankOk ? maskAccount(c.profile.bank.accountNo) : 'Not available']] as [string, string][]) : ([['Collect from', 'Accounts, with ID card']] as [string, string][]))
	]);
</script>

<div class="space-y-5">
	<CellGrid as="dl" cols="sm:grid-cols-2 xl:grid-cols-4">
		{#each facts as [label, value] (label)}
			<div class="bg-surface p-4">
				<dt class="text-xs text-text-muted">{label}</dt>
				<dd class="mt-0.5 text-sm font-semibold text-text-primary">{value}</dd>
			</div>
		{/each}
	</CellGrid>

	{#if c.payment}
		<div class="space-y-1 rounded-xl border border-border-default bg-surface p-5">
			<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text"><StatusMark status="confirmed" />Paid {formatDate(c.payment.paidOn)}</p>
			<p class="text-xs text-text-secondary">{c.payment.type} · {c.payment.reference} · {money(c.payment.amount)}</p>
			<p class="text-[11px] text-text-muted">The employee has been told. HR closes the case.</p>
		</div>
	{:else if c.approvals.find((a) => a.id === 'payment')?.state === 'done'}
		<p class="text-sm text-text-secondary">A recovery of {money(-net)} was raised. HR and GCPO decide on write-off or follow-up.</p>
	{:else if !ready}
		<p class="text-sm text-text-muted">Payment opens after GCPO gives the payment instruction.</p>
	{:else if net < 0}
		<div class="space-y-3 border-l-2 border-status-late py-1 pl-4">
			<p class="text-sm font-semibold text-text-primary">Recoverable: {money(-net)} is owed by the employee</p>
			<p class="text-xs text-text-secondary">No payment is made. Raise the recovery and HR and GCPO decide on write-off or follow-up.</p>
			<Button onclick={() => raiseRecoveryFor(c.ownerId)}>Raise recovery</Button>
		</div>
	{:else}
		<div class="grid items-start gap-4 md:grid-cols-3">
			<Input label={online ? 'Transaction ID' : 'Cheque number'} required bind:value={reference} error={errors.reference} />
			<Input label="Payment date" type="date" required bind:value={paidOn} />
			<Input label="Amount (৳)" type="number" min="1" value={amount === '' ? net : amount} oninput={(e) => (amount = e.currentTarget.value)} error={errors.amount} helperText={amountInWords(amountValue)} />
		</div>
		{#if errors.bank || (online && !bankOk)}
			<p class="border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">{errors.bank ?? 'Bank details are incomplete. Ask HR to complete them, or switch to a cheque.'}</p>
		{/if}
		<Button size="lg" disabled={online && !bankOk} onclick={record}>Record payment</Button>
	{/if}
</div>
