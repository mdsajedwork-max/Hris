<!-- One setting: label and hint on the left, the control on the right, an error under it -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, hint, error, pending = false, children }: { label: string; hint?: string; error?: string; pending?: boolean; children: Snippet } = $props();
</script>

<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border-default px-5 py-3 last:border-b-0">
	<div class="min-w-0">
		<p class="text-sm font-semibold text-text-primary">{label}{#if pending}<span class="ml-2 text-[11px] font-normal text-status-late-text">pending confirmation</span>{/if}</p>
		{#if hint}<p class="text-[11px] text-text-muted">{hint}</p>{/if}
	</div>
	<div class="flex flex-col items-end gap-1">
		{@render children()}
		{#if error}<p class="text-xs font-medium text-status-absent" role="alert">{error}</p>{/if}
	</div>
</div>
