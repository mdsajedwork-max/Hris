<!-- The hero call-to-action of the self-exit module: a button with a pointer-tracking glow
	 (primary: light dot wave inside the button, outline: blue glow on the border). Used by every role screen. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '$lib/components/ui';

	interface Props {
		variant?: 'primary' | 'outline' | 'danger';
		size?: 'sm' | 'md' | 'lg';
		onclick?: () => void;
		disabled?: boolean;
		leading?: Snippet;
		trailing?: Snippet;
		children: Snippet;
	}
	let { variant = 'primary', size = 'lg', onclick, disabled = false, leading, trailing, children }: Props = $props();

	// Publishes the pointer position (relative to the node) as --mx / --my for the hover glows
	function track(node: HTMLElement) {
		const move = (e: PointerEvent) => {
			const r = node.getBoundingClientRect();
			node.style.setProperty('--mx', `${e.clientX - r.left}px`);
			node.style.setProperty('--my', `${e.clientY - r.top}px`);
		};
		node.addEventListener('pointermove', move);
		return { destroy: () => node.removeEventListener('pointermove', move) };
	}
</script>

<!-- The danger variant is the primary glow on a red button -->
<span class="cta cta-{variant === 'outline' ? 'outline' : 'primary'}" class:cta-off={disabled} use:track>
	<Button {size} variant={variant === 'outline' ? 'outline' : variant === 'danger' ? 'danger' : 'primary'} {onclick} {disabled} leadingIcon={leading} trailingIcon={trailing}>
		{@render children()}
	</Button>
</span>

<style>
	/* Pointer-tracking CTAs: wrapper hosts the glow layers, the button lifts slightly on hover */
	.cta {
		position: relative;
		display: inline-flex;
		--mx: 50%;
		--my: 50%;
	}
	.cta :global(button) {
		position: relative;
		z-index: 1;
		transition: transform 180ms ease, box-shadow 180ms ease;
	}
	.cta::before,
	.cta::after {
		content: '';
		position: absolute;
		pointer-events: none;
		opacity: 0;
		transition: opacity 260ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.cta:not(.cta-off):hover::before,
	.cta:not(.cta-off):hover::after {
		opacity: 1;
	}

	/* Primary: light dot-matrix wave rises inside the button's own background and follows the pointer */
	.cta-primary::before {
		inset: 0;
		border-radius: 10px;
		z-index: 2;
		background-image: radial-gradient(circle closest-side, rgba(255, 255, 255, 0.3) 1.3px, transparent 1.8px);
		background-size: 7px 7px;
		-webkit-mask-image: radial-gradient(ellipse 90px 42px at var(--mx) 50%, #000 0%, rgba(0, 0, 0, 0.45) 55%, transparent 100%);
		mask-image: radial-gradient(ellipse 90px 42px at var(--mx) 50%, #000 0%, rgba(0, 0, 0, 0.45) 55%, transparent 100%);
		-webkit-mask-size: 100% 300%;
		mask-size: 100% 300%;
		-webkit-mask-repeat: no-repeat;
		mask-repeat: no-repeat;
		-webkit-mask-position: 0 0;
		mask-position: 0 0;
		transition: opacity 260ms ease, -webkit-mask-position 420ms cubic-bezier(0.22, 1, 0.36, 1), mask-position 420ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.cta-primary:not(.cta-off):hover::before {
		-webkit-mask-position: 0 40%;
		mask-position: 0 40%;
	}

	/* Outline: blue glow on the border only, strongest near the pointer */
	.cta-outline::after {
		inset: 0;
		border-radius: 10px;
		padding: 1.5px;
		background: radial-gradient(circle 80px at var(--mx) var(--my), var(--primary) 0%, color-mix(in srgb, var(--primary) 35%, transparent) 45%, transparent 100%);
		-webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
		-webkit-mask-composite: xor;
		mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
		mask-composite: exclude;
		z-index: 2;
	}
</style>
