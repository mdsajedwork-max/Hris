<!-- FRD step 7 (FR-SET-09): Accounts states each due head as lines, then releases the clearance -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Plus, X } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { releaseClearance } from '$lib/data/exit-cases/departmentActions';
	import { dueTotal, validateAccountsRelease } from '$lib/data/exit-cases/departmentValidation';
	import { CLEARANCE_MARK, CLEARANCE_TEXT, isReleased } from '$lib/data/self-exit/clearance';
	import { money } from '$lib/data/self-exit/format';
	import type { ClearanceResult } from '$lib/data/self-exit/lifecycle/exitTasks';
	import type { ExitRequest, FinanceHead, FinanceLine } from '$lib/data/self-exit/types';
	import ChecklistEditor from '$lib/components/exit-cases/ChecklistEditor.svelte';
	import ClearanceDecision from '$lib/components/exit-cases/ClearanceDecision.svelte';
	import { releaseBlocker } from '$lib/data/self-exit/clearance';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c }: { c: ExitRequest } = $props();

	const HEADS: { value: FinanceHead; label: string }[] = [
		{ value: 'salary', label: 'Salary' },
		{ value: 'advance', label: 'Advance' },
		{ value: 'loan', label: 'Loan' },
		{ value: 'tada', label: 'TA/DA' },
		{ value: 'others', label: 'Others' }
	];
	const field =
		'h-10 rounded-lg border border-border-default/70 bg-surface-alt px-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none';

	const task = $derived(c.clearances.find((t) => t.id === 'finance')!);
	let lines = $state<FinanceLine[]>(untrack(() => structuredClone($state.snapshot(c.clearances.find((t) => t.id === 'finance')?.lines ?? []))));
	let error = $state('');

	const due = $derived(dueTotal(lines));
	const payable = $derived(lines.filter((l) => l.direction === 'payable').reduce((s, l) => s + l.amount, 0));
	const add = () => lines.push({ head: 'advance', amount: 0, direction: 'due', comment: '' });

	function release(result: ClearanceResult) {
		// Dues stated means cleared with dues, whatever was picked first
		const status = result.status === 'cleared' && due > 0 ? 'dues' : result.status;
		error = validateAccountsRelease({ status, lines }).lines ?? '';
		if (error) return;
		const details = { lines: $state.snapshot(lines) as FinanceLine[] };
		if (status === 'dues') releaseClearance(c.ownerId, 'finance', { status: 'dues', amount: due, comment: result.status === 'dues' ? result.comment : 'Dues stated by Accounts', details });
		else if (status === 'rejected') releaseClearance(c.ownerId, 'finance', { status: 'rejected', comment: result.status === 'rejected' ? result.comment : '', details });
		else releaseClearance(c.ownerId, 'finance', { status: 'cleared', details });
	}
</script>

{#if isReleased(task) || task.status === 'rejected'}
	<div class="space-y-3 rounded-xl border border-border-default bg-surface p-5">
		<p class="flex items-center gap-1.5 text-sm font-semibold {task.status === 'rejected' ? 'text-status-absent-text' : 'text-status-present-text'}">
			<StatusMark status={CLEARANCE_MARK[task.status]} />{CLEARANCE_TEXT[task.status]}{task.duesAmount ? ` · ${money(task.duesAmount)}` : ''}
		</p>
		{#each task.lines ?? [] as l, i (i)}
			<p class="text-xs text-text-secondary">{HEADS.find((h) => h.value === l.head)?.label} · {l.direction === 'due' ? 'due from employee' : 'payable to employee'} · {money(l.amount)} · {l.comment}</p>
		{/each}
		{#if task.comment}<p class="text-xs text-text-secondary">{task.comment}</p>{/if}
		{#if task.status === 'rejected'}<p class="text-xs text-text-muted">Waiting for {c.profile.fullName} to respond.</p>{/if}
	</div>
	<div class="mt-4"><ChecklistEditor {c} clearanceId="finance" by="Accounts" /></div>
{:else}
	<div class="space-y-5">
		<div class="space-y-2">
			<p class="text-sm font-bold text-text-primary">Dues and payables</p>
			{#each lines as l, i (i)}
				<div class="grid items-center gap-2 md:grid-cols-[110px_150px_120px_1fr_36px]">
					<select class={field} bind:value={l.head} aria-label="Head">
						{#each HEADS as h (h.value)}<option value={h.value}>{h.label}</option>{/each}
					</select>
					<select class={field} bind:value={l.direction} aria-label="Direction">
						<option value="due">Due from employee</option>
						<option value="payable">Payable to employee</option>
					</select>
					<input class={field} type="number" min="0" placeholder="Amount" bind:value={l.amount} aria-label="Amount" />
					<input class={field} placeholder="Comment" bind:value={l.comment} aria-label="Comment" />
					<button type="button" class="flex h-10 w-9 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-text-primary" onclick={() => lines.splice(i, 1)} aria-label="Remove line"><X class="h-4 w-4" /></button>
				</div>
			{/each}
			<Button size="sm" variant="outline" onclick={add}>
				{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
				Add a line
			</Button>
			{#if lines.length}<p class="text-xs text-text-secondary">Due from the employee <span class="font-semibold text-text-primary">{money(due)}</span> · payable to the employee <span class="font-semibold text-text-primary">{money(payable)}</span></p>{/if}
			{#if error}<p class="text-xs font-medium text-status-absent" role="alert">{error}</p>{/if}
		</div>
		<ChecklistEditor {c} clearanceId="finance" by="Accounts" />
		<ClearanceDecision label="Accounts clearance" blocker={releaseBlocker(c.clearances.find((t) => t.id === 'finance'))} hideAmount disabled={c.closed} onrelease={release} />
	</div>
{/if}
