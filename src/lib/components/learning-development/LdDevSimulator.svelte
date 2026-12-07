<!-- Dev-only L&D simulator, kept small: you are the Super Admin, who sees every screen, so there is no role or person switch.
	 Next and Back move the open training's status and the TNA cycle through their stages; Play guide and Map tour start the
	 walk-throughs (the guide acts as each role by itself). Same floating look as the Appraisal and self-exit simulators. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Minus, SlidersHorizontal } from '@lucide/svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { resolve } from '$lib/data/learning-development/tna/workspace';
	import { guide } from '$lib/data/learning-development/guide/guide.svelte';
	import LangToggle from './guide/LangToggle.svelte';
	import { STATUS_LABEL, type TrainingStatus } from '$lib/data/learning-development/training/types';

	let open = $state(false);

	const ORDER: TrainingStatus[] = ['draft', 'pending', 'published', 'archived'];
	// The training on screen: opened on the desk (?training=), or being edited (?edit= / ?add=)
	const focusedId = $derived(page.url.searchParams.get('training') ?? page.url.searchParams.get('edit') ?? page.url.searchParams.get('add'));
	const focused = $derived(focusedId ? store.byId(focusedId) : undefined);
	const at = $derived(focused ? ORDER.indexOf(focused.status) : -1);
	const step = (d: number) => focused && ORDER[at + d] && store.setStatus(focused.id, ORDER[at + d], true);

	// The TNA cycle on screen (the one the page names), else the published or latest one
	const cycle = $derived(
		cycleStore.ready ? (page.url.pathname.startsWith('/learning-development/tna') ? resolve(page.url.searchParams, cycleStore.cycles).cycle : undefined) ?? cycleStore.published ?? [...cycleStore.cycles].sort((a, b) => b.period.localeCompare(a.period))[0] : undefined
	);
	const CYCLE_ORDER = ['draft', 'published', 'closed'] as const;
	const CYCLE_LABEL = { draft: 'Draft · Setup', published: 'Published · Collect', closed: 'Closed · Plan and deliver' } as const;
	const cAt = $derived(cycle ? CYCLE_ORDER.indexOf(cycle.status) : -1);
	let cycleErr = $state('');
	const moveCycle = (d: 1 | -1) => (cycleErr = (cycle && cycleStore.devStep(cycle.id, d)) || '');

	const btn = 'rounded px-2 py-1 font-semibold text-primary hover:bg-primary-soft disabled:text-text-muted disabled:hover:bg-transparent';
	const tag = 'w-14 px-1 text-[11px] font-semibold uppercase tracking-wide text-text-muted';
</script>

<div class="fixed bottom-4 right-4 z-50 {open ? 'w-[340px] space-y-2 rounded-lg border border-border-default bg-surface p-2 text-xs shadow-lg' : ''}">
	{#if !open}
		<button
			type="button"
			onclick={() => (open = true)}
			aria-label="Open dev simulator"
			title="Dev simulator"
			class="flex h-8 w-8 items-center justify-center rounded-full border border-border-default bg-surface text-text-muted opacity-60 outline-none transition hover:opacity-100 hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/40"
		>
			<SlidersHorizontal class="h-3.5 w-3.5" />
		</button>
	{:else}
		<div class="flex items-center justify-between border-b border-border-default pb-1">
			<span class="px-1 font-semibold text-text-muted">Dev simulator · L&D</span>
			<button type="button" class="flex h-6 w-6 items-center justify-center rounded text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Minimise dev simulator" onclick={() => (open = false)}><Minus class="h-4 w-4" /></button>
		</div>

		{#if focused}
			<div class="flex items-center gap-2">
				<span class={tag}>Training</span>
				<button type="button" class={btn} disabled={at <= 0} onclick={() => step(-1)}>Back</button>
				<span class="min-w-0 flex-1 truncate text-center"><span class="font-semibold text-text-primary">{STATUS_LABEL[focused.status]}</span> · {focused.title}</span>
				<button type="button" class={btn} disabled={at >= ORDER.length - 1} onclick={() => step(1)}>Next</button>
			</div>
		{/if}

		{#if cycle}
			<div class="flex items-center gap-2 {focused ? 'border-t border-border-default pt-2' : ''}">
				<span class={tag}>Cycle</span>
				<button type="button" class={btn} disabled={cAt <= 0} onclick={() => moveCycle(-1)}>Back</button>
				<span class="min-w-0 flex-1 truncate text-center"><span class="font-semibold text-text-primary">{cycle.period}</span> · {CYCLE_LABEL[cycle.status]}</span>
				<button type="button" class={btn} disabled={cAt >= CYCLE_ORDER.length - 1} onclick={() => moveCycle(1)}>Next</button>
			</div>
			{#if cycleErr}<p class="pl-16 text-[11px] font-medium text-status-absent" role="alert">{cycleErr}</p>{/if}
		{/if}

		<div class="flex items-center gap-2 {focused || cycle ? 'border-t border-border-default pt-2' : ''}">
			<span class={tag}>Guide</span>
			<LangToggle />
			<span class="flex-1"></span>
			<button type="button" class={btn} onclick={() => ((open = false), guide.start())}>Play guide</button>
			<button type="button" class={btn} onclick={() => ((open = false), goto('/learning-development-map?expand=all&tour=1'))}>Map tour</button>
		</div>
	{/if}
</div>
