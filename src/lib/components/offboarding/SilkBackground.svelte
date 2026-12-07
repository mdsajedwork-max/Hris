<!--
	Silk background: a raw-WebGL port of the "Silk" shader background from React Bits
	(https://reactbits.dev/backgrounds/silk, MIT + Commons Clause), tuned to be gentle.
	Decorative only: no pointer events, hidden from assistive tech, paused when unseen.
-->
<script lang="ts">
	interface Props {
		color?: string;
	}

	let { color = '#10b981' }: Props = $props();

	// Tuning constants
	const SPEED = 1.5; // demo default is 5
	const SCALE = 0.45; // fold density multiplier (lower = wider, calmer folds)
	const ROTATION = 0;
	const NOISE = 0.25; // grain, demo default is 1.5
	const PATTERN_FLOOR = 0.72; // darkest fold as a share of the base colour (demo: 0.2)
	const PX_PER_UNIT = 400; // css pixels covered by one shader unit
	const RENDER_SCALE = 0.5; // share of css resolution actually rendered
	const FRAME_MS = 1000 / 30;

	const VERT = `
		attribute vec2 aPos;
		varying vec2 vUv;
		void main() {
			vUv = aPos * 0.5 + 0.5;
			gl_Position = vec4(aPos, 0.0, 1.0);
		}
	`;

	const FRAG = `
		precision mediump float;
		varying vec2 vUv;
		uniform float uTime;
		uniform vec3 uColor;
		uniform float uSpeed;
		uniform float uScale;
		uniform float uRotation;
		uniform float uNoise;
		uniform float uFloor;
		uniform vec2 uSize;

		const float e = 2.71828182845904523536;

		float noise(vec2 texCoord) {
			float G = e;
			vec2 r = (G * sin(G * texCoord));
			return fract(r.x * r.y * (1.0 + texCoord.x));
		}

		vec2 rotateUvs(vec2 uv, float angle) {
			float c = cos(angle);
			float s = sin(angle);
			mat2 rot = mat2(c, -s, s, c);
			return rot * uv;
		}

		void main() {
			float rnd = noise(gl_FragCoord.xy);
			vec2 uv = rotateUvs(vUv * uSize / ${PX_PER_UNIT.toFixed(1)} * uScale, uRotation);
			vec2 tex = uv;
			float tOffset = uSpeed * uTime;

			tex.y += 0.03 * sin(8.0 * tex.x - tOffset);

			float pattern = 0.6 +
				0.4 * sin(5.0 * (tex.x + tex.y +
					cos(3.0 * tex.x + 5.0 * tex.y) +
					0.02 * tOffset) +
					sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));

			// compress the demo's 0.2..1.0 range so folds stay gentle and text stays readable
			float p = uFloor + (1.0 - uFloor) * clamp((pattern - 0.2) / 0.8, 0.0, 1.0);
			float grain = rnd / 15.0 * uNoise;
			vec3 result = uColor * p - vec3(grain);
			// faint sheen on the brightest folds
			result = mix(result, vec3(1.0), smoothstep(0.88, 1.0, p) * 0.1);
			gl_FragColor = vec4(clamp(result, 0.0, 1.0), 1.0);
		}
	`;

	let canvas = $state<HTMLCanvasElement>();
	let supported = $state(true);

	function hexToRgb(hex: string): [number, number, number] {
		const h = hex.replace('#', '');
		const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
		return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
	}

	function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
		const sh = gl.createShader(type);
		if (!sh) return null;
		gl.shaderSource(sh, src);
		gl.compileShader(sh);
		if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
			gl.deleteShader(sh);
			return null;
		}
		return sh;
	}

	$effect(() => {
		const el = canvas;
		if (!el) return;

		const gl = el.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
		const vs = gl && compile(gl, gl.VERTEX_SHADER, VERT);
		const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAG);
		const prog = gl && vs && fs ? gl.createProgram() : null;
		if (!gl || !vs || !fs || !prog) {
			supported = false;
			return;
		}
		gl.attachShader(prog, vs);
		gl.attachShader(prog, fs);
		gl.linkProgram(prog);
		if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
			supported = false;
			return;
		}
		gl.useProgram(prog);

		const buf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
		const loc = gl.getAttribLocation(prog, 'aPos');
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

		const u = (n: string) => gl.getUniformLocation(prog, n);
		const uTime = u('uTime');
		gl.uniform3fv(u('uColor'), hexToRgb(color));
		gl.uniform1f(u('uSpeed'), SPEED);
		gl.uniform1f(u('uScale'), SCALE);
		gl.uniform1f(u('uRotation'), ROTATION);
		gl.uniform1f(u('uNoise'), NOISE);
		gl.uniform1f(u('uFloor'), PATTERN_FLOOR);
		const uSize = u('uSize');

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let visible = true;
		let inView = true;
		let raf = 0;
		let last = 0;
		let time = 5; // start away from t=0 so the first frame already has folds

		function resize() {
			const w = Math.max(1, Math.round(el!.clientWidth * RENDER_SCALE));
			const h = Math.max(1, Math.round(el!.clientHeight * RENDER_SCALE));
			if (el!.width !== w || el!.height !== h) {
				el!.width = w;
				el!.height = h;
				gl!.viewport(0, 0, w, h);
			}
			gl!.uniform2f(uSize, el!.clientWidth, el!.clientHeight);
		}

		function draw() {
			resize();
			gl!.uniform1f(uTime, time);
			gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
		}

		function frame(now: number) {
			raf = requestAnimationFrame(frame);
			if (now - last < FRAME_MS) return;
			time += Math.min((now - last) / 1000, 0.1) * 0.1; // demo pace: 0.1 x seconds, clamped after pauses
			last = now;
			draw();
		}

		function start() {
			if (reduced || raf || !visible || !inView) return;
			last = performance.now();
			raf = requestAnimationFrame(frame);
		}

		function stop() {
			if (raf) cancelAnimationFrame(raf);
			raf = 0;
		}

		draw();

		const onVisibility = () => {
			visible = document.visibilityState === 'visible';
			visible && inView ? start() : stop();
		};
		document.addEventListener('visibilitychange', onVisibility);

		const io = new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			visible && inView ? start() : stop();
		});
		io.observe(el);

		const ro = new ResizeObserver(() => draw());
		ro.observe(el);

		start();

		return () => {
			stop();
			io.disconnect();
			ro.disconnect();
			document.removeEventListener('visibilitychange', onVisibility);
			gl.deleteProgram(prog);
			gl.deleteShader(vs);
			gl.deleteShader(fs);
			gl.deleteBuffer(buf);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		};
	});
</script>

{#if supported}
	<canvas bind:this={canvas} class="absolute inset-0 z-0 h-full w-full pointer-events-none" aria-hidden="true"></canvas>
{/if}
