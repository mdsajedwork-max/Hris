<!-- All / Running / Upcoming / Ended chips over a list of trainings (design D9) -->
<script lang="ts">
	import { TIMING_LABEL, timing, type Timing } from '$lib/data/learning-development/training/lifecycle';
	import type { Training } from '$lib/data/learning-development/training/types';
	import { pill } from './learn/pill';

	let { value = $bindable('all'), trainings, today }: { value?: Timing | 'all'; trainings: Training[]; today: string } = $props();

	const OPTIONS: (Timing | 'all')[] = ['all', 'running', 'upcoming', 'ended'];
	const count = (o: Timing | 'all') => (o === 'all' ? trainings.length : trainings.filter((t) => timing(t, today) === o).length);
</script>

<!-- Offboarding pill tabs (Team Exits) -->
<div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Timing">
	{#each OPTIONS as o (o)}
		<button
			type="button"
			role="tab"
			aria-selected={value === o}
			onclick={() => (value = o)}
			class={pill(value === o)}
		>
			{o === 'all' ? 'All' : TIMING_LABEL[o]} <span class="text-text-muted">{count(o)}</span>
		</button>
	{/each}
</div>
