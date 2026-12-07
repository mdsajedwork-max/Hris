<!-- A course leaderboard: podium for the top three, a ranked list below, the learner's own place always visible.
	 Motion is subtle and runs once (podium rise, score count-up, bar fill); rows re-order smoothly on a course change.
	 Everything appears in its final state under reduced motion. -->
<script lang="ts">
	import { fade } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { LeaderRow } from '$lib/data/learning-development/progress/points';

	interface Props {
		rows: LeaderRow[];
		meId: string;
		/** Changes with the course, so the entrance plays again */
		courseKey: string;
	}
	let { rows, meId, courseKey }: Props = $props();

	const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const ms = reduced ? 0 : 220;

	const podium = $derived(rows.length >= 3);
	const top = $derived(podium ? [rows[1], rows[0], rows[2]] : []);
	const list = $derived(rows.slice(podium ? 3 : 0, 10));
	const me = $derived(rows.find((r) => r.employeeId === meId));
	const meBelow = $derived(me && me.rank > 10 ? me : undefined);
	const aboveMe = $derived(meBelow ? rows[meBelow.rank - 2] : undefined);

	const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
	const hue = (id: string) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 11);
	const label = (r: LeaderRow) => (r.employeeId === meId ? 'You' : r.name);
	const gap = (r: LeaderRow) => (rows[r.rank - 2] ? rows[r.rank - 2].score - r.score : null);
	const BLOCK: Record<number, { tint: string; h: number; delay: number }> = {
		1: { tint: 'bg-amber-300 text-amber-950 dark:bg-amber-400/80', h: 112, delay: 140 },
		2: { tint: 'bg-slate-300 text-slate-900 dark:bg-slate-400/70', h: 80, delay: 0 },
		3: { tint: 'bg-orange-300 text-orange-950 dark:bg-orange-400/70', h: 60, delay: 280 }
	};

	/** Animate a size from 0 to its value once the node is on screen */
	function grow(node: HTMLElement, o: { prop: 'width' | 'height'; to: string; delay?: number }) {
		const set = (v: string) => (node.style[o.prop] = v);
		if (reduced) return void set(o.to);
		set('0');
		const id = setTimeout(() => requestAnimationFrame(() => set(o.to)), 40 + (o.delay ?? 0));
		return {
			update: (n: typeof o) => set(n.to),
			destroy: () => clearTimeout(id)
		};
	}
	/** Count a number up from 0 */
	function count(node: HTMLElement, o: { to: number; delay?: number }) {
		if (reduced) return void (node.textContent = `${o.to}%`);
		let raf = 0;
		node.textContent = '0%';
		const id = setTimeout(() => {
			const t0 = performance.now();
			const tick = (now: number) => {
				const p = Math.min((now - t0) / 800, 1);
				node.textContent = `${Math.round(o.to * (1 - Math.pow(1 - p, 3)))}%`;
				if (p < 1) raf = requestAnimationFrame(tick);
			};
			raf = requestAnimationFrame(tick);
		}, o.delay ?? 0);
		return {
			destroy: () => (clearTimeout(id), cancelAnimationFrame(raf))
		};
	}
</script>

{#if !rows.length}
	<p class="text-sm text-text-muted">Nobody is ranked on this course yet.</p>
{:else}
	<div class="grid gap-4 lg:grid-cols-2" data-guide="leaderboard">
		{#if podium}
			{#key courseKey}
				<div class="flex items-end justify-center gap-3 rounded-xl border border-border-default bg-surface px-5 pt-6 sm:gap-5" aria-label="Top three">
					{#each top as r (r.employeeId)}
						{@const b = BLOCK[r.rank]}
						<div class="flex w-1/3 max-w-40 flex-col items-center text-center">
							<p class="max-w-full truncate text-sm font-bold {r.employeeId === meId ? 'text-primary' : 'text-text-primary'}">{label(r)}</p>
							<p class="mb-2 text-xs font-semibold tabular-nums text-text-secondary"><span use:count={{ to: r.score, delay: b.delay }}>{r.score}%</span></p>
							<!-- Waving figure: the avatar is the head; rank 1 cheers with both arms -->
							<div class="dancer flex flex-col items-center" style="--d: {b.delay}ms">
							<span
								class="avatar relative z-10 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full text-sm font-bold text-white ring-2 ring-surface {r.rank === 1 ? 'shimmer h-14 w-14 text-base' : ''}"
								style="background: hsl({hue(r.employeeId)} 55% 42%)"
							>{initials(r.name)}</span>
							<svg viewBox="0 0 60 64" class="-mt-1 h-16 w-16" style="color: hsl({hue(r.employeeId)} 45% 50%); --d: {b.delay}ms" aria-hidden="true">
								<g stroke="currentColor" stroke-width="7" stroke-linecap="round" fill="none">
									<path d="M30 6 V34" />
									<path d="M30 34 L22 60 M30 34 L38 60" />
									<path class="arm wave-r" d="M30 12 L46 2" />
									{#if r.rank === 1}<path class="arm wave-l" d="M30 12 L14 2" />{:else}<path d="M30 12 L18 30" />{/if}
								</g>
							</svg>
							</div>
							<div class="flex w-full items-start justify-center overflow-hidden rounded-t-lg pt-2 text-lg font-extrabold {b.tint}" style="height: 0" use:grow={{ prop: 'height', to: `${b.h}px`, delay: b.delay }}>#{r.rank}</div>
						</div>
					{/each}
				</div>
			{/key}
		{/if}

		<ol class="divide-y divide-border-default rounded-xl border border-border-default bg-surface {podium ? '' : 'lg:col-span-2'}">
			{#each list as r, i (r.employeeId)}
				{@const mine = r.employeeId === meId}
				{@const g = gap(r)}
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<li
					class="group relative flex items-center gap-3 px-4 py-3 first:rounded-t-xl last:rounded-b-xl transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-inset focus-within:bg-inset {mine ? 'bg-primary-soft' : ''}"
					animate:flip={{ duration: ms }}
					out:fade|local={{ duration: ms }}
					tabindex="0"
				>
					<span class="w-8 shrink-0 text-center text-sm font-extrabold tabular-nums text-text-muted">#{r.rank}</span>
					<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style="background: hsl({hue(r.employeeId)} 55% 42%)">{initials(r.name)}</span>
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm"><span class="font-semibold text-text-primary">{label(r)}</span> <span class="text-xs text-text-muted">· {r.department}</span></span>
						<span class="mt-1 block h-1 overflow-hidden rounded-full bg-border-default">
							<span class="bar block h-full rounded-full bg-primary/70 transition-[width,background-color] duration-700 ease-out group-hover:bg-primary" use:grow={{ prop: 'width', to: `${r.score}%`, delay: i * 40 }}></span>
						</span>
					</span>
					<span class="w-12 shrink-0 text-right text-sm font-bold tabular-nums text-text-primary">{r.score}%</span>

					<span class="pointer-events-none absolute right-3 top-full z-20 mt-1 hidden whitespace-nowrap rounded-lg bg-surface px-3 py-2 text-left text-xs shadow-lg group-hover:block group-focus-within:block">
						<b class="block text-text-primary">{r.name}</b>
						<span class="block text-text-secondary">{r.department}{r.completedAt ? ` · completed ${formatDate(r.completedAt)}` : ''}</span>
						{#if g !== null}<span class="block text-text-muted">{g === 0 ? 'Level with' : `${g} point${g === 1 ? '' : 's'} behind`} #{r.rank - 1}</span>{/if}
					</span>
				</li>
			{/each}
		</ol>

		{#if meBelow}
			<div class="sticky bottom-0 flex items-center gap-3 rounded-xl lg:col-start-2 border border-border-default bg-primary-soft px-4 py-3 text-sm shadow-[0_-6px_12px_-8px_rgba(15,23,42,0.25)]">
				<span class="w-8 shrink-0 text-center font-extrabold tabular-nums text-primary">#{meBelow.rank}</span>
				<span class="flex-1 font-semibold text-text-primary">You{#if aboveMe} <span class="text-xs font-normal text-text-secondary">· {aboveMe.score - meBelow.score === 0 ? 'level with' : `${aboveMe.score - meBelow.score} point${aboveMe.score - meBelow.score === 1 ? '' : 's'} to reach`} #{aboveMe.rank}</span>{/if}</span>
				<span class="font-bold tabular-nums text-text-primary">{meBelow.score}%</span>
			</div>
		{/if}
	</div>
{/if}

<style>
	.shimmer::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(110deg, transparent 35%, rgb(255 255 255 / 0.55) 50%, transparent 65%);
		transform: translateX(-120%);
		animation: sweep 1s ease-out 1s 1 forwards;
	}
	@keyframes sweep {
		to {
			transform: translateX(120%);
		}
	}
	/* Whole figure hops and sways from the feet, in time with the wave */
	.dancer {
		transform-origin: 50% 100%;
		animation: dance 1.6s ease-in-out var(--d) infinite;
	}
	@keyframes dance {
		0%, 60%, 100% { transform: translateY(0) rotate(0) scaleY(1); }
		10% { transform: translateY(0) scaleY(0.94); }
		20% { transform: translateY(-8px) rotate(-6deg) scaleY(1.03); }
		35% { transform: translateY(0) rotate(0) scaleY(0.96); }
		45% { transform: translateY(-6px) rotate(6deg) scaleY(1.02); }
	}
	.arm {
		transform-box: view-box;
		transform-origin: 30px 12px;
		animation: wave 1.6s ease-in-out var(--d) infinite;
	}
	.wave-l {
		animation-name: wave-l;
	}
	@keyframes wave {
		0%, 60%, 100% { transform: rotate(0); }
		15%, 45% { transform: rotate(-25deg); }
		30% { transform: rotate(15deg); }
	}
	@keyframes wave-l {
		0%, 60%, 100% { transform: rotate(0); }
		15%, 45% { transform: rotate(25deg); }
		30% { transform: rotate(-15deg); }
	}
	@media (prefers-reduced-motion: reduce) {
		.arm,
		.dancer {
			animation: none;
		}
		.shimmer::after {
			display: none;
		}
		.bar {
			transition: none;
		}
	}
</style>
