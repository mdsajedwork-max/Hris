<!-- One training (?course=): course-wise people list (FR-4.5) and, for e-learning with a final assessment, FR-4.4 analytics -->
<script lang="ts">
	import { ArrowLeft, ArrowRight, TrendingDown, TrendingUp } from '@lucide/svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import { courseAnalytics, courseRows, type Data } from '$lib/data/learning-development/progress/metrics';
	import { batchesOf } from '$lib/data/learning-development/training/lifecycle';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';
	import Columns from './Columns.svelte';
	import Donut from './Donut.svelte';
	import QuestionMap from './QuestionMap.svelte';
	import RosterTable from '../enrolled/RosterTable.svelte';

	let { data, trainingId, back }: { data: Data; trainingId: string; back: string } = $props();

	const a = $derived(courseAnalytics(data, trainingId));
	// D9: the course and its reruns, each with its own figures
	const batches = $derived.by(() => {
		const t = data.trainings.find((x) => x.id === trainingId);
		if (!t) return [];
		const ids = new Set(batchesOf(t, data.trainings).map((x) => x.id));
		return ids.size > 1 ? courseRows(data).filter((r) => ids.has(r.t.id)) : [];
	});
	const H = 'text-sm font-bold text-text-primary';
	const SUB = 'mb-4 text-xs text-text-muted';
</script>

<div class="space-y-10">
	<a href={back} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />All courses</a>

	{#if !a}
		<p class="text-sm font-semibold text-text-primary">Training not found.</p>
	{:else}
		<div>
			<h2 class="text-lg font-bold text-text-primary">{a.t.title}</h2>
			<p class="mt-0.5 text-xs text-text-muted">
				{a.t.code} · {KIND_LABEL[a.t.kind]} · {a.people.length} enrolled{a.t.audience.startDate ? ` · ${formatDate(a.t.audience.startDate)} to ${formatDate(a.t.audience.endDate)}` : ''}
			</p>
		</div>

		{#if batches.length}
			<section>
				<h3 class={H}>Batches</h3>
				<p class={SUB}>This course and its reruns, each with its own people.</p>
				<div class="overflow-x-auto rounded-lg border border-border-default">
					<table class="w-full min-w-[520px] text-sm">
						<tbody class="divide-y divide-border-default">
							{#each batches as r (r.t.id)}
								<tr class={r.t.id === trainingId ? 'bg-primary-soft' : ''}>
									<td class="px-4 py-2.5"><a href="?course={r.t.id}" class="font-semibold text-text-primary hover:text-primary">{r.t.title}</a><p class="text-[11px] text-text-muted">{r.t.code}{r.t.audience.startDate ? ` · ${formatDate(r.t.audience.startDate)}` : ''}</p></td>
									<td class="px-3 py-2.5 text-right tabular-nums">{r.enrolled} enrolled</td>
									<td class="px-3 py-2.5 text-right tabular-nums">{r.enrolled ? Math.round((r.completed / r.enrolled) * 100) : 0}% done</td>
									<td class="px-3 py-2.5 text-right tabular-nums">{r.avgScore === null ? '—' : `${r.avgScore}% avg score`}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		{/if}

		{#if a.exam}
			{@const x = a.exam}
			<CellGrid as="dl" cols="grid-cols-2 sm:grid-cols-4">
				{#each [['Final attempts', x.attempts, ''], ['Pass rate', x.passRate === null ? '—' : `${Math.round(x.passRate)}%`, `pass mark ${x.passPct}%`], ['Passed', x.passed, 'attempts'], ['Failed', x.failed, 'attempts']] as [label, value, sub] (label)}
					<div class="bg-surface p-4">
						<dt class="text-xs text-text-muted">{label}</dt>
						<dd class="mt-0.5 text-2xl font-bold text-text-primary">{value}</dd>
						{#if sub}<dd class="text-[11px] text-text-muted">{sub}</dd>{/if}
					</div>
				{/each}
			</CellGrid>

			{#if x.attempts}
				<!-- Improvement from first to latest attempt -->
				{#if x.firstAvg !== null && x.latestAvg !== null}
					{@const up = x.latestAvg >= x.firstAvg}
					<div class="flex flex-wrap items-center gap-4 rounded-xl border border-border-default p-5">
						<span class="flex h-11 w-11 items-center justify-center rounded-xl {up ? 'bg-status-present-bg text-status-present-text' : 'bg-status-absent-bg text-status-absent-text'}">
							{#if up}<TrendingUp class="h-5 w-5" />{:else}<TrendingDown class="h-5 w-5" />{/if}
						</span>
						<div class="flex items-baseline gap-3">
							<span class="text-2xl font-bold text-text-muted">{x.firstAvg}%</span>
							<ArrowRight class="h-4 w-4 self-center text-text-muted" />
							<span class="text-2xl font-bold text-text-primary">{x.latestAvg}%</span>
						</div>
						<p class="min-w-48 flex-1 text-sm text-text-secondary">
							Average score on the <b class="text-text-primary">first</b> attempt vs the <b class="text-text-primary">latest</b>.
							{up ? `Retakes add ${x.latestAvg - x.firstAvg} points.` : 'Retakes are not helping yet.'}
						</p>
					</div>
				{/if}

				<div class="grid gap-10 xl:grid-cols-2">
					<section>
						<h3 class={H}>How questions were answered</h3>
						<p class={SUB}>Every answer across all final attempts.</p>
						<Donut
							caption="answers"
							parts={[
								{ key: 'correct', label: 'Correct', value: x.outcomes.correct, color: 'var(--viz-good)' },
								{ key: 'wrong', label: 'Wrong', value: x.outcomes.wrong, color: 'var(--viz-bad)' },
								{ key: 'skipped', label: 'Skipped', value: x.outcomes.skipped, color: 'var(--viz-idle)' }
							]}
						/>
					</section>
					<section>
						<h3 class={H}>Score distribution</h3>
						<p class={SUB}>Attempts per score band. <span style="color: var(--viz-good)">●</span> at or above the pass mark, <span style="color: var(--viz-bad)">●</span> below it.</p>
						<Columns
							cols={x.bands.map((n, i) => ({ key: String(i), label: `${i * 10}`, value: n, color: (i + 1) * 10 > x.passPct ? 'var(--viz-good)' : 'var(--viz-bad)', note: `${i * 10}–${i === 9 ? 100 : i * 10 + 9}% · ${n} attempts` }))}
							height={150}
						/>
					</section>
				</div>

				<section>
					<h3 class={H}>Question by question</h3>
					<p class={SUB}>How many got each question right. Red tiles are the ones to look at.</p>
					<QuestionMap cells={x.questions.map((r) => ({ key: r.q.id, text: r.q.text, rate: r.rate, n: r.n }))} />
				</section>
			{:else}
				<p class="text-xs text-text-muted">No final attempts yet.</p>
			{/if}
		{/if}

		<section>
			<h3 class={H}>People</h3>
			<p class={SUB}>Where each person is in this training.</p>
			{#if a.people.length}
				<RosterTable t={a.t} people={a.people} passPct={a.exam?.passPct ?? 0} />
			{:else}
				<p class="text-xs text-text-muted">Nobody is enrolled.</p>
			{/if}
		</section>
	{/if}
</div>
