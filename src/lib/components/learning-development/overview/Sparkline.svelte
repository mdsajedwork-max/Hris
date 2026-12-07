<!-- A tiny trend: smooth line with a soft gradient fill and a dot on the latest value (ld-overview-redesign) -->
<script lang="ts">
	import { smooth, type Pt } from './curve';

	let { values, color = 'var(--viz-1)' }: { values: (number | null)[]; color?: string } = $props();

	const W = 120;
	const H = 36;
	const id = $props.id();
	const pts = $derived.by((): Pt[] => {
		const vs = values.map((v) => v ?? 0);
		const lo = Math.min(...vs);
		const hi = Math.max(...vs);
		const span = hi - lo || 1;
		return vs.map((v, i) => [(i / Math.max(vs.length - 1, 1)) * W, H - 4 - ((v - lo) / span) * (H - 8)]);
	});
	const line = $derived(smooth(pts));
</script>

<svg viewBox="0 0 {W} {H}" class="h-9 w-full" preserveAspectRatio="none" aria-hidden="true">
	<defs>
		<linearGradient id="spark-{id}" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stop-color={color} stop-opacity="0.28" />
			<stop offset="100%" stop-color={color} stop-opacity="0" />
		</linearGradient>
	</defs>
	{#if pts.length}
		<path d="{line} L{W},{H} L0,{H} Z" fill="url(#spark-{id})" />
		<path d={line} fill="none" stroke={color} stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" />
	{/if}
</svg>
