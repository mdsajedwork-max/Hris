<script lang="ts">
	import { untrack } from 'svelte';
	import { CheckCircle2, AlertTriangle } from '@lucide/svelte';
	import type { PaymentRecord, SeparationRecord } from '$lib/data/offboardingMockData';
	import { defaultPayee } from '$lib/data/offboardingLifecycle';
	import { formatDateTime } from '$lib/data/offboardingDates';

	interface Props {
		record: SeparationRecord;
		readonly: boolean;
		onConfirm: (p: Omit<PaymentRecord, 'at' | 'recovery'>) => void;
	}

	let { record, readonly, onConfirm }: Props = $props();

	let net = $derived(record.settlement.netPayable);
	let recovery = $derived(net < 0);
	let death = $derived(record.separationType === 'Death');

	let mode = $state<'Cheque' | 'Online'>('Cheque');
	let payee = $state('');
	let reference = $state('');
	let amount = $state<number | ''>('');

	// Reset the form for each case
	$effect(() => {
		record.enroll;
		untrack(() => {
			payee = defaultPayee(record);
			reference = '';
			amount = Math.abs(record.settlement.netPayable);
			mode = 'Cheque';
		});
	});

	const fmt = (v: number) => '৳ ' + Math.round(v).toLocaleString('en-IN');
	const field =
		'w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary outline-none focus:ring-2 focus:ring-primary/30';
</script>

{#if record.payment}
	<div class="rounded-lg border border-status-present/30 bg-status-present-bg/30 px-3 py-2.5 flex items-start gap-2.5">
		<CheckCircle2 class="w-4 h-4 text-status-present-text shrink-0 mt-0.5" />
		<div class="text-xs">
			<p class="font-bold text-text-primary">
				{record.payment.recovery ? 'Recovered' : record.payment.mode} · {fmt(record.payment.amount)} · {record.payment.recovery ? 'from' : 'to'} {record.payment.payee}
			</p>
			<p class="text-[11px] text-text-muted">Ref {record.payment.reference} · {formatDateTime(record.payment.at)}</p>
		</div>
	</div>
{:else}
	<div class="space-y-3">
		{#if recovery}
			<p class="flex items-center gap-2 text-xs font-semibold text-status-absent-text">
				<AlertTriangle class="w-4 h-4 shrink-0" />
				Deductions exceed earnings: record the {fmt(-net)} recovered from the employee.
			</p>
		{/if}
		<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
			{#if !recovery}
				<label class="block">
					<span class="block text-[11px] font-bold text-text-primary mb-1">Payment mode <span class="text-status-absent-text">*</span></span>
					<select class="{field} cursor-pointer" bind:value={mode} disabled={readonly}>
						<option value="Cheque">Cheque (one-to-one)</option>
						<option value="Online">Online transfer</option>
					</select>
				</label>
			{/if}
			<label class="block">
				<span class="block text-[11px] font-bold text-text-primary mb-1">
					{recovery ? 'Received from' : death ? 'Payee (nominee / legal heir)' : 'Payee'} <span class="text-status-absent-text">*</span>
				</span>
				<input class={field} bind:value={payee} disabled={readonly} />
			</label>
			<label class="block">
				<span class="block text-[11px] font-bold text-text-primary mb-1">
					{recovery ? 'Recovery receipt reference' : mode === 'Cheque' ? 'Cheque number' : 'Transaction reference'} <span class="text-status-absent-text">*</span>
				</span>
				<input class="{field} tabular-nums" bind:value={reference} disabled={readonly} />
			</label>
			<label class="block">
				<span class="block text-[11px] font-bold text-text-primary mb-1">
					Amount (must equal approved {recovery ? 'recoverable' : 'net payable'}: {fmt(Math.abs(net))}) <span class="text-status-absent-text">*</span>
				</span>
				<input type="number" min="0" class="{field} tabular-nums" bind:value={amount} disabled={readonly} />
			</label>
		</div>
		{#if !readonly}
			<div class="flex items-center justify-between gap-3">
				<p class="text-[11px] text-text-muted">
					{#if !recovery}To {record.bankName} · A/C {record.bankAccountNo}{/if}
				</p>
				<button
					type="button"
					onclick={() => onConfirm({ mode: recovery ? 'Cheque' : mode, payee, reference, amount: Number(amount) })}
					class="h-9 px-4 rounded-lg bg-status-present hover:opacity-95 text-white text-xs font-bold cursor-pointer shadow-xs"
				>
					{recovery ? 'Confirm recovery' : 'Confirm payment'}
				</button>
			</div>
		{/if}
	</div>
{/if}
