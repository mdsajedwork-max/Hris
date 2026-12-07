<!-- Dev-only stand-in for real users and dates on the Appraisal screens: act as any employee, move the cycle stage.
	 Same floating look as the self-exit DevSimulator. -->
<script lang="ts">
	import { Minus, SlidersHorizontal } from '@lucide/svelte';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	let open = $state(false);

	const roleOf = (e: (typeof store.employees)[number]) =>
		e.roles.includes('hr') ? 'HR' : store.employees.some((x) => x.supervisorId === e.id) ? 'Supervisor' : 'Employee';

	const step = (d: number) => {
		const next = store.cycle.stages[store.stageIndex + d];
		if (next) store.demoSetStage(next.id);
	};

	const btn = 'rounded px-2 py-1 font-semibold text-primary hover:bg-primary-soft disabled:text-text-muted disabled:hover:bg-transparent';
	const sel = 'rounded border border-border-default bg-surface-alt px-1.5 py-1';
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
			<span class="px-1 font-semibold text-text-muted">Dev simulator · Appraisal</span>
			<button type="button" class="flex h-6 w-6 items-center justify-center rounded text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Minimise dev simulator" onclick={() => (open = false)}><Minus class="h-4 w-4" /></button>
		</div>

		<label class="flex items-center gap-2">
			<span class="w-14 px-1 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Act as</span>
			<select class="{sel} flex-1" value={store.currentUserId} onchange={(e) => store.setCurrentUser(e.currentTarget.value)}>
				{#each store.employees as e (e.id)}
					<option value={e.id}>{e.name} · {roleOf(e)}</option>
				{/each}
			</select>
		</label>

		<div class="flex items-center gap-2 border-t border-border-default pt-2">
			<span class="w-14 px-1 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Stage</span>
			<button type="button" class={btn} disabled={store.stageIndex === 0} onclick={() => step(-1)}>Back</button>
			<select class="{sel} min-w-0 flex-1" value={store.cycle.stage} onchange={(e) => store.demoSetStage(e.currentTarget.value as typeof store.cycle.stage)} aria-label="Cycle stage">
				{#each store.cycle.stages as s, i (s.id)}
					<option value={s.id}>{i + 1}. {s.name}</option>
				{/each}
			</select>
			<button type="button" class={btn} disabled={store.stageIndex === store.cycle.stages.length - 1} onclick={() => step(1)}>Next</button>
		</div>
	{/if}
</div>
