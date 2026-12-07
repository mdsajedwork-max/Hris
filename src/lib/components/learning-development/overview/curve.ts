// Smooth line through points without overshoot (monotone cubic, Fritsch–Carlson), as an SVG path (ld-overview-redesign)
export type Pt = [number, number];

export function smooth(pts: Pt[]): string {
	if (!pts.length) return '';
	if (pts.length < 3) return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
	const n = pts.length;
	const dx = (i: number) => pts[i + 1][0] - pts[i][0];
	const s = Array.from({ length: n - 1 }, (_, i) => (pts[i + 1][1] - pts[i][1]) / dx(i));
	const m = pts.map((_, i) => (i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2));
	for (let i = 0; i < n - 1; i++) {
		if (s[i] === 0) m[i] = m[i + 1] = 0;
		else {
			const a = m[i] / s[i];
			const b = m[i + 1] / s[i];
			const h = a * a + b * b;
			if (h > 9) {
				const t = 3 / Math.sqrt(h);
				m[i] = t * a * s[i];
				m[i + 1] = t * b * s[i];
			}
		}
	}
	let d = `M${pts[0][0]},${pts[0][1]}`;
	for (let i = 0; i < n - 1; i++) {
		const h = dx(i) / 3;
		d += ` C${pts[i][0] + h},${pts[i][1] + m[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - m[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`;
	}
	return d;
}
