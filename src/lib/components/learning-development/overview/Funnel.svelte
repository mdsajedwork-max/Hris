<!-- The learning journey: each stage as a bar on an ordinal blue ramp, with the drop-off between stages spelled out -->
<script lang="ts">

	let { stages }: { stages: { label: string; value: number }[] } = $props();

	let hover = $state<number | null>(null);

	const first = $derived(Math.max(stages[0]?.value ?? 0, 1));
	const pct = (v: number) => Math.round((v / first) * 100);
	/** Bars use 80% of the track so the numbers always fit beside them */
	const w = (v: number) => Math.max(pct(v) * 0.8, 1.5);
</script>

<ol class="space-y-1">
	{#each stages as s, i (s.label)}
		{#if i > 0}
			{@const lost = stages[i - 1].value - s.value}
			<li class="pl-28 text-[11px] text-text-muted" aria-hidden="true">{lost > 0 ? `↓ ${lost} drop off (${Math.round((lost / Math.max(stages[i - 1].value, 1)) * 100)}%)` : '↓ no drop-off'}</li>
		{/if}
		<li
			class="grid grid-cols-[6.5rem_1fr] items-center gap-3 rounded-lg px-1 py-1 transition-colors {hover === i ? 'bg-inset' : ''}"
			onmouseenter={() => (hover = i)}
			onmouseleave={() => (hover = null)}
			title="{s.label}: {s.value} ({pct(s.value)}% of enrolled)"
		>
			<span class="text-xs font-semibold text-text-secondary">{s.label}</span>
			<span class="relative h-8">
				<!-- Each stage fills in as a dot matrix; the last stage starts first (bottom-right to top-left) -->
				<span
					class="dotfill absolute inset-y-0 left-0 rounded-md"
					style="width: {w(s.value)}%; --dot-color: var(--viz-step-{Math.min(i + 1, 5)}); --dot-delay: {(stages.length - 1 - i) * 90}ms"
				></span>
				<!-- Numbers sit beside the bar in text ink, readable on every ramp step -->
				<span class="absolute inset-y-0 flex items-center gap-1.5 whitespace-nowrap pl-2.5 text-xs" style="left: {w(s.value)}%">
					<b class="text-sm text-text-primary">{s.value}</b><span class="text-text-muted">{pct(s.value)}%</span>
				</span>
			</span>
		</li>
	{/each}
</ol>
