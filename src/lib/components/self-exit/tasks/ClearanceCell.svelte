<!-- One department's clearance: status, due date, dues, reason and the employee's response when rejected -->
<script lang="ts">
	import { Check } from '@lucide/svelte';
	import { Button, FileInput, Textarea } from '$lib/components/ui';
	import type { FileMeta } from '$lib/components/ui';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { CLEARANCE_MARK, CLEARANCE_TEXT } from '$lib/data/self-exit/clearance';
	import { CLEARANCE_CATALOG, LETTER_LIMITS } from '$lib/data/self-exit/config';
	import { attachmentError } from '$lib/data/self-exit/attachments';
	import { money } from '$lib/data/self-exit/format';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { ClearanceTask } from '$lib/data/self-exit/types';
	import DotField from '../shared/DotField.svelte';
	import StatusMark from '../shared/StatusMark.svelte';

	interface Props {
		task: ClearanceTask;
		due?: string;
		overdue?: boolean;
		/** Role screens show the cell without the employee's reply and upload controls */
		readonly?: boolean;
		/** Days the clearance has been open, shown on role screens */
		age?: number;
	}
	let { task, due, overdue = false, readonly = false, age = 0 }: Props = $props();

	const mark = $derived(CLEARANCE_MARK[task.status]);
	const cleared = $derived(task.status === 'cleared' || task.status === 'dues');
	const acceptsLetter = $derived(CLEARANCE_CATALOG.find((d) => d.id === task.id)?.acceptsLetter);
	const statusTone = $derived(
		cleared && task.status === 'cleared' ? 'font-semibold text-status-present-text' : task.status === 'dues' ? 'font-semibold text-status-late-text' : task.status === 'rejected' ? 'font-semibold text-status-absent-text' : 'text-text-muted'
	);

	let reply = $state('');

	function send() {
		x.resolveClearance(task.id, reply);
		reply = '';
	}
	function attach(file: FileMeta | null) {
		if (file) x.attachDistributorLetter(file);
	}
</script>

<li
	class="relative overflow-hidden p-5 transition-colors duration-500 {cleared ? 'bg-[color-mix(in_srgb,var(--status-present-bg)_40%,var(--bg-surface))]' : 'bg-surface'} {task.status === 'rejected' ? 'border-l-2 border-status-absent' : ''}"
>
	{#if cleared}
		<DotField tone="green" />
		<Check class="pointer-events-none absolute -bottom-2 right-2 h-16 w-16 text-status-present/20" strokeWidth={3} aria-hidden="true" />
	{/if}
	<div class="relative">
		<p class="text-sm font-bold {task.status === 'waiting' ? 'text-text-secondary' : 'text-text-primary'}">{task.label}</p>
		<p class="text-[11px] text-text-muted">{task.owner}</p>
		<p class="mt-2 flex items-center gap-1.5 text-xs {statusTone}">
			<StatusMark status={mark} />{CLEARANCE_TEXT[task.status]}{task.duesAmount ? ` · ${money(task.duesAmount)}` : ''}
		</p>
		{#if due && !cleared}
			<p class="mt-1 text-[11px] {overdue && !cleared ? 'font-semibold text-status-absent-text' : 'text-text-muted'}">{overdue && !cleared ? 'Overdue, was due' : 'Due'} {formatDate(due)}</p>
		{/if}
		{#if age > 0 && !cleared}<p class="mt-1 text-[11px] text-text-muted">Open for {age} day{age === 1 ? '' : 's'}</p>{/if}
		{#if task.comment && task.status !== 'progress'}<p class="mt-1.5 text-xs text-text-secondary">{task.comment}</p>{/if}
		{#if task.verification?.state === 'verified'}
			<p class="mt-1 text-[11px] text-status-present-text">Letter verified by {task.verification.by}, {formatDate(task.verification.at)}</p>
		{/if}
		{#each task.lines ?? [] as l, i (i)}
			<p class="mt-1 text-[11px] text-text-secondary">{l.head === 'tada' ? 'TA/DA' : l.head[0].toUpperCase() + l.head.slice(1)} {l.direction === 'due' ? 'due' : 'payable'} {money(l.amount)}{l.comment ? `: ${l.comment}` : ''}</p>
		{/each}
		{#if task.items?.length}
			<p class="mt-1 text-[11px] text-text-secondary">{task.items.filter((i) => i.done).length} of {task.items.length} checklist items done</p>
		{/if}

		{#if task.status === 'rejected' && !readonly}
			<div class="mt-3 space-y-2">
				<Textarea rows={2} placeholder="Tell {task.label} what you did" aria-label="Response to {task.label}" bind:value={reply} />
				<Button size="sm" variant="outline" disabled={!reply.trim()} onclick={send}>Send response</Button>
			</div>
		{/if}

		{#if acceptsLetter && !readonly}
			<div class="mt-3">
				<FileInput
					label="Distributor clearance letter"
					accept={LETTER_LIMITS.accept}
					validate={attachmentError}
					buttonLabel="Upload letter"
					helperText={task.letter ? 'RSM or ASM verifies it, then Sales Admin.' : 'On the distributor letterhead.'}
					disabled={cleared}
					bind:value={() => task.letter ?? null, attach}
				/>
			</div>
		{/if}
	</div>
</li>
