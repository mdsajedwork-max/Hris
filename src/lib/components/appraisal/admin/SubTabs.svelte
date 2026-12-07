<script lang="ts">
	interface Tab {
		id: string;
		label: string;
		count?: number;
	}

	interface Props {
		tabs: Tab[];
		active: string;
		label: string;
		onSelect: (id: string) => void;
	}

	let { tabs, active, label, onSelect }: Props = $props();
</script>

<!-- Underline sub-tabs: one view at a time inside a step -->
<div role="tablist" aria-label={label} class="flex flex-wrap items-center gap-2">
	{#each tabs as t (t.id)}
		{@const on = active === t.id}
		<button
			type="button"
			role="tab"
			aria-selected={on}
			onclick={() => onSelect(t.id)}
			class="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {on
				? 'bg-primary-soft text-primary'
				: 'text-text-secondary hover:bg-inset'}"
		>
			{t.label}
			{#if t.count}
				<span class="rounded-full bg-primary px-1.5 text-[10px] font-bold leading-4 text-white">{t.count}</span>
			{/if}
		</button>
	{/each}
</div>
