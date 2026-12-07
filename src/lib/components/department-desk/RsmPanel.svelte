<!-- FRD step 6 (FR-CLR-08): RSM/ASM checks the distributor letter, then releases their clearance -->
<script lang="ts">
	import { FileText } from '@lucide/svelte';
	import { Button, Textarea, formatBytes } from '$lib/components/ui';
	import { releaseClearance } from '$lib/data/exit-cases/departmentActions';
	import { validateRsmRelease } from '$lib/data/exit-cases/departmentValidation';
	import { rejectLetter, verifyLetter } from '$lib/data/exit-cases/salesActions';
	import { CLEARANCE_MARK, CLEARANCE_TEXT, isReleased } from '$lib/data/self-exit/clearance';
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';
	import { money } from '$lib/data/self-exit/format';
	import type { ClearanceResult } from '$lib/data/self-exit/lifecycle/exitTasks';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ChecklistEditor from '$lib/components/exit-cases/ChecklistEditor.svelte';
	import ClearanceDecision from '$lib/components/exit-cases/ClearanceDecision.svelte';
	import { releaseBlocker } from '$lib/data/self-exit/clearance';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c }: { c: ExitRequest } = $props();

	const task = $derived(c.clearances.find((t) => t.id === 'rsm_asm')!);
	const dist = $derived(c.clearances.find((t) => t.id === 'distributor'));
	const verified = $derived(dist?.verification?.state === 'verified');
	let reason = $state('');
	let rejecting = $state(false);
	let error = $state('');
	let blocked = $state('');

	function reject() {
		error = rejectLetter(c.ownerId, reason) ?? '';
		if (!error) {
			reason = '';
			rejecting = false;
		}
	}

	function release(result: ClearanceResult) {
		blocked = validateRsmRelease({ status: result.status, letterVerified: verified }).verify ?? '';
		if (!blocked) releaseClearance(c.ownerId, 'rsm_asm', result);
	}
</script>

{#if isReleased(task) || task.status === 'rejected'}
	<div class="space-y-2 rounded-xl border border-border-default bg-surface p-5">
		<p class="flex items-center gap-1.5 text-sm font-semibold {task.status === 'rejected' ? 'text-status-absent-text' : 'text-status-present-text'}">
			<StatusMark status={CLEARANCE_MARK[task.status]} />{CLEARANCE_TEXT[task.status]}{task.duesAmount ? ` · ${money(task.duesAmount)}` : ''}
		</p>
		{#if task.comment}<p class="text-xs text-text-secondary">{task.comment}</p>{/if}
	</div>
{:else if !c.handover.submittedAt}
	<p class="text-sm text-text-muted">{c.profile.fullName} has not submitted the clearance form yet. It is due by {formatDate(c.lastDay)}.</p>
	<div class="mt-4"><ChecklistEditor {c} clearanceId="rsm_asm" by="RSM/ASM" /></div>
{:else}
	<div class="space-y-6">
		<div class="space-y-3">
			<p class="text-sm font-bold text-text-primary">Distributor clearance letter</p>
			{#if dist?.letter}
				<div class="flex items-center gap-3 rounded-xl border border-border-default bg-surface-alt px-4 py-3">
					<FileText class="h-4 w-4 shrink-0 text-primary" />
					<div class="min-w-0 flex-1">
						<p class="truncate text-sm font-semibold text-text-primary">{dist.letter.name}</p>
						<p class="text-xs text-text-muted">{formatBytes(dist.letter.size)} · uploaded {formatDateTime(dist.receivedAt)}</p>
					</div>
					{#if verified}
						<span class="flex items-center gap-1.5 text-xs font-semibold text-status-present-text"><StatusMark status="confirmed" />Verified</span>
					{/if}
				</div>
				{#if dist.verification?.state === 'rejected'}
					<p class="text-xs text-status-absent-text">Rejected: {dist.verification.reason}. Waiting for {c.profile.fullName} to upload again.</p>
				{:else if !verified}
					{#if rejecting}
						<div class="max-w-xl space-y-2">
							<Textarea label="Why is the letter rejected?" rows={2} bind:value={reason} {error} />
							<div class="flex gap-2">
								<Button size="sm" variant="danger" onclick={reject}>Reject the letter</Button>
								<Button size="sm" variant="outline" onclick={() => (rejecting = false)}>Cancel</Button>
							</div>
						</div>
					{:else}
						<div class="flex gap-2">
							<Button size="sm" onclick={() => verifyLetter(c.ownerId)}>Verify the letter</Button>
							<Button size="sm" variant="outline" onclick={() => (rejecting = true)}>Reject the letter</Button>
						</div>
					{/if}
				{/if}
			{:else}
				<p class="text-sm text-text-muted">Waiting for {c.profile.fullName} to upload the distributor letter on letterhead.</p>
			{/if}
		</div>

		{#if blocked}<p class="text-xs font-medium text-status-absent" role="alert">{blocked}</p>{/if}
		<ChecklistEditor {c} clearanceId="rsm_asm" by="RSM/ASM" />
		<ClearanceDecision label="RSM/ASM clearance" blocker={releaseBlocker(c.clearances.find((t) => t.id === 'rsm_asm'))} hideAmount disabled={c.closed} onrelease={release} />
	</div>
{/if}
