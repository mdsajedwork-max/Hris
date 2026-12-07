<!-- Hero title with a one-off confetti and taka-note burst on load; plain title under reduced motion -->
<script lang="ts">
	let { title, class: className = '' }: { title: string; class?: string } = $props();

	// Confetti burst: pieces fly out from the title and drift down, deterministic so SSR and client match
	const COLORS = ['#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#fb923c', '#22d3ee'];
	const NOTES = ['/notes/taka-1000.png', '/notes/taka-500.webp', '/notes/taka-10.webp', '/notes/taka-5.webp'];
	const confetti = Array.from({ length: 28 }, (_, i) => {
		const a = (i / 28) * Math.PI * 2;
		const d = 70 + ((i * 37) % 60);
		return {
			x: `${(i * 53) % 100}%`,
			dx: `${Math.round(Math.cos(a) * d)}px`,
			dy: `${Math.round(Math.sin(a) * d * 0.6 + 40)}px`,
			rot: `${(i * 97) % 360}deg`,
			color: COLORS[i % COLORS.length],
			delay: `${(i % 7) * 60}ms`,
			round: i % 3 === 0,
			note: i % 4 === 1 ? NOTES[Math.floor(i / 4) % NOTES.length] : null
		};
	});
</script>

<h1 class="relative {className}">
	{title}
	<span class="burst" aria-hidden="true">
		{#each confetti as c, i (i)}
			{#if c.note}
				<img class="note" src={c.note} alt="" style:left={c.x} style:--dx={c.dx} style:--dy={c.dy} style:--rot={c.rot} style:animation-delay={c.delay} />
			{:else}
				<i class:round={c.round} style:left={c.x} style:--dx={c.dx} style:--dy={c.dy} style:--rot={c.rot} style:background={c.color} style:animation-delay={c.delay}></i>
			{/if}
		{/each}
	</span>
</h1>

<style>
	.burst {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.burst i {
		position: absolute;
		top: 50%;
		width: 7px;
		height: 11px;
		border-radius: 2px;
		opacity: 0;
		animation: fx-confetti 2600ms cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
	}
	/* Taka notes mixed into the confetti, sized like the paper pieces */
	.burst img.note {
		position: absolute;
		top: 50%;
		height: 11px;
		width: auto;
		border-radius: 1px;
		opacity: 0;
		animation: fx-confetti 2600ms cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
	}
	.burst i.round {
		width: 8px;
		height: 8px;
		border-radius: 9999px;
	}
	@keyframes fx-confetti {
		0% {
			opacity: 1;
			transform: translate(0, 0) rotate(0) scale(0.4);
		}
		60% {
			opacity: 1;
			transform: translate(var(--dx), var(--dy)) rotate(var(--rot)) scale(1);
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), calc(var(--dy) + 40px)) rotate(calc(var(--rot) * 2)) scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.burst {
			display: none;
		}
	}
</style>
