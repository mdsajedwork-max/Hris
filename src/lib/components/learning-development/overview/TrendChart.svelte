<!-- Trend over months (ld-overview-redesign): one or more smooth series, area with a soft gradient (or line only),
	 light gridlines, month labels; hovering or focusing a month shows its values -->
<script lang="ts">
	import { smooth, type Pt } from './curve';

	interface Series {
		label: string;
		color: string;
		values: (number | null)[];
	}
	let { labels, series, area = true, max, suffix = '', height = 220 }: { labels: string[]; series: Series[]; area?: boolean; max?: number; suffix?: string; height?: number } = $props();

	const W = 640;
	const PAD = { l: 34, r: 8, t: 12, b: 26 };
	const id = $props.id();
	const top = $derived(max ?? niceMax(Math.max(1, ...series.flatMap((s) => s.values.map((v) => v ?? 0)))));
	function niceMax(v: number) {
		const p = 10 ** Math.floor(Math.log10(v));
		return Math.ceil(v / p) * p;
	}
	const x = (i: number) => PAD.l + (i / Math.max(labels.length - 1, 1)) * (W - PAD.l - PAD.r);
	const y = (v: number) => PAD.t + (1 - v / top) * (height - PAD.t - PAD.b);
	const ticks = $derived([0, 0.5, 1].map((f) => Math.round(top * f)));
	const paths = $derived(
		series.map((s) => {
			const pts: Pt[] = s.values.map((v, i) => [x(i), y(v ?? 0)]);
			const line = smooth(pts);
			return { ...s, line, fill: `${line} L${x(labels.length - 1)},${y(0)} L${x(0)},${y(0)} Z` };
		})
	);
	let hover = $state<number | null>(null);
	const fmt = (v: number | null) => (v === null ? '—' : `${v}${suffix}`);
</script>

<div class="relative">
	<svg viewBox="0 0 {W} {height}" class="w-full" role="img" aria-label="{series.map((s) => s.label).join(' and ')} by month">
		<defs>
			{#each paths as p, i (p.label)}
				<linearGradient id="tg-{id}-{i}" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stop-color={p.color} stop-opacity="0.25" />
					<stop offset="100%" stop-color={p.color} stop-opacity="0" />
				</linearGradient>
			{/each}
		</defs>
		{#each ticks as t (t)}
			<line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--viz-grid)" stroke-dasharray={t ? '3 4' : undefined} />
			<text x={PAD.l - 6} y={y(t)} text-anchor="end" dominant-baseline="central" class="fill-text-muted text-[10px]">{t}{suffix}</text>
		{/each}
		{#each labels as l, i (i)}
			<text x={x(i)} y={height - 6} text-anchor="middle" class="fill-text-muted text-[10px]">{l}</text>
		{/each}
		{#if hover !== null}<line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={y(0)} stroke="var(--viz-grid)" />{/if}
		{#each paths as p, i (p.label)}
			{#if area}<path d={p.fill} fill="url(#tg-{id}-{i})" />{/if}
			<path d={p.line} fill="none" stroke={p.color} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
			{#if hover !== null && p.values[hover] !== null}<circle cx={x(hover)} cy={y(p.values[hover] ?? 0)} r="4.5" fill="var(--color-surface)" stroke={p.color} stroke-width="2.5" />{/if}
		{/each}
		<!-- One invisible column per month for hover and keyboard focus -->
		{#each labels as l, i (i)}
			<rect
				x={x(i) - (W - PAD.l - PAD.r) / Math.max(labels.length - 1, 1) / 2}
				y={PAD.t}
				width={(W - PAD.l - PAD.r) / Math.max(labels.length - 1, 1)}
				height={height - PAD.t - PAD.b}
				fill="transparent"
				tabindex="0"
				role="button"
				aria-label="{l}: {series.map((s) => `${s.label} ${fmt(s.values[i])}`).join(', ')}"
				onmouseenter={() => (hover = i)}
				onmouseleave={() => (hover = null)}
				onfocus={() => (hover = i)}
				onblur={() => (hover = null)}
				class="outline-none"
			/>
		{/each}
	</svg>
	{#if hover !== null}
		<div class="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border-default bg-surface px-3 py-2 text-xs shadow-lg" style="left: {(x(hover) / W) * 100}%">
			<p class="font-semibold text-text-primary">{labels[hover]}</p>
			{#each series as s (s.label)}<p class="mt-0.5 flex items-center gap-1.5 text-text-secondary"><span class="h-2 w-2 rounded-full" style="background: {s.color}"></span>{s.label}: <span class="font-semibold text-text-primary">{fmt(s.values[hover])}</span></p>{/each}
		</div>
	{/if}
	{#if series.length > 1}
		<div class="mt-2 flex flex-wrap gap-4 text-xs text-text-secondary">
			{#each series as s (s.label)}<span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full" style="background: {s.color}"></span>{s.label}</span>{/each}
		</div>
	{/if}
</div>
