<!-- Vertical columns, one per entity (colour follows the entity), values on top, an optional dashed reference line
	 (average or target). Hover shows a tooltip; clicking a column selects it. -->
<script lang="ts">

	interface Col {
		key: string;
		label: string;
		value: number | null;
		/** A CSS colour (viz role); defaults to the first series colour */
		color?: string;
		note?: string;
	}
	interface Props {
		cols: Col[];
		max?: number;
		suffix?: string;
		reference?: { value: number; label: string };
		onselect?: (key: string) => void;
		empty?: string;
		height?: number;
	}
	let { cols, max, suffix = '', reference, onselect, empty = 'No data yet', height = 180 }: Props = $props();

	let hover = $state<string | null>(null);

	const top = $derived(Math.max(max ?? 0, reference?.value ?? 0, ...cols.map((c) => c.value ?? 0), 1));
	const fmt = (v: number | null) => (v === null ? '—' : `${Math.round(v)}${suffix}`);
	const h = (v: number | null) => (v ? Math.max((v / top) * 100, 1.5) : 0);
</script>

{#if cols.length}
	<div class="relative" style="height: {height + 44}px">
		<!-- Recessive gridlines at 50% and 100% -->
		{#each [0.5, 1] as g (g)}
			<div class="absolute inset-x-0 border-t border-dashed" style="bottom: {44 + g * height}px; border-color: var(--viz-grid)"></div>
		{/each}
		{#if reference}
			<div class="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-text-muted/60" style="bottom: {44 + (reference.value / top) * height}px">
				<span class="absolute -top-5 right-0 rounded bg-surface px-1.5 text-[11px] font-semibold text-text-secondary">{reference.label} {fmt(reference.value)}</span>
			</div>
		{/if}

		<div class="absolute inset-x-0 bottom-0 flex items-end gap-2" style="height: {height + 44}px">
			{#each cols as c, i (c.key)}
				{@const active = hover === c.key}
				<button
					type="button"
					class="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end outline-none {onselect ? 'cursor-pointer' : 'cursor-default'}"
					onmouseenter={() => (hover = c.key)}
					onmouseleave={() => (hover = null)}
					onfocus={() => (hover = c.key)}
					onblur={() => (hover = null)}
					onclick={() => onselect?.(c.key)}
					aria-label="{c.label}: {fmt(c.value)}{c.note ? `, ${c.note}` : ''}"
				>
					{#if active}
						<span class="absolute z-20 whitespace-nowrap rounded-lg border border-border-default bg-surface px-2.5 py-1.5 text-left text-xs shadow-lg" style="bottom: {44 + (h(c.value) / 100) * height + 22}px">
							<b class="block text-text-primary">{c.label}</b>
							<span class="text-text-secondary">{fmt(c.value)}{c.note ? ` · ${c.note}` : ''}</span>
						</span>
					{/if}
					<span class="mb-1 text-xs font-bold text-text-primary">{fmt(c.value)}</span>
					<!-- The column fills in as a dot matrix; the right-most column starts first (bottom-right to top-left) -->
					<span
						class="dotfill w-full max-w-14 rounded-t-[4px] transition-opacity {hover && !active ? 'opacity-40' : ''}"
						style="height: {(h(c.value) / 100) * height}px; --dot-color: {c.color ?? 'var(--viz-1)'}; --dot-delay: {(cols.length - 1 - i) * 70}ms"
					></span>
					<span class="flex h-11 w-full items-start justify-center border-t pt-1.5" style="border-color: var(--viz-grid)">
						<span class="truncate text-[11px] {active ? 'font-semibold text-text-primary' : 'text-text-secondary'}">{c.label}</span>
					</span>
				</button>
			{/each}
		</div>
	</div>
{:else}
	<p class="text-xs text-text-muted">{empty}</p>
{/if}
