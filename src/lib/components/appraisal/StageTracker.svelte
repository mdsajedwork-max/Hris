<!-- The cycle's 8 stages as a bento grid, same look as the self-exit "Your journey": big faded number, owner,
	 name and what happens. The number jumps the cycle there (for testing); with `onSelect` the card opens that step. -->
<script lang="ts">
	import { Check } from '@lucide/svelte';
	import type { StageId } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	let { selected, onSelect }: { selected?: StageId; onSelect?: (id: StageId) => void } = $props();

	const cycle = $derived(store.cycle);

	const OWNER: Record<StageId, string> = {
		setup: 'HR',
		'topic-review': 'Employee',
		'self-rating': 'Employee',
		'supervisor-rating': 'Supervisor',
		calculation: 'HR',
		'result-published': 'HR',
		'dispute-window': 'Employee',
		closed: 'HR'
	};
</script>

<section aria-labelledby="stages-title">
	<div class="flex flex-wrap items-end justify-between gap-2">
		<div>
			<h2 id="stages-title" class="text-lg font-bold text-text-primary">{cycle.name}</h2>
			<p class="mt-0.5 text-xs text-text-muted">{cycle.stages.length} stages from setup to close · {cycle.period}</p>
		</div>
		<p class="text-xs text-text-muted">
			Stage <strong class="text-text-primary">{store.stageIndex + 1}</strong> of {cycle.stages.length}
			{#if cycle.stage !== 'closed'}<span class="mx-1">·</span>ends <strong class="text-text-secondary">{store.currentStage.end}</strong>{/if}
		</p>
	</div>

	<ol class="mt-4 grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default sm:grid-cols-2 xl:grid-cols-4" aria-label="Appraisal stages">
		{#each cycle.stages as s, i (s.id)}
			{@const st = store.stageState(s.id)}
			{@const isSel = selected === s.id}
			<li class="relative transition-colors {isSel ? 'bg-primary-soft' : st === 0 ? 'bg-[color-mix(in_srgb,var(--primary-soft)_45%,var(--bg-surface))]' : 'bg-surface'} {onSelect && !isSel ? 'hover:bg-inset' : ''}" aria-current={st === 0 ? 'step' : undefined}>
				<div class="flex h-full flex-col px-4 py-3">
					<div class="flex items-start justify-between gap-2">
						<button
							type="button"
							title="Jump the cycle to {s.name} (for testing)"
							aria-label="Jump to stage {i + 1}: {s.name}"
							onclick={() => {
								store.demoSetStage(s.id);
								onSelect?.(s.id);
							}}
							class="relative z-10 rounded-md text-2xl font-extrabold leading-none outline-none transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-primary/25 {st === -1
								? 'text-status-present/60'
								: st === 0
									? 'text-primary'
									: 'text-text-muted/40'}"
						>
							{#if st === -1}<Check class="h-6 w-6" strokeWidth={3} />{:else}{String(i + 1).padStart(2, '0')}{/if}
						</button>
						<div class="text-right">
							<p class="text-[11px] font-medium text-text-muted">{OWNER[s.id]}</p>
							<p class="text-[11px] font-medium {st === 0 ? 'text-primary' : 'text-text-muted'}">{#if st === -1}Done{:else if st === 0 && s.id !== 'closed'}In progress · due {s.end}{:else if s.id === 'closed'}{s.start}{:else}Opens {s.start}{/if}</p>
						</div>
					</div>
					{#if onSelect}
						<!-- Stretched button: the whole card opens the step -->
						<button type="button" onclick={() => onSelect(s.id)} aria-current={isSel ? 'page' : undefined} class="mt-2 text-left outline-none after:absolute after:inset-0 focus-visible:underline">
							<h3 class="text-sm font-bold {isSel ? 'text-primary' : st === 1 ? 'text-text-secondary' : 'text-text-primary'}">{s.name}</h3>
						</button>
					{:else}
						<h3 class="mt-2 text-sm font-bold {st === 1 ? 'text-text-secondary' : 'text-text-primary'}">{s.name}</h3>
					{/if}
				</div>
			</li>
		{/each}
	</ol>
</section>
