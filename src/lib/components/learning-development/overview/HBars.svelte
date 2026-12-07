<!-- Horizontal rounded bars, largest first, value at the end, an optional average marker; a row can be clicked (ld-overview-redesign) -->
<script lang="ts">
	interface Row {
		key: string;
		label: string;
		value: number;
		/** Up to three parts (e.g. completed / overdue) stacked inside the bar; the bar is `value` long */
		parts?: { value: number; color: string; label: string }[];
		note?: string;
	}
	let { rows, max, suffix = '', color = 'var(--viz-1)', reference, onselect, sort = true, thick = false }: { rows: Row[]; max?: number; suffix?: string; color?: string; reference?: { value: number; label: string }; onselect?: (key: string) => void; sort?: boolean; /** Taller bars that fill a card */ thick?: boolean } = $props();

	const shown = $derived(sort ? [...rows].sort((a, b) => b.value - a.value) : rows);
	const top = $derived(max ?? Math.max(1, ...rows.map((r) => r.value)));
	const w = (v: number) => `${Math.max(0, Math.min(100, (v / top) * 100))}%`;
</script>

<div class="relative {thick ? 'space-y-4' : 'space-y-2.5'}">
	{#each shown as r (r.key)}
		<svelte:element this={onselect ? 'button' : 'div'} type={onselect ? 'button' : undefined} role={onselect ? undefined : 'group'} onclick={onselect ? () => onselect(r.key) : undefined} class="group grid w-full grid-cols-[minmax(0,9rem)_1fr_3.5rem] items-center gap-3 text-left" title={r.note}>
			<span class="truncate text-xs font-medium text-text-secondary group-hover:text-text-primary">{r.label}</span>
			<span class="relative {thick ? 'h-7 rounded-lg' : 'h-3 rounded-full'} overflow-hidden bg-inset">
				{#if r.parts}
					<span class="absolute inset-y-0 left-0 flex overflow-hidden {thick ? 'rounded-lg' : 'rounded-full'}" style="width: {w(r.value)}">
						{#each r.parts as part (part.label)}<span class="h-full" style="width: {r.value ? (part.value / r.value) * 100 : 0}%; background: {part.color}" title="{part.label}: {part.value}"></span>{/each}
					</span>
				{:else}
					<span class="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 group-hover:opacity-90" style="width: {w(r.value)}; background: {color}"></span>
				{/if}
				{#if reference}<span class="absolute inset-y-[-3px] w-0.5 rounded bg-text-primary/50" style="left: {w(reference.value)}" title="{reference.label} {reference.value}{suffix}"></span>{/if}
			</span>
			<span class="text-right text-xs font-bold tabular-nums text-text-primary">{r.value}{suffix}</span>
		</svelte:element>
	{/each}
	{#if reference}<p class="pt-1 text-right text-[11px] text-text-muted">▏ {reference.label} {reference.value}{suffix}</p>{/if}
</div>
