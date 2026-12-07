<!-- Navigation of the Training Needs Analysis page (ld-tna-one-page), in the Learn tab style flush under the hero (as on Enrollment):
	 the cycle's four stages as tabs (locked ones muted with why), the open one opening up in place into its views, so there is one
	 row; the cycle dropdown (its dates on hover), the gear for Master data and New cycle on the right, full height and square. Master data has its views as tabs and a
	 back arrow to the cycles. All are links. -->
<script lang="ts" module>
	// Where each section was last in this visit, so switching back returns there
	const last: Record<'master' | 'cycles', string> = { master: '?view=level', cycles: '' };
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ArrowLeft, Check, Lock, Plus, Settings } from '@lucide/svelte';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import { LOCKED, MASTER_VIEWS, STAGES, VIEW_LABEL, landing, stageOf, stageOpen, type Section, type Stage, type View } from '$lib/data/learning-development/tna/workspace';
	import type { Cycle } from '$lib/data/learning-development/tna/types';
	import { formatDate } from '$lib/data/offboardingDates';

	let { base, section, view, stage, cycle, cycles, counts, oncreate }: { base: string; section: Section; view: View; stage: Stage | null; cycle?: Cycle; cycles: Cycle[]; counts: Partial<Record<View, number>>; oncreate: () => void } = $props();

	$effect(() => {
		last[section] = page.url.search;
	});

	const STATUS = { draft: 'Draft', published: 'Published', closed: 'Closed' } as const;
	const sorted = $derived([...cycles].sort((a, b) => b.period.localeCompare(a.period)));
	// Stages before the one the cycle's status calls for are done
	const current = $derived(cycle ? STAGES.findIndex((s) => s.id === stageOf(landing(cycle))) : -1);
	const views = $derived(stage && cycle && stageOpen(stage, cycle.status) ? (STAGES.find((s) => s.id === stage)?.views ?? []) : []);
	const at = (v: View) => `${base}?cycle=${cycle?.id}&view=${v}`;
	// A square, full-height control at the row's edge
	const edge = 'flex h-14 w-14 shrink-0 items-center justify-center text-text-secondary outline-none transition-colors hover:bg-inset hover:text-text-primary focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-primary/25';
</script>

<nav aria-label="Training Needs Analysis">
	<div class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" data-guide="tna-sections">
		{#if section === 'master'}
			<a href="{base}{last.cycles}" class="{edge} border-r border-border-default" aria-label="Back to cycles" title="Back to cycles"><ArrowLeft class="h-4 w-4" /></a>
			<div class="flex flex-wrap items-stretch" role="tablist" aria-label="Master data" data-guide="master-views">
				{#each MASTER_VIEWS as v (v)}<a href="{base}?view={v}" role="tab" aria-selected={view === v} class={mainTab(view === v)}>{VIEW_LABEL[v]}{#if counts[v] !== undefined} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(view === v)}>{counts[v]}</span>{/if}</a>{/each}
			</div>
			<span class="ml-auto flex items-center px-5 text-xs text-text-muted">Master data · set once, used by every cycle</span>
		{:else}
			{#if cycle && stage}
				<ol class="flex flex-wrap items-stretch" aria-label="Stages" data-guide="tna-stages">
					{#each STAGES as s, i (s.id)}
						{@const open = stageOpen(s.id, cycle.status)}
						{@const on = stage === s.id}
						{@const done = !on && i < current}
						<li class="flex">
							{#if on && views.length > 1}
								<!-- The open stage opens up in place into its views: one tab row, not two -->
								<span class="flex items-center gap-1.5 bg-primary-soft pl-4 pr-2 text-xs font-semibold text-primary" aria-current="step">
									<span class="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-white">{i + 1}</span>{s.label}
								</span>
								<span class="flex items-stretch bg-primary-soft/40" data-guide="tna-views" role="tablist" aria-label="{s.label} views">
									{#each views as v (v)}<a href={at(v)} role="tab" aria-selected={view === v} class={mainTab(view === v)}>{VIEW_LABEL[v]}{#if counts[v] !== undefined} <span class={mainCount(view === v)}>{counts[v]}</span>{/if}</a>{/each}
								</span>
							{:else}
								<a href={at(s.views[0])} aria-current={on ? 'step' : undefined} title={open || s.id === 'setup' ? undefined : LOCKED[s.id].title} class="{mainTab(on)} {open || on ? '' : '!text-text-muted'}">
									<span class="mr-1 flex size-5 items-center justify-center rounded-full text-[11px] {on ? 'bg-primary text-white' : done ? 'bg-status-present-bg text-status-present-text' : 'bg-inset'}">
										{#if done}<Check class="h-3 w-3" />{:else if !open}<Lock class="h-3 w-3" />{:else}{i + 1}{/if}
									</span>
									{s.label}
								</a>
							{/if}
						</li>
					{/each}
				</ol>
			{:else}
				<span class={mainTab(true)}>All cycles</span>
			{/if}
			<span class="ml-auto flex items-stretch">
				<select class="h-14 w-56 border-l border-border-default bg-surface px-4 text-sm font-semibold text-text-primary outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-primary/25" aria-label="Cycle" title={cycle ? `${cycle.period} · opens ${formatDate(cycle.opens)} · closes ${formatDate(cycle.closes)}` : undefined} data-guide="tna-cycle" value={view === 'cycles' ? '' : (cycle?.id ?? '')} onchange={(e) => goto(e.currentTarget.value ? `${base}?cycle=${e.currentTarget.value}` : `${base}?view=cycles`)}>
					<option value="">All cycles</option>
					{#each sorted as c (c.id)}<option value={c.id}>{c.period} · {STATUS[c.status]}</option>{/each}
				</select>
				<a href="{base}{last.master}" class="{edge} border-l border-border-default" aria-label="Master data settings" title="Master data: levels, clusters and the catalogue"><Settings class="h-4 w-4" /></a>
				<button type="button" class="inline-flex h-14 items-center gap-1.5 bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90" onclick={oncreate}><Plus class="h-4 w-4" />New cycle</button>
			</span>
		{/if}
	</div>

</nav>
