<!-- Learning Overview, Courses tab (ld-overview-redesign): the top 5 by enrollment, completed vs overdue per course,
	 then a compact list (title, enrolled, progress, pass rate, overdue); a row opens the course's analytics -->
<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import { courseRows, type Data } from '$lib/data/learning-development/progress/metrics';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';
	import HBars from './HBars.svelte';
	import Columns from './Columns.svelte';

	let { data, base }: { data: Data; base: string } = $props();

	const rows = $derived(courseRows(data).sort((a, b) => b.enrolled - a.enrolled));
	const top5 = $derived(rows.slice(0, 5));
	/** Courses with someone overdue or done, most overdue first, for the stacked bars */
	const mix = $derived(rows.filter((r) => r.enrolled).sort((a, b) => b.overdue - a.overdue || b.enrolled - a.enrolled).slice(0, 8));

	const CARD = 'rounded-xl border border-border-default bg-surface p-5';
	const H = 'text-sm font-bold text-text-primary';
	const SUB = 'mt-0.5 mb-4 text-xs text-text-muted';
</script>

{#if rows.length}
	<div class="space-y-6">
		<div class="grid gap-6 xl:grid-cols-2">
			<section class={CARD}>
				<h3 class={H}>Most enrolled</h3>
				<p class={SUB}>The five courses with the most learners.</p>
				<!-- Tall columns fill the card, one per course -->
				<Columns cols={top5.map((r, i) => ({ key: r.t.id, label: r.t.title, value: r.enrolled, color: `var(--viz-${(i % 6) + 1})`, note: `${r.completed} completed` }))} height={260} onselect={(id) => (location.href = `${base}?course=${id}`)} />
			</section>
			<section class={CARD}>
				<h3 class={H}>Completed vs overdue</h3>
				<p class={SUB}>Per course: completed, still on time, and overdue.</p>
				<HBars
					thick
					sort={false}
					rows={mix.map((r) => ({
						key: r.t.id,
						label: r.t.title,
						value: r.enrolled,
						parts: [
							{ label: 'Completed', value: r.completed, color: 'var(--viz-good)' },
							{ label: 'On time', value: r.enrolled - r.completed - r.overdue, color: 'var(--viz-1)' },
							{ label: 'Overdue', value: r.overdue, color: 'var(--viz-bad)' }
						]
					}))}
					onselect={(id) => (location.href = `${base}?course=${id}`)}
				/>
				<div class="mt-3 flex flex-wrap gap-4 text-xs text-text-secondary">
					{#each [['Completed', 'var(--viz-good)'], ['On time', 'var(--viz-1)'], ['Overdue', 'var(--viz-bad)']] as [l, c] (l)}<span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full" style="background: {c}"></span>{l}</span>{/each}
				</div>
			</section>
		</div>

		<section class="overflow-hidden rounded-xl border border-border-default bg-surface">
			<div class="grid grid-cols-[minmax(0,1fr)_5rem_minmax(8rem,12rem)_5rem_6rem_1rem] items-center gap-4 border-b border-border-default bg-surface-alt px-5 py-2.5 text-xs font-semibold text-text-muted">
				<span>Course</span><span class="text-right">Enrolled</span><span>Progress</span><span class="text-right">Pass</span><span class="text-right">Overdue</span><span></span>
			</div>
			<ul class="divide-y divide-border-default">
				{#each rows as r (r.t.id)}
					<li>
						<a href="{base}?course={r.t.id}" class="grid grid-cols-[minmax(0,1fr)_5rem_minmax(8rem,12rem)_5rem_6rem_1rem] items-center gap-4 px-5 py-3 hover:bg-inset/50">
							<span class="min-w-0">
								<span class="block truncate text-sm font-semibold text-text-primary">{r.t.title}</span>
								<span class="block text-[11px] text-text-muted">{KIND_LABEL[r.t.kind]}{r.t.status === 'archived' ? ' · Archived' : ''}</span>
							</span>
							<span class="text-right text-sm font-semibold tabular-nums text-text-primary">{r.enrolled}</span>
							<span class="flex items-center gap-2">
								<span class="h-2 flex-1 overflow-hidden rounded-full bg-inset"><span class="block h-full rounded-full bg-primary" style="width: {r.avgPct}%"></span></span>
								<span class="w-9 text-right text-xs tabular-nums text-text-secondary">{r.avgPct}%</span>
							</span>
							<span class="text-right text-sm tabular-nums text-text-primary">{r.avgScore === null ? '—' : `${r.avgScore}%`}</span>
							<span class="text-right">{#if r.overdue}<span class="rounded-full bg-status-absent-bg px-2 py-0.5 text-[11px] font-bold text-status-absent-text">{r.overdue} overdue</span>{:else}<span class="text-xs text-text-muted">—</span>{/if}</span>
							<ChevronRight class="h-4 w-4 text-text-muted" />
						</a>
					</li>
				{/each}
			</ul>
		</section>
	</div>
{:else}
	<p class="text-sm text-text-muted">No launched trainings yet.</p>
{/if}
