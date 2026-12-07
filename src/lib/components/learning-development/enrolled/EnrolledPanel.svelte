<!-- The Enrolled view of a training's edit page: figures, basic analytics, roster and mini profile.
	 A training not yet launched has no progress, so it lists the people picked as "invited at launch". -->
<script lang="ts">
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import Columns from '../overview/Columns.svelte';
	import Donut from '../overview/Donut.svelte';
	import MiniProfile from './MiniProfile.svelte';
	import RosterTable from './RosterTable.svelte';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { enrolledFigures, personProfile, type Data } from '$lib/data/learning-development/progress/metrics';
	import type { Mark } from '$lib/data/learning-development/attendance/types';
	import type { Training } from '$lib/data/learning-development/training/types';

	let { t, data, planned, marks = {}, base, onpeople }: { t: Training; data: Data; planned: string[]; marks?: Record<string, Record<string, Mark>>; base: string; onpeople: () => void } = $props();

	const launched = $derived(t.status === 'published' || t.status === 'archived');
	const f = $derived(launched ? enrolledFigures(data, t.id, marks) : null);
	let open = $state<string | null>(null);
	const profile = $derived(open ? personProfile(data, open, t.id, marks) : null);
	const H = 'text-sm font-bold text-text-primary';
	const SUB = 'mb-4 text-xs text-text-muted';
	const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
</script>

<div class="space-y-8">
	{#if launched && f}
		<CellGrid as="dl" cols="grid-cols-2 sm:grid-cols-5">
			{#each [['Enrolled', f.people.length, ''], ['Completed', f.status.completed, `${pct(f.status.completed, f.people.length)}%`], ['Avg progress', `${f.avgPct}%`, ''], ['Avg best score', f.avgBest === null ? '—' : `${f.avgBest}%`, f.exam ? `pass mark ${f.exam.passPct}%` : 'no final assessment'], ['Overdue', f.overdue, '']] as [label, value, sub] (label)}
				<div class="bg-surface p-4">
					<dt class="text-xs text-text-muted">{label}</dt>
					<dd class="mt-0.5 text-2xl font-bold text-text-primary">{value}</dd>
					{#if sub}<dd class="text-[11px] text-text-muted">{sub}</dd>{/if}
				</div>
			{/each}
		</CellGrid>

		{#if f.people.length}
			<div class="grid gap-8 lg:grid-cols-3">
				<section>
					<h3 class={H}>Status</h3>
					<p class={SUB}>Where everyone is right now.</p>
					<Donut
						caption="people"
						parts={[
							{ key: 'completed', label: 'Completed', value: f.status.completed, color: 'var(--viz-good)' },
							{ key: 'in-progress', label: 'In progress', value: f.status['in-progress'], color: 'var(--viz-1)' },
							{ key: 'not-started', label: 'Not started', value: f.status['not-started'], color: 'var(--viz-idle)' }
						]}
					/>
				</section>
				<section>
					<h3 class={H}>Progress by department</h3>
					<p class={SUB}>Average progress of the people enrolled.</p>
					<Columns cols={f.depts.map((r) => ({ key: r.label, label: r.label, value: r.value, note: `${r.n} enrolled` }))} max={100} suffix="%" height={150} />
				</section>
				{#if f.exam}
					<section>
						<h3 class={H}>Final assessment</h3>
						<p class={SUB}>{f.exam.passRate === null ? '' : `${Math.round(f.exam.passRate)}% pass rate · `}{f.exam.attempts} attempts. <span style="color: var(--viz-good)">●</span> at or above the pass mark, <span style="color: var(--viz-bad)">●</span> below it.</p>
						{#if f.exam.attempts}
							<Columns cols={f.exam.bands.map((n, i) => ({ key: String(i), label: `${i * 10}`, value: n, color: (i + 1) * 10 > f.exam!.passPct ? 'var(--viz-good)' : 'var(--viz-bad)', note: `${i * 10}–${i === 9 ? 100 : i * 10 + 9}% · ${n} attempts` }))} height={150} />
						{:else}
							<p class="text-xs text-text-muted">No final attempts yet.</p>
						{/if}
					</section>
				{/if}
				{#if f.attendance.length}
					<section>
						<h3 class={H}>Attendance by session</h3>
						<p class={SUB}>Present or late, out of those marked.</p>
						{#if f.attendance.some((a) => a.marked)}
							<Columns cols={f.attendance.map((a) => ({ key: String(a.session), label: `S${a.session}`, value: a.rate, note: `${a.marked} marked` }))} max={100} suffix="%" height={150} />
						{:else}
							<p class="text-xs text-text-muted">No attendance marked yet.</p>
						{/if}
					</section>
				{/if}
			</div>
		{/if}

		<section>
			<div class="flex items-baseline justify-between gap-3">
				<h3 class={H}>People</h3>
				{#if t.status === 'published'}<a href="{base}/create?add={t.id}" class="text-xs font-semibold text-primary hover:underline">Add people</a>{/if}
			</div>
			<p class={SUB}>Select a person for their profile.</p>
			{#if f.people.length}
				<RosterTable t={f.t} people={f.people} passPct={f.exam?.passPct ?? 0} onopen={(id) => (open = id)} />
			{:else}
				<p class="text-xs text-text-muted">Nobody is enrolled.</p>
			{/if}
		</section>
	{:else}
		<!-- One compact card: a header row (title, what it is, the way to pick people), then the people flush inside -->
		<section class="overflow-hidden rounded-xl border border-border-default bg-surface">
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border-default bg-surface-alt px-4 py-3">
				<h3 class={H}>Invited at launch</h3>
				<span class="text-xs text-text-muted">{planned.length ? `${planned.length} ${planned.length === 1 ? 'person' : 'people'} picked · progress and charts appear once it is published` : 'Nobody is enrolled yet'}</span>
				<button type="button" class="ml-auto text-sm font-semibold text-primary hover:underline" onclick={onpeople}>{planned.length ? 'Change people' : 'Pick people in the People step'}</button>
			</div>
			{#if planned.length}
				<ul class="grid divide-border-default sm:grid-cols-2 xl:grid-cols-3 [&>li]:border-b [&>li]:border-border-default sm:[&>li]:border-r">
					{#each planned as id (id)}
						{@const emp = employeeById(id)}
						<li><button type="button" class="w-full px-4 py-2.5 text-left hover:bg-inset" onclick={() => (open = id)}>
							<span class="block text-sm font-semibold text-text-primary">{emp?.name ?? id}</span>
							{#if emp}<span class="block text-[11px] text-text-muted">{emp.id} · {emp.designation} · {emp.department}</span>{/if}
						</button></li>
					{/each}
				</ul>
			{/if}
		</section>
	{/if}
</div>

{#if profile}
	<MiniProfile {profile} passPct={f?.exam?.passPct ?? 0} onclose={() => (open = null)} />
{/if}
