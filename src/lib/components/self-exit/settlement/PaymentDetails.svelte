<!-- How and where the settlement is paid: type, masked bank details or cheque, and the reference once paid (FR-SET-08, FR-APR-05) -->
<script lang="ts">
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { bankComplete } from '$lib/data/self-exit/profile';
	import { maskAccount, money } from '$lib/data/self-exit/format';
	import { formatDate } from '$lib/data/offboardingDates';
	import { EDGE_GRID } from '../shared/edge';
	import Section from '../shared/Section.svelte';

	const req = $derived(x.current!);
	const bank = $derived(req.profile.bank);
	const online = $derived(req.paymentType === 'Online');
	const complete = $derived(bankComplete(req.profile));
	const owes = $derived((x.estimate?.net ?? 0) < 0);

	const cells = $derived.by(() => {
		const out: [string, string][] = [['Payment type', req.paymentType]];
		if (online && complete) out.push(['Bank', `${bank.bankName}, ${bank.branch}`], ['Account', maskAccount(bank.accountNo)]);
		if (!online) out.push(['Collect from', 'Accounts & Finance, with your ID card']);
		if (req.payment) out.push(['Reference', req.payment.reference], ['Paid on', formatDate(req.payment.paidOn)], ['Amount', money(req.payment.amount)]);
		return out;
	});
</script>

<Section title="Payment details" sub={owes ? 'No payment is made on a recoverable case.' : req.payment ? 'Your settlement has been paid.' : 'Finance pays after the approvals.'}>
	{#if !owes}
		<dl class="{EDGE_GRID} sm:grid-cols-3">
			{#each cells as [label, value] (label)}
				<div class="bg-surface px-6 py-4">
					<dt class="text-xs text-text-muted">{label}</dt>
					<dd class="mt-0.5 text-sm font-semibold text-text-primary">{value}</dd>
				</div>
			{/each}
		</dl>
		{#if online && !complete}
			<p class="mt-2 border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">Your bank details are incomplete. Please contact HR so Finance can pay you online.</p>
		{/if}
	{/if}
</Section>
