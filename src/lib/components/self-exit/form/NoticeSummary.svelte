<!-- Notice notes only when they matter: the shortfall warning with its deduction, or that HR still confirms the notice period.
	 The day counts themselves are in the summary strip and the timeline. -->
<script lang="ts">
	import type { NoticeStatus } from '$lib/data/self-exit/types';
	import { money } from '$lib/data/self-exit/format';

	let { notice, deduction = 0 }: { notice: NoticeStatus; deduction?: number } = $props();
</script>

{#if notice.shortfall > 0 || notice.pending || !notice.hasRule}
<div class="space-y-2">
	{#if notice.shortfall > 0}
		<p class="border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">
			An earlier last day needs HR's approval. If HR accepts it, about <span class="font-semibold text-text-primary">{money(deduction)}</span> is deducted for the shortfall. HR decides how it is handled.
		</p>
	{/if}
	{#if notice.pending && notice.hasRule}
		<p class="text-[11px] text-text-muted">The notice period for your job type is pending confirmation by HR.</p>
	{:else if !notice.hasRule}
		<p class="text-[11px] text-text-muted">No notice period is set for your job type. HR will confirm it when they accept your request.</p>
	{/if}
</div>
{/if}
