<!--
	Flat 2D "completed" seal: solid gold scalloped badge, white disc, green check, coral ribbon tails.
	Decorative (the headline carries the meaning), so hidden from assistive tech.
-->
<script lang="ts">
	// Scalloped outline: r(theta) = R + a * cos(n * theta)
	const cx = 28;
	const cy = 26;
	const outline = Array.from({ length: 120 }, (_, i) => {
		const t = (i / 120) * Math.PI * 2;
		const r = 20 + 1.7 * Math.cos(12 * t);
		return `${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(t)).toFixed(2)},${(cy + r * Math.sin(t)).toFixed(2)}`;
	}).join(' ') + ' Z';
</script>

<svg viewBox="0 0 56 66" width="44" height="52" aria-hidden="true" focusable="false" class="block shrink-0">
	<!-- ribbon tails -->
	<path d="M17 40 L12 64 L21 58 L27 64 L30 42 Z" fill="#fb7185" />
	<path d="M39 40 L44 64 L35 58 L29 64 L26 42 Z" fill="#e11d48" />

	<!-- seal -->
	<path d={outline} fill="#fbbf24" />
	<circle cx={cx} cy={cy} r="14" fill="#ffffff" />
	<path
		d="M20.5 26.5 L26 32 L36 20.5"
		fill="none"
		stroke="#059669"
		stroke-width="4.2"
		stroke-linecap="round"
		stroke-linejoin="round"
	/>
</svg>
