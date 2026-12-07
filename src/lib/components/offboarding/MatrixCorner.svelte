<!--
	Decorative matrix-style glyph columns for the bottom-right corner of a hero.
	Faded to transparent by a corner-anchored mask; slow, paused when unseen,
	static under reduced motion, hidden from assistive tech.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	const GLYPHS = '01アイウエオカキクケコサシスセソ0123456789';
	const FONT_PX = 14;
	const FRAME_MS = 1000 / 20;

	let canvas: HTMLCanvasElement;

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let cols = 0;
		let drops: number[] = [];
		let rgb = '37, 99, 235';
		let raf = 0;
		let last = 0;
		let visible = true;

		function readColor() {
			const hex = getComputedStyle(canvas).getPropertyValue('--primary').trim();
			const m = /^#?([0-9a-f]{6})$/i.exec(hex);
			if (m) {
				const n = parseInt(m[1], 16);
				rgb = `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
			}
		}

		function resize() {
			canvas.width = canvas.clientWidth;
			canvas.height = canvas.clientHeight;
			cols = Math.ceil(canvas.width / FONT_PX);
			drops = Array.from({ length: cols }, () => Math.random() * (canvas.height / FONT_PX));
			ctx!.clearRect(0, 0, canvas.width, canvas.height);
		}

		function step() {
			const c = ctx!;
			// fade previous frame to leave trails
			c.globalCompositeOperation = 'destination-out';
			c.fillStyle = 'rgba(0, 0, 0, 0.12)';
			c.fillRect(0, 0, canvas.width, canvas.height);
			c.globalCompositeOperation = 'source-over';
			c.font = `${FONT_PX}px monospace`;
			for (let i = 0; i < cols; i++) {
				const ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
				c.fillStyle = `rgba(${rgb}, ${0.35 + Math.random() * 0.4})`;
				c.fillText(ch, i * FONT_PX, drops[i] * FONT_PX);
				if (drops[i] * FONT_PX > canvas.height && Math.random() > 0.97) drops[i] = 0;
				drops[i] += 0.6;
			}
		}

		function loop(t: number) {
			raf = requestAnimationFrame(loop);
			if (!visible || t - last < FRAME_MS) return;
			last = t;
			step();
		}

		readColor();
		resize();

		if (reduced) {
			for (let i = 0; i < 60; i++) step();
		} else {
			raf = requestAnimationFrame(loop);
		}

		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
		io.observe(canvas);
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);
		const mo = new MutationObserver(readColor);
		mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

		return () => {
			cancelAnimationFrame(raf);
			io.disconnect();
			ro.disconnect();
			mo.disconnect();
		};
	});
</script>

<canvas
	bind:this={canvas}
	aria-hidden="true"
	class="pointer-events-none absolute bottom-0 right-0 h-[75%] w-[65%] opacity-70 dark:opacity-60"
	style="-webkit-mask-image: radial-gradient(circle at 100% 100%, #000 0%, rgba(0,0,0,0.6) 25%, transparent 62%); mask-image: radial-gradient(circle at 100% 100%, #000 0%, rgba(0,0,0,0.6) 25%, transparent 62%);"
></canvas>
