<script lang="ts">
	interface Props {
		done: number;
		total: number;
		size?: number;
		complete?: boolean;
		label?: string;
	}

	let { done, total, size = 40, complete = false, label }: Props = $props();

	let stroke = $derived(size >= 32 ? 3.5 : 3);
	let r = $derived((size - stroke) / 2);
	let circumference = $derived(2 * Math.PI * r);
	let offset = $derived(circumference * (1 - (total ? done / total : 0)));
</script>

<div class="relative shrink-0" style="width: {size}px; height: {size}px">
	<svg width={size} height={size} viewBox="0 0 {size} {size}" class="-rotate-90" aria-hidden="true">
		<circle cx={size / 2} cy={size / 2} {r} fill="none" stroke-width={stroke} class="stroke-border-default" />
		<circle
			cx={size / 2}
			cy={size / 2}
			{r}
			fill="none"
			stroke-width={stroke}
			stroke-linecap="butt"
			stroke-dasharray={circumference}
			stroke-dashoffset={offset}
			class="{complete ? 'stroke-status-present' : 'stroke-primary'} transition-[stroke-dashoffset] duration-500"
		/>
	</svg>
	{#if label}
		<span class="absolute inset-0 flex items-center justify-center text-[10px] font-black tabular-nums text-text-primary">
			{label}
		</span>
	{/if}
</div>
