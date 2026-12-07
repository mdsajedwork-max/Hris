<!-- Ring split into arcs (one per earning), with a headline figure in the centre -->
<script lang="ts" module>
	export interface Arc {
		label: string;
		amount: number;
		opacity: number;
	}
</script>

<script lang="ts">
	let { arcs, centre, caption, label = 'Where your earnings come from' }: { arcs: Arc[]; centre: string; caption: string; label?: string } = $props();

	const R = 54;
	const C = 2 * Math.PI * R;
	const total = $derived(arcs.reduce((s, a) => s + a.amount, 0));
	const drawn = $derived.by(() => {
		let used = 0;
		return arcs.map((a) => {
			const len = total > 0 ? (a.amount / total) * C : 0;
			const arc = { ...a, len, offset: -used };
			used += len;
			return arc;
		});
	});
</script>

<div class="relative h-[148px] w-[148px] shrink-0">
	<svg viewBox="0 0 148 148" class="h-full w-full -rotate-90" role="img" aria-label={label}>
		<circle cx="74" cy="74" r={R} fill="none" stroke="var(--border-default)" stroke-width="16" />
		{#each drawn as a (a.label)}
			<circle
				cx="74"
				cy="74"
				r={R}
				fill="none"
				stroke="var(--primary)"
				stroke-opacity={a.opacity}
				stroke-width="16"
				stroke-dasharray="{Math.max(a.len - 1.5, 0)} {C - Math.max(a.len - 1.5, 0)}"
				stroke-dashoffset={a.offset}
				class="transition-all duration-500 motion-reduce:transition-none"
			/>
		{/each}
	</svg>
	<div class="absolute inset-0 flex flex-col items-center justify-center">
		<span class="text-2xl font-extrabold leading-none text-text-primary">{centre}</span>
		<span class="mt-1 text-[11px] text-text-muted">{caption}</span>
	</div>
</div>
