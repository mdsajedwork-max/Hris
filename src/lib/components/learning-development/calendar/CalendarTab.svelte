<!-- Annual training calendar of a closed cycle (ld-tna-calendar-budget; doc §3 S4 E1): the budget, then courses × the training period's months with
	 each month's batches, what is still to place, and month totals. A course or an empty month opens the Plan tab. -->
<script lang="ts">
	import BudgetPanel from './BudgetPanel.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { courseSummary } from '$lib/data/learning-development/tna/batches';
	import { calendar } from '$lib/data/learning-development/tna/budget';
	import type { Cycle } from '$lib/data/learning-development/tna/types';

	let { cycle, base }: { cycle: Cycle; base: string } = $props();
	const rows = $derived(courseSummary(cycle, cycleStore.visibleMdps, cycleStore.batches));
	const cal = $derived(calendar(cycle, rows));
	const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	/** "Oct 2026": the full year, so it never reads like a day */
	const monthName = (m: string) => `${MONTH[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
	const plan = (key: string, month?: string) => `${base}?cycle=${cycle.id}&view=plan&course=${encodeURIComponent(key)}${month ? `&month=${month}` : ''}`;
	const cell = 'min-w-20 px-2 py-2 text-center';
</script>

<div class="space-y-4">
	<BudgetPanel {cycle} {rows} />
	{#if rows.length}
		<div class="-mx-6 overflow-x-auto border-y border-border-default" data-guide="calendar-grid">
			<table class="w-full text-sm">
				<thead class="bg-surface-alt text-[11px] font-semibold text-text-muted">
					<tr>
						<th class="sticky left-0 z-10 min-w-52 bg-surface-alt px-4 py-2 text-left">Training</th>
						{#each cal.months as m (m)}<th class={cell}><span class="block">{MONTH[Number(m.slice(5)) - 1]}</span><span class="block font-normal text-text-muted">{m.slice(0, 4)}</span></th>{/each}
						<th class="px-3 py-2 text-right">To place</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border-default">
					{#each rows as r, i (r.key)}
						<tr>
							<td class="sticky left-0 z-10 max-w-64 truncate bg-surface px-4 py-2"><a href={plan(r.key)} class="font-semibold text-text-primary hover:text-primary hover:underline">{r.title}</a></td>
							{#each cal.months as m (m)}
								{@const bs = cal.cells[i].get(m) ?? []}
								<td class={cell}>
									{#each bs as b (b.id)}
										<a href={plan(r.key)} class="mb-0.5 block rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-primary" title="{b.startDate} – {b.endDate}{b.trainer ? ` · ${trainingStore.trainerInfo(b.trainer)?.name ?? ''}` : ''}{b.venue ? ` · ${b.venue}` : ''}">{b.placed.length}/{b.capacity}</a>
									{:else}
										<a href={plan(r.key, m)} class="block rounded-md py-0.5 text-[11px] text-text-muted/60 hover:bg-inset hover:text-primary" aria-label="Add a {r.title} batch in {monthName(m)}">+</a>
									{/each}
								</td>
							{/each}
							<td class="px-3 py-2 text-right font-semibold tabular-nums {r.toPlace ? 'text-primary' : 'text-text-muted'}">{r.toPlace}</td>
						</tr>
					{/each}
					<tr class="bg-surface-alt text-[11px]">
						<td class="sticky left-0 z-10 bg-surface-alt px-4 py-2 font-semibold text-text-primary">Month total</td>
						{#each cal.totals as t, j (cal.months[j])}
							<td class="{cell} tabular-nums">
								{#if t.batches}
									<span class="block font-semibold text-text-primary">{t.batches} · {t.people} people</span>
									<span class="block text-text-muted">{t.cost.toLocaleString()}</span>
								{:else}
									<span class="font-semibold text-status-late-text" title="No batch this month">—</span>
								{/if}
							</td>
						{/each}
						<td class="px-3 py-2 text-right font-semibold tabular-nums">{rows.reduce((n, r) => n + r.toPlace, 0)}</td>
					</tr>
				</tbody>
			</table>
		</div>
	{:else}
		<p class="text-sm text-text-muted">No approved training in this cycle yet. Approve what is left in HR review first.</p>
	{/if}
</div>
