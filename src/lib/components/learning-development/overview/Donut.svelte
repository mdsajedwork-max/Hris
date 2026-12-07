<!-- A ring of parts of a whole. Hovering a slice or its legend row focuses it (the centre shows it); clicking selects it.
	 A legend with counts and shares is always shown, so colour is never the only cue. -->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Part {
		key: string;
		label: string;
		value: number;
		/** A CSS colour, normally a viz role such as var(--viz-good) */
		color: string;
	}
	let { parts, caption, onselect }: { parts: Part[]; caption: string; onselect?: (key: string) => void } = $props();

	const R = 80;
	const C = 2 * Math.PI * R;
	const GAP = 3; // px of surface between slices

	let hover = $state<string | null>(null);
	const uid = $props.id();
	/** The slices fill in as a dot matrix (dots swell into the solid colour); solid at once under reduced motion */
	let still = $state(false);
	let anims: SVGAnimateElement[] = $state([]);
	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void (still = true);
		// Started by hand: an <animate> added after page load would otherwise count from the page's start
		const timers = anims.map((el, i) => setTimeout(() => el?.beginElement(), (anims.length - 1 - i) * 150));
		return () => timers.forEach(clearTimeout);
	});

	const total = $derived(parts.reduce((n, p) => n + p.value, 0));
	const share = (v: number) => (total ? Math.round((v / total) * 100) : 0);
	const arcs = $derived.by(() => {
		let at = 0;
		return parts.map((p) => {
			const len = total ? (p.value / total) * C : 0;
			const arc = { ...p, len: Math.max(len - GAP, 0), offset: at };
			at += len;
			return arc;
		});
	});
	const focus = $derived(parts.find((p) => p.key === hover));
</script>

<div class="flex flex-wrap items-center gap-6">
	<div class="relative h-44 w-44 shrink-0">
	<svg viewBox="0 0 200 200" class="h-full w-full -rotate-90" role="img" aria-label="{caption}: {parts.map((p) => `${p.label} ${p.value}`).join(', ')}">
		<defs>
			{#each arcs as a, i (a.key)}
				<pattern id="dots-{uid}-{a.key}" width="7" height="7" patternUnits="userSpaceOnUse">
					<circle cx="3.5" cy="3.5" r={still ? 5 : 0} style="fill: {a.color}">
						{#if !still}<animate bind:this={anims[i]} attributeName="r" values="0;1.4;1.4;5" keyTimes="0;0.4;0.6;1" dur="1.2s" begin="indefinite" fill="freeze" />{/if}
					</circle>
				</pattern>
			{/each}
		</defs>
		<circle cx="100" cy="100" r={R} fill="none" stroke="var(--viz-grid)" stroke-width="22" />
		{#each arcs as a (a.key)}
			{#if a.len > 0}
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<circle
					cx="100"
					cy="100"
					r={R}
					fill="none"
					stroke="url(#dots-{uid}-{a.key})"
					stroke-width={hover === a.key ? 28 : 22}
					stroke-dasharray="{a.len} {C}"
					stroke-dashoffset={-a.offset}
					opacity={hover && hover !== a.key ? 0.3 : 1}
					class="cursor-pointer transition-[stroke-width,opacity] duration-300"
					role="button"
					tabindex="-1"
					aria-label="{a.label} {a.value}"
					onmouseenter={() => (hover = a.key)}
					onmouseleave={() => (hover = null)}
					onclick={() => onselect?.(a.key)}
				/>
			{/if}
		{/each}
	</svg>
	<!-- Centre text over the ring (outside the rotated svg) -->
	<div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
		<span class="text-3xl font-bold text-text-primary">{focus ? focus.value : total}</span>
		<span class="max-w-24 text-xs text-text-muted">{focus ? `${focus.label} · ${share(focus.value)}%` : caption}</span>
	</div>
	</div>

	<ul class="min-w-44 flex-1 space-y-1">
		{#each parts as p (p.key)}
			<li>
				<button
					type="button"
					class="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors {hover === p.key ? 'bg-inset' : 'hover:bg-inset'}"
					onmouseenter={() => (hover = p.key)}
					onmouseleave={() => (hover = null)}
					onfocus={() => (hover = p.key)}
					onblur={() => (hover = null)}
					onclick={() => onselect?.(p.key)}
				>
					<span class="h-3 w-3 shrink-0 rounded-full" style="background: {p.color}"></span>
					<span class="flex-1 text-sm text-text-secondary">{p.label}</span>
					<span class="text-sm font-bold text-text-primary">{p.value}</span>
					<span class="w-10 text-right text-xs text-text-muted">{share(p.value)}%</span>
				</button>
			</li>
		{/each}
		{#if onselect}<li class="px-2 pt-1 text-[11px] text-text-muted">Click a slice to see those people</li>{/if}
	</ul>
</div>
