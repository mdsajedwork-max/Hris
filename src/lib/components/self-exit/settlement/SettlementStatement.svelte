<!-- Settlement statement: ring and net on top, the ledger that adds up to it, versions, and TA/DA claims.
	 Shows an estimate until HR publishes the Top Sheet, then the frozen version (FR-SET-07). -->
<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { ListInput } from '$lib/components/ui';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { autoPersist } from '$lib/data/self-exit/persist.svelte';
	import { amountInWords, money, plural } from '$lib/data/self-exit/format';
	import { expectedPaymentDate } from '$lib/data/self-exit/sla';
	import { formatDate } from '$lib/data/offboardingDates';
	import { estimateForRequest } from '$lib/data/self-exit/estimate';
	import type { Estimate, EstimateLine, ExitRequest } from '$lib/data/self-exit/types';
	import DotField from '../shared/DotField.svelte';
	import LedgerList, { type LedgerRow } from '../shared/LedgerList.svelte';
	import NetRing from '../shared/NetRing.svelte';
	import Section from '../shared/Section.svelte';
	import { EDGE_BOX } from '../shared/edge';

	/** Role screens pass the case they are reading; with none, the signed-in employee's own case is shown and its claims are editable */
	let { c }: { c?: ExitRequest } = $props();

	const req = $derived(c ?? x.current!);
	const est = $derived((req.topSheets.at(-1)?.estimate ?? estimateForRequest(req)) as Estimate);
	const sheet = $derived(req.topSheets.at(-1));
	const earlier = $derived(req.topSheets.slice(0, -1));
	const locked = $derived(!!sheet || req.closed);

	autoPersist(() => req.claims, () => {
		if (!c) x.persist();
	});

	const net = new Tween(0, { duration: typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450, easing: cubicOut });
	$effect(() => {
		net.target = Math.abs(est.net);
	});

	const toRow = (l: EstimateLine, swatch?: string): LedgerRow => ({
		id: l.id,
		label: l.label,
		amount: l.amount,
		hint: l.hint,
		note: l.notApplicable,
		flag: l.pending ? 'pending confirmation' : undefined,
		swatch
	});

	const OPACITY = [1, 0.75, 0.55, 0.4, 0.3, 0.22];
	const earnings = $derived(est.payable.filter((l) => !l.notApplicable));
	const arcs = $derived(earnings.map((l, i) => ({ label: l.label, amount: l.amount, opacity: OPACITY[Math.min(i, OPACITY.length - 1)] })));
	const payRows = $derived(est.payable.map((l) => toRow(l, l.notApplicable ? undefined : 'bg-primary')));
	const dedRows = $derived(est.deductions.map((l) => toRow(l, 'bg-status-late')));
	const kept = $derived(est.totalPayable > 0 ? Math.round((Math.max(est.net, 0) / est.totalPayable) * 100) : 0);
	const hasPending = $derived([...est.payable, ...est.deductions].some((l) => l.pending));
	const { years, months, days } = $derived(est.service);
</script>

<section class="overflow-hidden bg-surface {EDGE_BOX}" aria-label="Final settlement">
	<div class="relative overflow-hidden bg-[color-mix(in_srgb,var(--primary-soft)_55%,var(--bg-surface))] p-6">
		<DotField tone="blue" />
		<div class="relative z-10 flex flex-wrap items-center gap-x-8 gap-y-5">
			<NetRing {arcs} centre={est.recoverable ? '-' : `${kept}%`} caption={est.recoverable ? 'you owe' : 'of gross kept'} />

			<div class="min-w-[220px] flex-1">
				<p class="text-xs font-semibold text-text-secondary">
					{sheet ? `Settlement Top Sheet · Version ${sheet.version}` : 'Estimated net settlement'}
					{#if !sheet}<span class="ml-1.5 font-normal text-text-muted">Estimate</span>{/if}
				</p>
				{#if est.recoverable}
					<p class="mt-1 text-4xl font-extrabold leading-none text-status-late-text">{money(net.current)}</p>
					<p class="mt-1 text-xs text-text-muted">{amountInWords(est.net)}</p>
					<p class="mt-1 text-xs font-bold uppercase tracking-wide text-status-late-text">Recoverable</p>
					<p class="mt-3 text-xs text-text-secondary">Your dues are more than your settlement. Finance raises a recovery, and HR and GCPO decide on write-off or follow-up. No payment is made.</p>
				{:else}
					<p class="mt-1 text-4xl font-extrabold leading-none text-text-primary">{money(net.current)}</p>
					<p class="mt-1 text-xs text-text-muted">{amountInWords(est.net)}</p>
					<p class="mt-3 text-xs text-text-secondary">
						Expected around <span class="font-semibold text-text-primary">{formatDate(expectedPaymentDate(req.lastDay))}</span>.
						{sheet ? `Calculated on ${formatDate(sheet.calculatedOn)}, reference ${sheet.reference}.` : 'An estimate until HR publishes your Top Sheet.'}
					</p>
				{/if}
				<p class="mt-2 text-[11px] text-text-muted">
					Length of service {plural(years, 'year')}, {plural(months, 'month')}, {plural(days, 'day')}. Salary for {est.daysPayable} of {est.daysInMonth} days.
				</p>
			</div>
		</div>
	</div>

	<div class="grid border-t border-border-default md:grid-cols-2 md:divide-x md:divide-border-default">
		<LedgerList title="Earnings" rows={payRows} totals={[{ label: 'Total payable', amount: est.totalPayable }]} empty="No earnings yet." />
		<div class="border-t border-border-default md:border-t-0">
			<LedgerList
				title="Deductions"
				rows={dedRows}
				sign="-"
				totals={[
					{ label: 'Total deductions', amount: est.totalDeductions },
					{ label: est.recoverable ? 'Recoverable from you' : 'Net settlement', amount: Math.abs(est.net), tone: 'accent' }
				]}
				empty="No deductions."
			/>
		</div>
	</div>

	{#if hasPending}
		<p class="border-t border-border-default px-6 py-3 text-[11px] text-text-muted">Items marked pending confirmation use placeholder rules that HR and Finance have not confirmed yet.</p>
	{/if}

	{#if earlier.length}
		<div class="border-t border-border-default px-6 py-5">
			<Section title="Earlier versions" sub="HR recalculated your Top Sheet. The latest version applies.">
				<ul class="divide-y divide-border-default border-y border-border-default">
					{#each earlier as v (v.version)}
						<li class="py-3">
							<p class="text-sm font-semibold text-text-primary">Version {v.version} · {money(v.estimate.net)}</p>
							<p class="text-[11px] text-text-muted">{formatDate(v.calculatedOn)} · {v.reason}</p>
						</li>
					{/each}
				</ul>
			</Section>
			{#if sheet && sheet.version > 1}<p class="mt-2 text-xs text-text-secondary">Version {sheet.version}: {sheet.reason}</p>{/if}
		</div>
	{/if}

	{#if !c}
	<div class="border-t border-border-default bg-inset/40 px-6 py-5">
		<ListInput
			label="TA/DA and reimbursement claims"
			helperText={locked ? 'Your Top Sheet is published, so claims are closed.' : 'Add expenses the company still owes you. Finance confirms them, and they count under TA/DA.'}
			placeholder="Description"
			extraPlaceholder="Amount"
			extraType="number"
			addLabel="Add claim"
			disabled={locked}
			bind:value={req.claims}
		/>
	</div>
	{/if}
</section>
