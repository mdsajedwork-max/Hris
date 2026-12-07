<!-- One breakdown of a topic's people (ld-training-requests-scale): a bar per value, largest first; a bar is a filter -->
<script lang="ts">
	let {
		title,
		items,
		label,
		selected = '',
		onpick
	}: {
		title: string;
		items: { key: string; count: number }[];
		label: (key: string) => string;
		selected?: string;
		/** The picked key, or '' to clear */
		onpick: (key: string) => void;
	} = $props();

	const TOP = 6;
	let all = $state(false);
	const max = $derived(Math.max(1, ...items.map((i) => i.count)));
	// The selected bar stays visible even when it is not in the top six
	const shown = $derived(all ? items : [...items.slice(0, TOP), ...items.slice(TOP).filter((i) => i.key === selected)]);
</script>

<div role="group" aria-label="By {title}">
	<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">By {title}</p>
	{#if items.length}
		<ul class="mt-2 space-y-0.5">
			{#each shown as it (it.key)}
				{@const on = selected === it.key}
				<li>
					<button
						type="button"
						aria-pressed={on}
						onclick={() => onpick(on ? '' : it.key)}
						class="w-full rounded-lg px-2 py-1.5 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {on ? 'bg-primary-soft' : 'hover:bg-inset'}"
					>
						<span class="flex items-center justify-between gap-2 text-xs">
							<span class="truncate {on ? 'font-semibold text-primary' : 'text-text-secondary'}">{label(it.key)}</span>
							<span class="shrink-0 font-semibold tabular-nums {on ? 'text-primary' : 'text-text-primary'}">{it.count}</span>
						</span>
						<span class="mt-1 block h-1.5 overflow-hidden rounded-full bg-inset" aria-hidden="true">
							<span class="block h-full rounded-full {on ? 'bg-primary' : 'bg-primary/45'}" style="width: {(it.count / max) * 100}%"></span>
						</span>
					</button>
				</li>
			{/each}
		</ul>
		{#if items.length > TOP}
			<button type="button" class="mt-1 px-2 text-xs font-semibold text-primary hover:underline" onclick={() => (all = !all)}>{all ? 'Show less' : `+${items.length - TOP} more`}</button>
		{/if}
	{:else}
		<p class="mt-2 px-2 text-xs text-text-muted">Nobody with the other filters.</p>
	{/if}
</div>
