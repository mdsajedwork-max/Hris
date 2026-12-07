<script lang="ts">
	import { Check } from '@lucide/svelte';

	interface Props {
		steps: string[];
		/** Index of the current step; a value equal to steps.length means every step is done */
		current: number;
		/** Highest step index the user may jump to */
		reached?: number;
		/** Index of a step that was sent back; shown in the caution colour */
		returned?: number;
		/** Title and subtitle of the current step, rendered under the current circle */
		title?: string;
		subtitle?: string;
		onselect?: (index: number) => void;
		class?: string;
	}

	let { steps, current, reached = current, returned, title, subtitle, onselect, class: className = '' }: Props = $props();

	// Geometry (px): circle size, visible offset between stacked circles, gap between stack and current circle
	const SIZE = 32;
	const OVERLAP = 14;
	const SPREAD = 20;
	const GAP = 16;

	const n = $derived(steps.length);
	const cur = $derived(Math.min(Math.max(current, 0), n));
	const upCount = $derived(Math.max(n - cur - 1, 0));

	// Hovering/focusing a stack fans it out; a short delay avoids flicker as the circles move away
	let zone = $state<'done' | 'up' | null>(null);
	let timer: ReturnType<typeof setTimeout>;
	function enter(z: 'done' | 'up') {
		clearTimeout(timer);
		zone = z;
	}
	function leave() {
		clearTimeout(timer);
		timer = setTimeout(() => (zone = null), 140);
	}

	const stepDone = $derived(OVERLAP + (zone === 'done' ? SPREAD : 0));
	const stepUp = $derived(OVERLAP + (zone === 'up' ? SPREAD : 0));
	const doneWidth = $derived(cur > 0 ? (cur - 1) * stepDone + SIZE : 0);
	const upWidth = $derived(upCount > 0 ? (upCount - 1) * stepUp + SIZE : 0);
	const curLeft = $derived(cur > 0 ? doneWidth + GAP : 0);

	function leftOf(i: number): string {
		if (i < cur) return `${i * stepDone}px`;
		if (i === cur) return `${curLeft}px`;
		return `calc(100% - ${SIZE + (n - 1 - i) * stepUp}px)`;
	}
	function stateOf(i: number) {
		if (i === returned) return 'returned';
		return i < cur ? 'done' : i === cur ? 'current' : 'upcoming';
	}
</script>

<div class="pt-1 {className}">
	<ol class="relative" style="height: {SIZE}px" aria-label="Progress">
		<!-- Track: faint line between the stacks, primary line up to the current circle -->
		<span
			class="pointer-events-none absolute top-[15px] h-0.5 bg-border-default transition-all duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
			style="left: {doneWidth}px; right: {upWidth}px"
			aria-hidden="true"
		></span>
		<span
			class="pointer-events-none absolute left-0 top-[15px] h-0.5 bg-primary transition-all duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
			style="width: {cur > 0 ? curLeft + SIZE / 2 : 0}px"
			aria-hidden="true"
		></span>

		{#each steps as step, i (step)}
			{@const st = stateOf(i)}
			{@const clickable = i <= reached && !!onselect}
			{@const stack = i < cur ? 'done' : i > cur ? 'up' : null}
			<li
				class="group absolute top-0 transition-[left] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
				style="left: {leftOf(i)}; z-index: {i === cur ? 30 : i < cur ? i + 1 : n - i}"
				aria-current={i === cur ? 'step' : undefined}
				onpointerenter={() => stack && enter(stack)}
				onpointerleave={() => stack && leave()}
				onfocusin={() => stack && enter(stack)}
				onfocusout={() => stack && leave()}
			>
				{#if stack}
					<span
						class="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 {st === 'returned' ? 'text-status-late-text' : 'text-text-secondary'}"
					>
						{step}
					</span>
				{/if}
				<button
					type="button"
					disabled={!clickable}
					onclick={() => onselect?.(i)}
					aria-label="{step}, {st === 'upcoming' ? 'upcoming' : st}"
					style="width: {SIZE}px; height: {SIZE}px"
					class="flex items-center justify-center rounded-full border-2 text-xs font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 disabled:cursor-default
						{st === 'returned' ? 'border-status-late' : st === 'upcoming' ? 'border-border-default' : 'border-primary'}
						{st === 'returned' ? 'bg-surface text-status-late-text' : st === 'done' ? 'bg-primary text-white' : st === 'current' ? 'bg-surface text-primary' : 'bg-surface text-text-muted'}"
				>
					{#if st === 'returned'}!{:else if st === 'done'}<Check class="h-4 w-4" strokeWidth={3} />{:else}{i + 1}{/if}
				</button>
			</li>
		{/each}
	</ol>

	{#if title}
		<div class="mt-4 transition-[padding] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style="padding-left: {curLeft}px">
			<h2 class="text-lg font-bold text-text-primary">{title}</h2>
			{#if subtitle}<p class="mt-0.5 text-xs text-text-muted">{subtitle}</p>{/if}
		</div>
	{/if}
</div>
