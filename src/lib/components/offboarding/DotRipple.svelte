<!--
	Decorative dot-matrix corner (bottom-right, faded toward the centre) that reacts to the
	pointer like something gliding over water: a soft wake follows the pointer and the dots swell
	and drift along its direction, then settle. Idle = static, loop only runs while a wake is alive,
	static under reduced motion, hidden from assistive tech.
	Flood mode (`flood` 0..1): a front sweeps from the bottom-right corner to the top-left and the dots
	behind it grow until they overlap and cover the surface (used to confirm a submit).
-->
<script lang="ts">
	import { onMount } from 'svelte';

	const GAP = 16;
	const LIFE = 1.6; // seconds a wake point lasts
	const MAX_WAKE = 36;
	const MIN_STEP = 10; // px between wake points
	const STOPS: [number, number][] = [[0, 1], [0.18, 0.8], [0.38, 0.5], [0.58, 0.25], [0.8, 0.08], [1, 0]];

	// `cover`: big light dots across the whole surface (for the green success hero); the pointer shrinks
	// them in a ripple so the background shows through, the reverse of the corner mode.
	let { flood = undefined, hidden = false, cover = false, tint = undefined }: { flood?: number; hidden?: boolean; cover?: boolean; tint?: string } = $props();

	let canvas: HTMLCanvasElement;
	let redraw: (() => void) | undefined;

	// Redraw whenever the driven flood progress changes
	$effect(() => {
		flood;
		cover;
		redraw?.();
	});

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let w = 0;
		let h = 0;
		let rgb = '37, 99, 235';
		let raf = 0;
		let visible = true;
		let lastSpawn = 0;
		let lastX = -999;
		let lastY = -999;
		const wake: { x: number; y: number; t0: number; vx: number; vy: number }[] = [];

		function readColor() {
			const hex = getComputedStyle(canvas).getPropertyValue('--primary').trim();
			const m = /^#?([0-9a-f]{6})$/i.exec(hex);
			if (m) {
				const n = parseInt(m[1], 16);
				rgb = `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
			}
		}

		// Same eased corner falloff the CSS version used
		function fadeAt(x: number, y: number) {
			const d = Math.hypot((w - x) / (0.65 * w), (h - y) / (0.95 * h));
			if (d >= 1) return 0;
			for (let i = 1; i < STOPS.length; i++) {
				if (d <= STOPS[i][0]) {
					const [d0, a0] = STOPS[i - 1];
					const [d1, a1] = STOPS[i];
					return a0 + ((a1 - a0) * (d - d0)) / (d1 - d0);
				}
			}
			return 0;
		}

		function resize() {
			const dpr = Math.min(devicePixelRatio || 1, 2);
			w = canvas.clientWidth;
			h = canvas.clientHeight;
			canvas.width = w * dpr;
			canvas.height = h * dpr;
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
			draw(performance.now());
		}

		const smooth = (t: number) => t * t * (3 - 2 * t);

		function draw(now: number) {
			const c = ctx!;
			c.clearRect(0, 0, w, h);
			const flooding = flood !== undefined;
			const diag = Math.hypot(w, h);
			const band = diag * 0.35;
			const front = (flood ?? 0) * (diag + band);
			for (let i = wake.length - 1; i >= 0; i--) if ((now - wake[i].t0) / 1000 > LIFE) wake.splice(i, 1);

			const live = wake.map((r) => {
				const age = (now - r.t0) / 1000;
				const t = age / LIFE;
				// soft blob that widens and fades as the wake spreads out behind the pointer
				return { x: r.x, y: r.y, vx: r.vx, vy: r.vy, sigma: (cover ? 80 : 46) + age * 36, strength: (cover ? 0.95 : 0.55) * (1 - t) * (1 - t) };
			});

			for (let gy = 0; gy * GAP < h + GAP; gy++) {
				for (let gx = 0; gx * GAP < w + GAP; gx++) {
					for (let layer = 0; layer < 2; layer++) {
						const ox = gx * GAP + (layer ? GAP / 2 : 0);
						const oy = gy * GAP + (layer ? GAP / 2 : 0);
						const fade = cover ? 1 : fadeAt(ox, oy);

						let e = 0;
						let dx = 0;
						let dy = 0;
						for (const r of live) {
							const k = Math.hypot(ox - r.x, oy - r.y) / r.sigma;
							const v = Math.exp(-k * k) * r.strength;
							if (v < 0.005) continue;
							e += v;
							// dots drift gently in the direction the pointer travelled
							dx += r.vx * v * 3.2;
							dy += r.vy * v * 3.2;
						}
						if (fade < 0.01 && !flooding) continue;
						// Ripples fade out with the same gradient as the dots, so nothing shows in the clear area
						e *= Math.min(1, fade * 1.4);

						const baseR = layer ? 1.6 : 2.6;
						const baseA = layer ? 0.28 : 0.45;
						let radius = baseR * (1 + 0.45 * Math.min(e, 1));
						let alpha = Math.min(1, baseA * fade + 0.26 * Math.min(e, 1));
						let col = rgb;
						if (cover) {
							const k = Math.min(e, 1);
							radius = GAP * 0.52 * (1 - 0.8 * k);
							alpha = 0.17 * (1 - 0.6 * k);
							col = '255, 255, 255';
						} else if (flooding) {
							if (tint) col = tint;
							// How far the front has passed this dot (measured from the bottom-right corner)
							const s = smooth(Math.min(1, Math.max(0, (front - Math.hypot(w - ox, h - oy)) / band)));
							radius = baseR + s * (GAP * 0.8 - baseR);
							alpha = alpha + s * (1 - alpha);
						}
						if (alpha < 0.01) continue;
						c.fillStyle = `rgba(${col}, ${alpha})`;
						c.beginPath();
						c.arc(ox + dx, oy + dy, radius, 0, Math.PI * 2);
						c.fill();
					}
				}
			}
			return live.length > 0;
		}

		function loop(t: number) {
			raf = 0;
			if (!visible) return;
			if (draw(t)) raf = requestAnimationFrame(loop);
		}

		function onMove(e: PointerEvent) {
			if (reduced || !visible || flood !== undefined) return;
			const r = canvas.getBoundingClientRect();
			const x = e.clientX - r.left;
			const y = e.clientY - r.top;
			if (x < 0 || y < 0 || x > r.width || y > r.height) return;
			if (!cover && fadeAt(x, y) < 0.08) return; // pointer outside the dotted corner: no ripple
			const now = performance.now();
			const mx = x - lastX;
			const my = y - lastY;
			const dist = Math.hypot(mx, my);
			if (lastX > -900 && (dist < MIN_STEP || now - lastSpawn < 16)) return;
			const moved = lastX > -900 && dist < 120;
			lastX = x;
			lastY = y;
			lastSpawn = now;
			wake.push({ x, y, t0: now, vx: moved ? mx / dist : 0, vy: moved ? my / dist : 0 });
			if (wake.length > MAX_WAKE) wake.shift();
			if (!raf) raf = requestAnimationFrame(loop);
		}

		redraw = () => draw(performance.now());
		readColor();
		resize();
		window.addEventListener('pointermove', onMove, { passive: true });
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
		io.observe(canvas);
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);
		const mo = new MutationObserver(() => {
			readColor();
			draw(performance.now());
		});
		mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('pointermove', onMove);
			io.disconnect();
			ro.disconnect();
			mo.disconnect();
		};
	});
</script>

<canvas
	bind:this={canvas}
	aria-hidden="true"
	class="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 {hidden ? 'opacity-0' : ''}"
></canvas>
