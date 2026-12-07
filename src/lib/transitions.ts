import { cubicOut } from 'svelte/easing';

/**
 * Paper-like reveal: the node unrolls from zero height while drifting down and fading in;
 * played backwards it rolls up and drifts up. Meant for content tucked under a higher-layered header.
 */
export function paper(node: HTMLElement, { duration = 500, drift = 16 }: { duration?: number; drift?: number } = {}) {
	const height = node.scrollHeight;
	return {
		duration,
		easing: cubicOut,
		css: (t: number) => `overflow: hidden; height: ${t * height}px; opacity: ${t}; transform: translateY(${-(1 - t) * drift}px);`
	};
}
