<script lang="ts">
	import { untrack } from 'svelte';
	import { CheckCircle2, Lock, PenLine } from '@lucide/svelte';
	import type { ApprovalRole, SeparationRecord } from '$lib/data/offboardingMockData';
	import { APPROVAL_ROLES } from '$lib/data/offboardingSteps';
	import { nextApprovalRole } from '$lib/data/offboardingLifecycle';
	import { formatDateTime } from '$lib/data/offboardingDates';

	interface Props {
		record: SeparationRecord;
		readonly: boolean;
		onRecord: (role: ApprovalRole, name: string, remarks: string) => void;
	}

	let { record, readonly, onRecord }: Props = $props();

	const suggested: Record<ApprovalRole, string> = {
		headHr: 'Kazi Md. G. Kibria',
		cfo: 'Md. Sanowar Parvez',
		gcpo: 'Sk. Shamim Uddin'
	};

	let nextRole = $derived(nextApprovalRole(record));
	let name = $state('');
	let remarks = $state('');

	// Prefill the approver name whenever the next signatory changes
	$effect(() => {
		const role = nextRole;
		record.enroll;
		untrack(() => {
			name = role ? suggested[role] : '';
			remarks = '';
		});
	});

	const field =
		'w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary outline-none focus:ring-2 focus:ring-primary/30';
</script>

<ol class="space-y-2">
	{#each APPROVAL_ROLES as r, i (r.role)}
		{@const signed = record.approvals.find((a) => a.role === r.role)}
		{@const isNext = !signed && r.role === nextRole}
		<li class="rounded-lg border px-3 py-2.5 {signed ? 'border-status-present/30 bg-status-present-bg/30' : isNext ? 'border-primary/40 bg-primary-soft/30' : 'border-border-default bg-surface'}">
			<div class="flex items-center gap-2.5">
				<span class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 {signed ? 'bg-status-present text-white' : isNext ? 'bg-primary text-white' : 'bg-inset text-text-muted'}">
					{#if signed}<CheckCircle2 class="w-3.5 h-3.5" />{:else if isNext}<PenLine class="w-3.5 h-3.5" />{:else}{i + 1}{/if}
				</span>
				<div class="min-w-0 flex-1">
					<p class="text-xs font-bold text-text-primary">{r.label}</p>
					<p class="text-[11px] text-text-muted truncate">
						{#if signed}
							{signed.name} · {formatDateTime(signed.at)}{signed.remarks ? ` · ${signed.remarks}` : ''}
						{:else if isNext}
							Awaiting signature
						{:else}
							<span class="inline-flex items-center gap-1"><Lock class="w-3 h-3" /> Signs after {APPROVAL_ROLES[i - 1]?.label}</span>
						{/if}
					</p>
				</div>
				<span class="text-[10px] font-semibold tabular-nums text-text-muted shrink-0">SOP {r.clause}</span>
			</div>

			{#if isNext && !readonly}
				<div class="mt-2.5 grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-2">
					<input class={field} bind:value={name} placeholder="Approver name" aria-label="{r.label} name" />
					<input class={field} bind:value={remarks} placeholder="Remarks (optional)" aria-label="{r.label} remarks" />
					<button
						type="button"
						disabled={!name.trim()}
						onclick={() => onRecord(r.role, name, remarks)}
						class="h-9 px-3.5 rounded-lg bg-primary hover:bg-primary-strong text-white text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
					>
						Record sign-off
					</button>
				</div>
			{/if}
		</li>
	{/each}
</ol>
