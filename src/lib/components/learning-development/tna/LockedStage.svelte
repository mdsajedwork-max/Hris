<!-- A stage the cycle has not reached (ld-tna-one-page): why it is locked, and the way to Setup, which unlocks it -->
<script lang="ts">
	import { Lock } from '@lucide/svelte';
	import { LOCKED, type Stage } from '$lib/data/learning-development/tna/workspace';

	let { stage, setupHref }: { stage: Exclude<Stage, 'setup'>; setupHref: string } = $props();
</script>

<div class="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-default px-6 py-14 text-center">
	<span class="flex size-10 items-center justify-center rounded-full bg-inset text-text-muted"><Lock class="h-4 w-4" /></span>
	<p class="text-sm font-semibold text-text-primary">{LOCKED[stage].title}</p>
	<p class="max-w-md text-xs text-text-muted">{LOCKED[stage].text}</p>
	<a href={setupHref} class="rounded-lg border border-border-default px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft">Go to Setup</a>
</div>
