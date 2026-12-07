<!-- Every question as a tile, coloured by how many got it right: red = hard, grey = middling, blue = easy (diverging around 50%).
	 Each tile also prints its % so colour is never the only cue. Click a tile to read the question. -->
<script lang="ts">
	interface Cell {
		key: string;
		text: string;
		rate: number;
		n: number;
		sub?: string;
	}
	let { cells }: { cells: Cell[] } = $props();

	let picked = $state<string | null>(null);
	const sel = $derived(cells.find((c) => c.key === picked) ?? null);

	/** Mix toward the red pole below 50%, toward the blue pole above */
	function fill(rate: number) {
		const pole = rate < 50 ? 'var(--viz-low)' : 'var(--viz-high)';
		const strength = Math.round(Math.min(Math.abs(rate - 50) * 2, 100));
		return { bg: `color-mix(in oklab, ${pole} ${strength}%, var(--viz-mid))`, strong: strength > 55 };
	}
</script>

{#if cells.length}
	<div class="space-y-3">
		<div class="grid gap-1.5" style="grid-template-columns: repeat(auto-fill, minmax(58px, 1fr))">
			{#each cells as c, i (c.key)}
				{@const f = fill(c.rate)}
				<button
					type="button"
					class="relative flex aspect-square flex-col items-center justify-center rounded-lg text-center outline-none transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-primary/40 {picked === c.key ? 'ring-2 ring-text-primary' : ''}"
					title="{c.text} · {Math.round(c.rate)}% correct ({c.n} answers)"
					onclick={() => (picked = picked === c.key ? null : c.key)}
					aria-pressed={picked === c.key}
				>
					<!-- The colour fills in as a dot matrix on its own layer, so the selection ring and the text stay crisp -->
					<span class="dotfill absolute inset-0 rounded-lg" style="--dot-color: {f.bg}; --dot-delay: {Math.min((cells.length - 1 - i) * 30, 900)}ms" aria-hidden="true"></span>
					<span class="relative text-[10px] font-semibold {f.strong ? 'text-white/80' : 'text-text-muted'}">Q{i + 1}</span>
					<span class="relative text-sm font-bold {f.strong ? 'text-white' : 'text-text-primary'}">{Math.round(c.rate)}%</span>
				</button>
			{/each}
		</div>
		<div class="flex items-center gap-2 text-[11px] text-text-muted">
			<span>Hard</span>
			<span class="h-2 w-40 rounded-full" style="background: linear-gradient(90deg, var(--viz-low), var(--viz-mid), var(--viz-high))"></span>
			<span>Easy</span>
			<span class="ml-auto">Click a tile to read the question</span>
		</div>
		{#if sel}
			<div class="rounded-lg border border-border-default bg-inset px-4 py-3">
				<p class="text-sm font-semibold text-text-primary">{sel.text || 'Untitled question'}</p>
				<p class="mt-0.5 text-xs text-text-secondary">{Math.round(sel.rate)}% answered correctly · {sel.n} answers{sel.sub ? ` · ${sel.sub}` : ''}</p>
			</div>
		{/if}
	</div>
{/if}
