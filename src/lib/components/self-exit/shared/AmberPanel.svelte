<!-- Shared left panel: amber tint, amber dot corner, title, content and the "Not sure yet?" footer -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Mail01Icon } from '@hugeicons/core-free-icons';
	import DotField from './DotField.svelte';

	let { title, sub, children, footer = 'Talk to your HR partner if anything looks wrong.' }: { title: string; sub?: string; children: Snippet; footer?: string } = $props();

	const uid = $props.id();
</script>

<section aria-labelledby="amber-{uid}" class="relative overflow-hidden bg-[color-mix(in_srgb,var(--status-late-bg)_18%,var(--bg-surface))] px-4 pb-6 pt-12 xl:px-6">
	<DotField tone="amber" />
	<div class="relative z-10 flex h-full flex-col">
		<h2 id="amber-{uid}" class="text-lg font-bold text-text-primary">{title}</h2>
		{#if sub}<p class="mt-0.5 text-xs text-text-muted">{sub}</p>{/if}
		<div class="mt-6 space-y-5">{@render children()}</div>
		<div class="mt-auto border-t border-status-late/30 pt-4">
			<p class="flex items-center gap-2 text-sm font-semibold text-text-primary">
				<HugeiconsIcon icon={Mail01Icon} size={18} class="text-status-late-text" /> Not sure yet?
			</p>
			<p class="mt-1 text-xs text-text-secondary">{footer}</p>
		</div>
	</div>
</section>
