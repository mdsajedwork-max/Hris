// The submit hand-over shared by the employee and HR pages: the hero stays and floods blue, the form slides
// up under it, the hero text swaps, and the result (tracker or case workspace) unrolls in place.
import { cubicInOut } from 'svelte/easing';
import { Tween } from 'svelte/motion';

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class SubmitTransition {
	showForm = $state(true);
	showResult = $state(false);
	heroMode = $state<'form' | 'none' | 'result'>('form');
	busy = $state(false);
	animating = $state(false);
	/** 0 to 1 sweep that the hero's DotRipple draws */
	flood = new Tween(0, { duration: 1200, easing: cubicInOut });

	/** Back to the form (used when an employee reopens a returned request) */
	reopen() {
		this.showResult = false;
		this.heroMode = 'form';
		this.showForm = true;
	}

	/**
	 * Runs `commit` (returns falsy when validation fails), then plays the hand-over and calls `done` when the
	 * result is in place. Reduced motion swaps instantly.
	 */
	async run(commit: () => unknown, done: () => void) {
		if (this.busy) return;
		if (!commit()) return;
		this.busy = true;
		try {
			if (reduced()) {
				this.showForm = false;
				this.heroMode = 'result';
				this.showResult = true;
				done();
				return;
			}
			if (window.scrollY > 8) {
				window.scrollTo({ top: 0, behavior: 'smooth' });
				await sleep(300);
			}
			this.animating = true;
			const floodRun = (async () => {
				await this.flood.set(1);
				await sleep(600);
				await this.flood.set(0);
				this.animating = false;
			})();
			this.showForm = false; // slides up under the hero
			await sleep(450);
			this.heroMode = 'none';
			await sleep(220);
			this.heroMode = 'result';
			await sleep(120);
			this.showResult = true; // unrolls from under the hero
			await sleep(600);
			done();
			await floodRun;
		} finally {
			// Fallback so a half-finished sequence never leaves the page blank
			this.animating = false;
			this.showForm = false;
			this.heroMode = 'result';
			this.showResult = true;
			this.busy = false;
		}
	}
}
