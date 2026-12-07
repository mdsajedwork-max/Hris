<!-- One headline figure, open on the page: counts up when it changes, an accent line grows on hover, a calm dot pulses when it needs attention -->
<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';

	interface Props {
		label: string;
		value: number | string;
		tone?: 'plain' | 'late' | 'absent';
	}
	let { label, value, tone = 'plain' }: Props = $props();

	const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const shown = new Tween(0, { duration: reduced ? 0 : 700, easing: cubicOut });
	$effect(() => {
		if (typeof value === 'number') shown.target = value;
	});

	const TEXT = { plain: 'text-text-primary', late: 'text-status-late-text', absent: 'text-status-absent-text' };
	const BAR = { plain: 'bg-primary', late: 'bg-status-late', absent: 'bg-status-absent' };
	const alert = $derived(tone !== 'plain' && typeof value === 'number' && value > 0);
</script>

<!-- Label (dt) before value (dd) in the markup for screen readers; the flex order keeps the value on top -->
<div class="group relative flex cursor-default flex-col pb-2">
	<dt class="order-2 mt-1.5 flex items-center gap-2 text-xs text-text-secondary">
		{label}
		{#if alert}
			<span class="relative flex h-1.5 w-1.5" aria-hidden="true">
				<span class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:hidden {BAR[tone]}"></span>
				<span class="relative inline-flex h-1.5 w-1.5 rounded-full {BAR[tone]}"></span>
			</span>
		{/if}
	</dt>
	<dd class="order-1 text-3xl font-extrabold leading-none tabular-nums transition-transform duration-200 group-hover:-translate-y-0.5 {TEXT[tone]}">
		{typeof value === 'number' ? Math.round(shown.current) : value}
	</dd>
	<!-- A short accent line under the figure grows on hover -->
	<span class="absolute bottom-0 left-0 h-0.5 w-5 rounded-full opacity-60 transition-all duration-300 group-hover:w-full group-hover:opacity-100 {BAR[tone]}" aria-hidden="true"></span>
</div>
