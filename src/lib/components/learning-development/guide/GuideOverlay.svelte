<!-- The demo guide on screen (ld-demo-guide; motion and Bangla: ld-demo-guide-bangla-motion). The page dimmed, the step's target
	 in full colour with a blue outline that glides on a spring and glows once on landing, and a white bubble with black text that
	 follows it, pops in on each step, and says it all in English or Bangla. The layer takes every click; Esc ends, arrows move.
	 On a task step (ld-demo-guide-practice) the target takes clicks and the rest of the page doesn't; the guide moves on once it's done. -->
<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { Spring } from 'svelte/motion';
	import { fade, fly, scale } from 'svelte/transition';
	import { backOut, cubicIn } from 'svelte/easing';
	import { Check } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import LangToggle from './LangToggle.svelte';
	import { guide } from '$lib/data/learning-development/guide/guide.svelte';
	import { AS_LABEL, textOf } from '$lib/data/learning-development/guide/steps';
	import { digits, scoreLine, stepOf, UI } from '$lib/data/learning-development/guide/i18n';

	const PAD = 8;
	const GAP = 14;
	const WAIT = 2000;
	const DIM = '0 0 0 9999px rgb(0 0 0 / 0.55)';
	const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	/** Reduce motion: springs, pops, slides and shakes become instant; fades stay */
	const d = (ms: number) => (reduced ? 0 : ms);

	type Box = { x: number; y: number; w: number; h: number };
	// A small overshoot that settles in about 450 ms
	const box = new Spring<Box>({ x: 0, y: 0, w: 0, h: 0 }, { stiffness: 0.12, damping: 0.55 });
	const progress = new Spring(0, { stiffness: 0.1, damping: 0.6 });

	let has = $state(false);
	let vw = $state(0);
	let vh = $state(0);
	let bubble = $state<HTMLDivElement>();
	let spotEl = $state<HTMLDivElement>();
	let bh = $state(0);
	/** The task step's work is done; a click outside its target asked for help */
	let taskOk = $state(false);
	let hint = $state(false);

	const step = $derived(guide.running ? guide.step : undefined);
	const x = $derived(guide.ctx);
	const lang = $derived(guide.lang);
	const narrow = $derived(vw > 0 && vw < 640);
	const map = $derived(guide.script === 'map');
	const actIds = $derived(Object.keys(guide.acts).map(Number));

	function glow() {
		if (reduced || !spotEl) return;
		const ring = (a: number, r: number) => `${DIM}, 0 0 0 ${r}px color-mix(in srgb, var(--color-primary) ${a}%, transparent)`;
		spotEl.animate([{ boxShadow: ring(55, 0) }, { boxShadow: ring(0, 16) }], { duration: 700, easing: 'ease-out' });
	}

	// Find the step's target (waiting for its screen to open), scroll it into view once, then let the spotlight spring to it every
	// frame; it glows once when it lands. ponytail: one rect read per frame; observers if it ever shows in a profile.
	$effect(() => {
		const target = step?.card ? undefined : step?.target;
		const task = step?.card ? undefined : step?.task;
		guide.index;
		if (!guide.running) return;
		taskOk = hint = false;
		// Already done on arrival (Back): Next is enabled and the guide doesn't move on by itself
		let entry: boolean | null = null;
		let fired = false;
		let raf = 0;
		let scrolled = false;
		let landed = false;
		let visible = untrack(() => has);
		const from = performance.now();
		const loop = () => {
			vw = innerWidth;
			vh = innerHeight;
			// On a task, a dialog the user opened (a lesson editor, say) takes the spotlight until it closes
			const dialog = task ? [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].find((d) => d !== bubble && d.getBoundingClientRect().width > 0) : undefined;
			const el = dialog ?? (target ? document.querySelector<HTMLElement>(`[data-guide="${target}"]`) : null);
			if (el && !scrolled) {
				// A section taller than most of the window shows from its top, so its heading says what it is
				const tall = el.getBoundingClientRect().height > innerHeight * 0.6;
				el.style.scrollMarginTop = tall ? '88px' : '';
				el.scrollIntoView({ block: tall ? 'start' : 'center', behavior: reduced ? 'auto' : 'smooth' });
				scrolled = true;
			}
			const r = el?.getBoundingClientRect();
			if (r && r.width && r.height) {
				const next = { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
				if (!visible || reduced) box.set(next, { instant: true });
				else box.target = next;
				visible = has = true;
				const c = box.current;
				if (!landed && Math.abs(c.x - next.x) < 1 && Math.abs(c.y - next.y) < 1 && Math.abs(c.w - next.w) < 1 && Math.abs(c.h - next.h) < 1) {
					landed = true;
					glow();
				}
			} else if (!target || performance.now() - from > WAIT) visible = has = false;
			if (task && guide.ctx) {
				const ok = task.done(guide.ctx);
				entry ??= ok;
				if (ok !== taskOk) taskOk = ok;
				if (ok && !entry && !fired) {
					fired = true;
					guide.complete();
				}
			}
			raf = requestAnimationFrame(loop);
		};
		// Untracked: the frame reads and writes state (taskOk, the spring), which must not re-run this effect and reset the step
		untrack(loop);
		return () => cancelAnimationFrame(raf);
	});

	// A task step: clicks outside its target and the bubble are stopped, and the spotlight pulses to say where
	$effect(() => {
		const target = step?.task && !step.card ? step.target : undefined;
		if (!guide.running || !target) return;
		const block = (e: Event) => {
			const t = e.target as Node;
			if (bubble?.contains(t) || document.querySelector(`[data-guide="${target}"]`)?.contains(t) || (t as Element).closest?.('[role="dialog"]')) return;
			e.preventDefault();
			e.stopPropagation();
			if (e.type === 'pointerdown') {
				hint = true;
				glow();
			}
		};
		const kinds = ['pointerdown', 'mousedown', 'click', 'dblclick'];
		for (const k of kinds) document.addEventListener(k, block, true);
		return () => kinds.forEach((k) => document.removeEventListener(k, block, true));
	});

	// The progress bar fills on a spring
	$effect(() => {
		const v = guide.running ? (guide.index + 1) / guide.steps.length : 0;
		if (reduced) progress.set(v, { instant: true });
		else progress.target = v;
	});

	// Focus the blue button on every step
	$effect(() => {
		guide.index;
		if (guide.running) tick().then(() => bubble?.querySelector<HTMLButtonElement>('button[data-primary]')?.focus());
	});

	// A failed action shakes the bubble once
	$effect(() => {
		if (guide.error && bubble && !reduced) untrack(() => bubble!.animate([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '-3px' }, { translate: '0' }], { duration: 320 }));
	});

	const W = $derived(Math.min(360, vw - 32));
	/** Below the spotlight if it fits, else above, else at the bottom of the window over a tall section; follows the spring, clamped to the window */
	const pos = $derived.by(() => {
		const centre = { left: (vw - W) / 2, top: Math.max(16, (vh - bh) / 2) };
		if (!has) return centre;
		const b = box.current;
		const left = Math.min(Math.max(b.x + b.w / 2 - W / 2, 16), vw - W - 16);
		if (b.y + b.h + GAP + bh < vh - 16) return { left, top: b.y + b.h + GAP };
		if (b.y - GAP - bh > 16) return { left, top: b.y - GAP - bh };
		return { left, top: Math.max(16, vh - bh - 24) };
	});

	/** On the way out the bubble shrinks towards the dev simulator's corner */
	function toCorner(node: Element, { duration }: { duration: number }) {
		const r = node.getBoundingClientRect();
		const dx = innerWidth - 36 - (r.left + r.width / 2);
		const dy = innerHeight - 36 - (r.top + r.height / 2);
		return { duration, easing: cubicIn, css: (t: number, u: number) => `transform: translate(${dx * u}px, ${dy * u}px) scale(${0.2 + 0.8 * t}); opacity: ${t}` };
	}

	function onkey(e: KeyboardEvent) {
		if (!guide.running) return;
		// Typing in a task's field keeps its own keys
		if (e.key !== 'Escape' && (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]')) return;
		if (e.key === 'Escape') (e.preventDefault(), guide.end());
		else if (e.key === 'ArrowRight') (e.preventDefault(), guide.next());
		else if (e.key === 'ArrowLeft') (e.preventDefault(), guide.back());
		else if (e.key === 'Tab' && bubble && !step?.task) {
			// Keep focus in the bubble (a task's target needs it too)
			const items = [...bubble.querySelectorAll<HTMLElement>('button:not([disabled])')];
			const i = items.indexOf(document.activeElement as HTMLElement);
			e.preventDefault();
			items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
		}
	}
</script>

<svelte:window onkeydown={onkey} />

{#if guide.running && step && x}
	<div class="fixed inset-0 z-[70] {step.task ? 'pointer-events-none' : ''}" role="presentation" in:fade={{ duration: 180 }} out:fade={{ duration: 320 }}>
		{#if has}
			<div bind:this={spotEl} class="pointer-events-none fixed rounded-xl outline-2 outline-primary" style="left: {box.current.x}px; top: {box.current.y}px; width: {box.current.w}px; height: {box.current.h}px; box-shadow: {DIM};" transition:fade={{ duration: 150 }}></div>
		{:else}
			<div class="fixed inset-0 bg-black/55" transition:fade={{ duration: 150 }}></div>
		{/if}

		<div
			bind:this={bubble}
			bind:offsetHeight={bh}
			role="dialog"
			aria-modal="true"
			aria-labelledby="guide-title"
			aria-describedby="guide-text"
			{lang}
			class="pointer-events-auto fixed overflow-hidden rounded-xl bg-white px-4 pb-4 pt-5 text-neutral-900 shadow-2xl {narrow ? 'inset-x-4 bottom-4' : ''}"
			style="font-family: Inter, 'Noto Sans Bengali', sans-serif; {narrow ? '' : `left: ${pos.left}px; top: ${pos.top}px; width: ${W}px;`}"
			in:scale={{ start: 0.9, duration: d(280), easing: backOut }}
			out:toCorner={{ duration: d(320) }}
		>
			<div class="absolute inset-x-0 top-0 h-[3px] bg-neutral-100" aria-hidden="true"><div class="h-full rounded-r-full bg-primary" style="width: {progress.current * 100}%"></div></div>

			<div class="flex items-center gap-2">
				{#if map}
					<span class="min-w-0 truncate rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-semibold text-primary">{guide.acts[step.act][lang]}</span>
				{:else}
					<!-- Whose perspective this step is watched from, then the act (a picker that jumps to any act) -->
					<span class="shrink-0 rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-white">{UI.watching[lang]} {AS_LABEL[step.as][lang]}</span>
					<select class="min-w-0 flex-1 truncate rounded-md border-0 bg-primary-soft py-0.5 pl-1.5 pr-6 text-[11px] font-semibold text-primary" aria-label={UI.jump[lang]} value={step.act} disabled={guide.busy} onchange={(e) => guide.jump(Number(e.currentTarget.value))}>
						{#each actIds as a (a)}<option value={a}>{digits(a, lang)}. {guide.acts[a][lang]}</option>{/each}
					</select>
				{/if}
				<span class="ml-auto shrink-0"><LangToggle /></span>
			</div>
			<div class="mt-2 flex items-center gap-1" aria-hidden="true">
				{#each actIds as a (a)}<span class="h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none {a === step.act ? 'w-4 bg-primary' : a < step.act ? 'w-1.5 bg-primary' : 'w-1.5 bg-neutral-200'}"></span>{/each}
				<span class="ml-auto text-[11px] text-neutral-500">{stepOf(guide.index + 1, guide.steps.length, lang)}</span>
			</div>

			{#key guide.index}
				<div in:scale={{ start: step.card ? 0.85 : 0.95, duration: d(step.card ? 380 : 260), easing: backOut, opacity: 0 }}>
					{#if step.card}<p class="mt-3 inline-block rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white" in:scale={{ start: 0.6, delay: d(120), duration: d(300), easing: backOut }}>{UI.newRole[lang]}</p>{/if}
					{#key lang}
						<div in:fly={{ y: reduced ? 0 : 4, duration: d(180) }}>
							<h2 id="guide-title" class="mt-2 text-base font-bold leading-snug">{textOf(step.title, x, lang)}</h2>
							<p id="guide-text" class="mt-1.5 text-sm leading-relaxed text-neutral-700">{textOf(step.text, x, lang)}</p>
						</div>
					{/key}
				</div>
			{/key}
			{#if guide.error}<p class="mt-2 text-xs font-medium text-status-absent" role="alert">{guide.error}</p>{/if}
			{#if hint && step.task && !taskOk}<p class="mt-2 text-xs font-medium text-primary" role="status" in:fly={{ y: reduced ? 0 : 4, duration: d(180) }}>{UI.outside[lang]}</p>{/if}
			{#if guide.last && guide.taskCount}<p class="mt-3 rounded-lg bg-primary-soft px-3 py-2 text-xs font-semibold text-primary">{scoreLine(guide.score, guide.taskCount, lang)}</p>{/if}

			<div class="mt-4 flex items-center gap-2">
				<button type="button" class="text-xs font-semibold text-neutral-500 transition-colors hover:text-neutral-900" onclick={() => guide.end()}>{UI.skip[lang]}</button>
				<span class="ml-auto flex items-center gap-2">
					{#if step.task && !taskOk && !guide.done}<button type="button" class="rounded-lg px-2 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary-soft active:scale-95" disabled={guide.busy} onclick={() => guide.showMe()}>{UI.showMe[lang]}</button>{/if}
					{#if map && guide.last}<button type="button" class="rounded-lg px-2 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary-soft active:scale-95" onclick={() => guide.toJourney()}>{UI.journey[lang]}</button>{/if}
					{#if guide.index > 0}<button type="button" class="rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-600 transition-all hover:bg-neutral-100 active:scale-95" onclick={() => guide.back()}>{UI.back[lang]}</button>{/if}
					<Button size="sm" data-primary class="min-w-24 hover:-translate-y-px active:scale-95 motion-reduce:transform-none" disabled={!!step.task && !taskOk && !guide.busy && !guide.done} onclick={() => guide.next()}>
						{#if guide.busy}
							<span class="inline-block size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" role="status" aria-label="…"></span>
						{:else if guide.done}
							<span class="inline-flex items-center gap-1" in:scale={{ start: 0.5, duration: d(280), easing: backOut }}><Check class="h-4 w-4" />{UI.done[lang]}</span>
						{:else}
							{step.action ? textOf(step.action.label, x, lang) : step.task && !taskOk ? UI.waiting[lang] : guide.last ? UI.finish[lang] : UI.next[lang]}
						{/if}
					</Button>
				</span>
			</div>
		</div>
	</div>
{/if}
