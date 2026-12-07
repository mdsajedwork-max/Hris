<!--
	Dot build for modals (decorative, hidden from assistive tech). A full-viewport canvas between the backdrop and the card.
	`in`:  a white dot matrix appears over the card's area as a front sweeping from its bottom-right corner to its
	       top-left (the hero flood idea); behind the front the dots swell until they merge into a solid card, then
	       fade while the real card takes over. `onphase('card')` fires at that hand-over.
	`out`: the solid matrix breaks apart from the top-left corner to the bottom-right, each dot shrinking away;
	       `onphase('done')` fires at the end.
	The loop runs only while animating.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { cubicInOut, cubicOut } from 'svelte/easing';

	interface Props {
		target: DOMRect;
		mode: 'in' | 'out';
		onphase: (phase: 'card' | 'done') => void;
	}
	let { target, mode, onphase }: Props = $props();

	// Timeline (ms)
	const SWEEP = 450; // the front crossing the card, bottom-right to top-left
	const HOLD = 120; // a dot shows small before it swells
	const GROW = 300;
	const FADE = 200;
	const OUT_SWEEP = 250;
	const OUT_SHRINK = 220;
	const COLS = 14;
	const COLOR = '#ffffff';

	let canvas: HTMLCanvasElement;

	const clamp = (v: number) => Math.min(Math.max(v, 0), 1);

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return onphase(mode === 'in' ? 'card' : 'done');
		const dpr = window.devicePixelRatio || 1;
		canvas.width = innerWidth * dpr;
		canvas.height = innerHeight * dpr;
		ctx.scale(dpr, dpr);

		// One dot per grid cell over the card; k = 0 at the bottom-right corner, 1 at the top-left
		const gap = target.width / COLS;
		const rows = Math.max(1, Math.round(target.height / gap));
		const cell = target.height / rows;
		const span = Math.hypot(target.width, target.height);
		const dots: { x: number; y: number; k: number }[] = [];
		for (let r = 0; r < rows; r++)
			for (let c = 0; c < COLS; c++) {
				const x = target.left + (c + 0.5) * gap;
				const y = target.top + (r + 0.5) * cell;
				dots.push({ x, y, k: Math.hypot(target.right - x, target.bottom - y) / span });
			}
		const small = 2.5;
		const big = Math.max(gap, cell) * 0.75; // neighbours overlap: the grid reads as one solid card
		const inEnd = SWEEP + HOLD + GROW;

		let raf = 0;
		let start = 0;
		let handed = false;

		function frame(now: number) {
			start ||= now;
			const t = now - start;
			ctx!.clearRect(0, 0, innerWidth, innerHeight);
			ctx!.fillStyle = COLOR;
			ctx!.save();
			// Keep the matrix inside the card's rounded shape
			ctx!.beginPath();
			ctx!.roundRect(target.left, target.top, target.width, target.height, 16);
			ctx!.clip();

			if (mode === 'in') {
				ctx!.globalAlpha = 1 - clamp((t - inEnd) / FADE);
				for (const d of dots) {
					const at = d.k * SWEEP;
					const appear = cubicOut(clamp((t - at) / HOLD));
					if (!appear) continue;
					const grow = cubicInOut(clamp((t - at - HOLD) / GROW));
					ctx!.beginPath();
					ctx!.arc(d.x, d.y, small * appear + (big - small) * grow, 0, Math.PI * 2);
					ctx!.fill();
				}
				ctx!.restore();
				if (!handed && t >= inEnd) {
					handed = true;
					onphase('card');
				}
				if (t < inEnd + FADE) raf = requestAnimationFrame(frame);
				else ctx!.clearRect(0, 0, innerWidth, innerHeight);
			} else {
				for (const d of dots) {
					// Reverse direction: the top-left breaks apart first
					const shrink = cubicInOut(clamp((t - (1 - d.k) * OUT_SWEEP) / OUT_SHRINK));
					const r = big * (1 - shrink);
					if (r <= 0.2) continue;
					ctx!.beginPath();
					ctx!.arc(d.x, d.y, r, 0, Math.PI * 2);
					ctx!.fill();
				}
				ctx!.restore();
				if (t < OUT_SWEEP + OUT_SHRINK) raf = requestAnimationFrame(frame);
				else {
					ctx!.clearRect(0, 0, innerWidth, innerHeight);
					onphase('done');
				}
			}
		}

		raf = requestAnimationFrame(frame);
		return () => cancelAnimationFrame(raf);
	});
</script>

<canvas bind:this={canvas} class="pointer-events-none fixed inset-0 h-screen w-screen" aria-hidden="true"></canvas>
