<!-- FRD step 8: prepare the Top Sheet from the system estimate, adjust heads, add manual lines, publish a version (FR-SET) -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button, FileInput, Input, Select, Textarea } from '$lib/components/ui';
	import { previewEstimate, publish } from '$lib/data/exit-cases/hrActions';
	import { topSheetBlockers } from '$lib/data/exit-cases/hrValidation';
	import { formatDate } from '$lib/data/offboardingDates';
	import { bankComplete } from '$lib/data/self-exit/profile';
	import { amountInWords, money } from '$lib/data/self-exit/format';
	import { attachmentError } from '$lib/data/self-exit/attachments';
	import { emptyDraft, validateManualLine, type ManualLine, type TopSheetDraft } from '$lib/data/self-exit/topsheet';
	import { estimateForRequest } from '$lib/data/self-exit/estimate';
	import type { EstimateLine, ExitRequest, FileMeta, PaymentType } from '$lib/data/self-exit/types';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import Section from '$lib/components/self-exit/shared/Section.svelte';

	let { c }: { c: ExitRequest } = $props();

	let draft = $state<TopSheetDraft>(emptyDraft());
	let paymentType = $state<PaymentType>(untrack(() => c.paymentType));
	let reason = $state('');
	let reasonError = $state('');
	let blocked = $state<string[]>([]);

	// New manual line form
	let kind = $state<'earning' | 'deduction'>('earning');
	let label = $state('');
	let amount = $state<string | number>('');
	let why = $state('');
	let attachment = $state<FileMeta | null>(null);
	let lineErrors = $state<{ label?: string; amount?: string; reason?: string; attachment?: string }>({});

	const base = $derived(estimateForRequest(c));
	const result = $derived(previewEstimate(c.ownerId, draft) ?? base);
	const latest = $derived(c.topSheets.at(-1));
	const blockers = $derived(c.topSheets.length ? [] : topSheetBlockers(c));
	const version = $derived(c.topSheets.length + 1);

	const inputClass =
		'h-10 w-32 rounded-lg border border-border-default/70 bg-surface-alt px-3 text-right text-sm text-text-primary outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none';

	const shown = (l: EstimateLine) => draft.overrides[l.id] ?? l.amount;
	function setOverride(l: EstimateLine, v: string) {
		if (v === '' || Number(v) === l.amount) delete draft.overrides[l.id];
		else draft.overrides[l.id] = Number(v);
	}

	function addLine() {
		const line: Partial<ManualLine> = { kind, label, amount: Number(amount), reason: why, attachment };
		lineErrors = validateManualLine(line);
		if (Object.keys(lineErrors).length) return;
		draft.manual.push({ id: `manual-${draft.manual.length + 1}-${Date.now()}`, ...(line as Omit<ManualLine, 'id'>) });
		label = '';
		amount = '';
		why = '';
		attachment = null;
	}

	function submit() {
		reasonError = '';
		if (c.topSheets.length && !reason.trim()) return (reasonError = 'A reason for the recalculation is required.');
		blocked = publish(c.ownerId, reason.trim() || 'Initial calculation', $state.snapshot(draft) as TopSheetDraft, paymentType);
		if (!blocked.length) {
			draft = emptyDraft();
			reason = '';
		}
	}

	const editable = (lines: EstimateLine[]) => lines.filter((l) => !l.notApplicable && !l.manual);
</script>

{#if blockers.length}
	<div class="space-y-2">
		<p class="text-sm text-text-secondary">The Top Sheet cannot be published yet.</p>
		<ul class="list-inside list-disc text-xs text-text-muted">{#each blockers as b (b)}<li>{b}</li>{/each}</ul>
	</div>
{:else}
	<div class="space-y-8">
		<p class="text-xs text-text-secondary">
			{latest ? `Version ${latest.version} was published ${formatDate(latest.calculatedOn)}. Changes below create version ${version}.` : 'Start from the system estimate, adjust where needed, then publish version 1.'}
		</p>

		<CellGrid cols="md:grid-cols-2">
			{#each [{ title: 'Payable', lines: editable(base.payable) }, { title: 'Deductions', lines: editable(base.deductions) }] as col (col.title)}
				<div class="bg-surface">
					<p class="border-b border-border-default bg-inset px-5 py-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">{col.title}</p>
					{#each col.lines as l (l.id)}
						<div class="flex items-center justify-between gap-3 border-b border-border-default px-5 py-2.5 last:border-b-0">
							<span class="text-sm text-text-secondary">{l.label}{#if draft.overrides[l.id] !== undefined}<span class="ml-1.5 text-[11px] text-status-late-text">adjusted</span>{/if}</span>
							<input class={inputClass} type="number" min="0" value={shown(l)} aria-label="{l.label} amount" oninput={(e) => setOverride(l, e.currentTarget.value)} />
						</div>
					{:else}
						<p class="px-5 py-3 text-xs text-text-muted">None.</p>
					{/each}
				</div>
			{/each}
		</CellGrid>

		{#if draft.manual.length}
			<Section title="Manual lines">
				<CellGrid as="ul" cols="sm:grid-cols-2">
					{#each draft.manual as m, i (m.id)}
						<li class="bg-surface p-4">
							<div class="flex items-start justify-between gap-2">
								<p class="text-sm font-semibold text-text-primary">{m.label} · {m.kind === 'deduction' ? '-' : ''}{money(m.amount)}</p>
								<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => draft.manual.splice(i, 1)}>Remove</button>
							</div>
							<p class="text-[11px] text-text-muted">{m.reason} · {m.attachment?.name}</p>
						</li>
					{/each}
				</CellGrid>
			</Section>
		{/if}

		<Section title="Add a manual line" sub="A reason and a supporting document are required.">
			<div class="grid items-start gap-4 md:grid-cols-2">
				<Select label="Type" options={[{ value: 'earning', label: 'Payable' }, { value: 'deduction', label: 'Deduction' }]} bind:value={kind} />
				<Input label="Name" bind:value={label} error={lineErrors.label} />
				<Input label="Amount (৳)" type="number" min="1" bind:value={amount} error={lineErrors.amount} />
				<Textarea label="Reason" rows={2} bind:value={why} error={lineErrors.reason} />
				<FileInput label="Supporting document" validate={attachmentError} bind:value={attachment} error={lineErrors.attachment} />
				<div class="self-end"><Button variant="outline" onclick={addLine}>Add line</Button></div>
			</div>
		</Section>

		<div class="grid items-start gap-5 md:grid-cols-2">
			<Select label="Payment type" options={[{ value: 'Online', label: 'Online' }, { value: 'Cheque', label: 'Cheque' }]} bind:value={paymentType} />
			<div class="rounded-xl border border-border-default bg-surface p-4">
				<p class="text-xs text-text-muted">{result.recoverable ? 'Recoverable from the employee' : 'Net payable'}</p>
				<p class="mt-0.5 text-2xl font-extrabold {result.recoverable ? 'text-status-late-text' : 'text-text-primary'}">{money(Math.abs(result.net))}</p>
				<p class="text-[11px] text-text-muted">{amountInWords(result.net)}</p>
			</div>
		</div>
		{#if paymentType === 'Online' && !bankComplete(c.profile)}
			<p class="border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">Bank details are incomplete. Online payment needs bank name, branch and account number: ask the employee or switch to Cheque.</p>
		{/if}

		<div class="max-w-xl space-y-3">
			<Textarea label={c.topSheets.length ? 'Reason for the recalculation' : 'Note (optional)'} rows={2} bind:value={reason} error={reasonError} />
			<Button size="lg" disabled={paymentType === 'Online' && !bankComplete(c.profile)} onclick={submit}>Publish version {version}</Button>
			{#if blocked.length}<p class="text-xs text-status-absent-text">{blocked.join('. ')}.</p>{/if}
		</div>

		{#if c.topSheets.length > 0}
			<Section title="Versions">
				<CellGrid as="ul" cols="sm:grid-cols-2 xl:grid-cols-3">
					{#each [...c.topSheets].reverse() as v (v.version)}
						<li class="bg-surface p-4">
							<p class="text-sm font-semibold text-text-primary">Version {v.version} · {money(v.estimate.net)}</p>
							<p class="text-[11px] text-text-muted">{formatDate(v.calculatedOn)} · {v.reason}</p>
						</li>
					{/each}
				</CellGrid>
			</Section>
		{/if}
	</div>
{/if}
