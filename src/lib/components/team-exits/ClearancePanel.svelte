<!-- FRD step 6a: release the Supervisor and Head of Dept clearances -->
<script lang="ts">
	import { release } from '$lib/data/exit-cases/supervisorActions';
	import { CLEARANCE_MARK, CLEARANCE_TEXT, isReleased, releaseBlocker } from '$lib/data/self-exit/clearance';
	import { money } from '$lib/data/self-exit/format';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ChecklistEditor from '$lib/components/exit-cases/ChecklistEditor.svelte';
	import ClearanceDecision from '$lib/components/exit-cases/ClearanceDecision.svelte';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';
	import { SUPERVISOR_CLEARANCES } from '$lib/data/exit-cases/selectors';

	let { c }: { c: ExitRequest } = $props();
	const mine = $derived(c.clearances.filter((t) => SUPERVISOR_CLEARANCES.includes(t.id)));
</script>

{#if !c.accepted}
	<p class="text-sm text-text-muted">Clearances open after HR accepts the resignation.</p>
{:else}
	<div class="space-y-6">
		{#each mine as t (t.id)}
			<div class="space-y-3">
				<div class="flex items-center justify-between gap-3">
					<h4 class="text-sm font-bold text-text-primary">{t.label}</h4>
					<p class="flex items-center gap-1.5 text-xs {t.status === 'cleared' ? 'font-semibold text-status-present-text' : t.status === 'rejected' ? 'font-semibold text-status-absent-text' : t.status === 'dues' ? 'font-semibold text-status-late-text' : 'text-text-muted'}">
						<StatusMark status={CLEARANCE_MARK[t.status]} />{CLEARANCE_TEXT[t.status]}{t.duesAmount ? ` · ${money(t.duesAmount)}` : ''}
					</p>
				</div>
				<ChecklistEditor {c} clearanceId={t.id} by={t.label} />
				{#if t.comment && t.status !== 'progress'}<p class="text-xs text-text-secondary">{t.comment}</p>{/if}
				{#if t.status === 'rejected'}
					<p class="text-xs text-text-muted">Waiting for {c.profile.fullName} to respond.</p>
				{:else if !isReleased(t)}
					<ClearanceDecision label={t.label} blocker={releaseBlocker(t)} onrelease={(result) => release(c.ownerId, t.id, result)} disabled={c.closed} />
				{/if}
			</div>
		{/each}
	</div>
{/if}
