<!-- Learning Overview, Overview tab (ld-overview-redesign): only what an admin acts on, trend first.
	 Learning activity (area, 12 months) | status donut; department progress (bars, company average) | needs action. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { AlertTriangle, ChevronRight, Clock, FileClock } from '@lucide/svelte';
	import { attention, byDepartment, heroFigures, monthly, statusSnapshot, type Data } from '$lib/data/learning-development/progress/metrics';
	import Donut from './Donut.svelte';
	import Columns from './Columns.svelte';
	import TrendChart from './TrendChart.svelte';

	let { data, base }: { data: Data; base: string; leaders?: boolean } = $props();

	const snap = $derived(statusSnapshot(data));
	const hero = $derived(heroFigures(data));
	const months = $derived(monthly(data));
	/** Overdue, behind schedule and low pass rate, then trainings waiting for review */
	const actions = $derived([
		...attention(data).map((a) => ({ id: a.id, kind: a.kind, title: a.title, text: a.text, href: `${base}?course=${a.trainingId}` })),
		...data.trainings.filter((t) => t.status === 'pending').map((t) => ({ id: `r-${t.id}`, kind: 'review' as const, title: `Pending review · ${t.title}`, text: 'Waiting for approval before it goes live.', href: `/learning-development/create-plan-training?training=${t.id}` }))
	]);
	const ICON = { overdue: Clock, behind: AlertTriangle, lowpass: AlertTriangle, review: FileClock };
	const TONE = { overdue: 'bg-status-absent-bg text-status-absent-text', behind: 'bg-status-late-bg text-status-late-text', lowpass: 'bg-status-late-bg text-status-late-text', review: 'bg-primary-soft text-primary' };
	const people = (q: string) => goto(`${base}?tab=people&${q}`);

	const CARD = 'rounded-xl border border-border-default bg-surface p-5';
	const H = 'text-sm font-bold text-text-primary';
	const SUB = 'mt-0.5 text-xs text-text-muted';
</script>

<div class="space-y-6">
	<div class="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
		<section class={CARD} data-guide="ov-activity">
			<div class="flex flex-wrap items-baseline justify-between gap-2">
				<h3 class={H}>Learning activity</h3>
				<p class="text-xs text-text-muted"><span class="font-bold text-text-primary">{months.at(-1)?.completed ?? 0}</span> completed this month</p>
			</div>
			<p class="{SUB} mb-4">Courses started and completed each month, last 12 months.</p>
			<TrendChart
				labels={months.map((m) => m.label)}
				series={[
					{ label: 'Started', color: 'var(--viz-1)', values: months.map((m) => m.started) },
					{ label: 'Completed', color: 'var(--viz-good)', values: months.map((m) => m.completed) }
				]}
			/>
		</section>
		<section class="{CARD} flex flex-col" data-guide="ov-donut">
			<h3 class={H}>Where everyone stands</h3>
			<p class="{SUB} mb-4">Every enrollment by status. Click a part to see those people.</p>
			<Donut
				caption="enrollments"
				parts={[
					{ key: 'completed', label: 'Completed', value: snap.completed, color: 'var(--viz-good)' },
					{ key: 'in-progress', label: 'In progress', value: snap['in-progress'], color: 'var(--viz-1)' },
					{ key: 'not-started', label: 'Not started', value: snap['not-started'], color: 'var(--viz-idle)' }
				]}
				onselect={(k) => people(`status=${k}`)}
			/>
			<!-- Headline figures fill the rest of the card, pinned to its foot -->
			<dl class="-mx-5 -mb-5 mt-auto grid grid-cols-2 gap-px border-t border-border-default bg-border-default pt-px sm:grid-cols-4">
				{#each [
					{ label: 'Learners', value: hero.enrolled },
					{ label: 'Avg progress', value: `${hero.avgPct}%` },
					{ label: 'Pass rate', value: hero.passRate === null ? '—' : `${Math.round(hero.passRate)}%` },
					{ label: 'Overdue', value: hero.overdue, tone: hero.overdue ? 'text-status-absent-text' : '' }
				] as s (s.label)}
					<div class="bg-surface px-4 py-3">
						<dt class="text-[11px] text-text-muted">{s.label}</dt>
						<dd class="text-lg font-bold tabular-nums {s.tone || 'text-text-primary'}">{s.value}</dd>
					</div>
				{/each}
			</dl>
		</section>
	</div>

	<div class="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
		<section class={CARD}>
			<div class="flex flex-wrap items-baseline justify-between gap-2">
				<h3 class={H}>Progress by department</h3>
				<p class="text-xs text-text-muted">Company <span class="font-bold text-text-primary">{hero.avgPct}%</span></p>
			</div>
			<p class="{SUB} mb-4">Average progress, highest first. Click a department to see its people.</p>
			<!-- Vertical columns fill the card: one per department, highest first, company average as a dashed line -->
			<Columns
				cols={byDepartment(data, 'pct').sort((a, b) => b.value - a.value).map((r, i) => ({ key: r.label, label: r.label, value: r.value, color: `var(--viz-${(i % 6) + 1})`, note: `${r.n} enrollments` }))}
				max={100}
				suffix="%"
				height={260}
				reference={{ value: hero.avgPct, label: 'Company' }}
				onselect={(d) => people(`department=${encodeURIComponent(d)}`)}
			/>
		</section>
		<section class="{CARD} flex flex-col overflow-hidden" data-guide="ov-actions">
			<div class="flex items-baseline justify-between gap-2">
				<h3 class={H}>Needs action</h3>
				<span class="rounded-full bg-status-late-bg px-2 py-0.5 text-[11px] font-bold text-status-late-text">{actions.length}</span>
			</div>
			<p class="{SUB} mb-3">Overdue learners, trainings behind or failing, and reviews waiting.</p>
			{#if actions.length}
				<ul class="-mx-5 -mb-5 max-h-80 divide-y divide-border-default overflow-y-auto border-t border-border-default">
					{#each actions as a (a.id)}
						{@const Icon = ICON[a.kind]}
						<li>
							<a href={a.href} class="flex items-center gap-3 px-5 py-3 hover:bg-inset/50">
								<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg {TONE[a.kind]}"><Icon class="h-4 w-4" /></span>
								<span class="min-w-0 flex-1">
									<span class="block truncate text-sm font-semibold text-text-primary">{a.title}</span>
									<span class="block truncate text-xs text-text-muted">{a.text}</span>
								</span>
								<ChevronRight class="h-4 w-4 shrink-0 text-text-muted" />
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="text-sm text-text-muted">Nothing needs action. Everyone is on time.</p>
			{/if}
		</section>
	</div>
</div>
