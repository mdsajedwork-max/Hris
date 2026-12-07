<!-- ld-admin-people-profiles: every employee, enrolled or not, searchable; each opens their learner profile. Admin only. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import Avatar from '$lib/components/learning-development/enrolled/Avatar.svelte';
	import { Input, Select } from '$lib/components/ui';
	import { todayIso } from '$lib/data/offboardingDates';
	import { DEPARTMENTS, EMPLOYEES } from '$lib/data/learning-development/employees';
	import { enrollments, type Data } from '$lib/data/learning-development/progress/metrics';
	import { pointsEarned } from '$lib/data/learning-development/progress/points';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';

	onMount(() => progressStore.ensure());

	const data: Data = $derived({ trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today: todayIso() });
	const year = $derived(data.today.slice(0, 4));
	const all = $derived.by(() => {
		const xs = enrollments(data);
		return EMPLOYEES.map((e) => {
			const mine = xs.filter((x) => x.e.id === e.id);
			return {
				e,
				enrolled: mine.length,
				completed: mine.filter((x) => x.p.status === 'completed').length,
				avgPct: mine.length ? Math.round(mine.reduce((n, x) => n + x.p.pct, 0) / mine.length) : null,
				points: pointsEarned(mine, year)
			};
		});
	});

	let q = $state('');
	let dept = $state('');
	const rows = $derived.by(() => {
		const s = q.trim().toLowerCase();
		return all.filter((r) => (!dept || r.e.department === dept) && (!s || r.e.name.toLowerCase().includes(s) || r.e.id.toLowerCase().includes(s)));
	});
</script>

<svelte:head>
	<title>Learners — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero
		title="Learners"
		eyebrow="Learning &amp; Development · Manage"
		sub="Find any employee and open their learning profile: courses, live trainings, attendance, tests, progress and points."
		stats={[
			{ label: 'Employees', value: all.length },
			{ label: 'Enrolled', value: all.filter((r) => r.enrolled).length },
			{ label: 'Not enrolled', value: all.filter((r) => !r.enrolled).length },
			{ label: `Points ${year}`, value: all.reduce((n, r) => n + r.points, 0) }
		]}
	/>

	<section class="space-y-4 rounded-xl bg-surface p-6" data-guide="people-list">
		<div class="grid gap-3 sm:grid-cols-[1fr_240px]">
			<Input type="search" placeholder="Search name or employee ID" bind:value={q} aria-label="Search learners" />
			<Select options={[{ value: '', label: 'All departments' }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))]} bind:value={dept} aria-label="Department" />
		</div>

		<p class="text-xs text-text-muted">{rows.length} {rows.length === 1 ? 'employee' : 'employees'}</p>

		{#if rows.length}
			<div class="overflow-x-auto rounded-lg border border-border-default">
				<table class="w-full min-w-[680px] text-sm">
					<thead class="bg-surface-alt text-left text-xs text-text-muted">
						<tr>
							<th class="px-4 py-2.5 font-semibold">Employee</th>
							<th class="px-3 py-2.5 font-semibold">Department</th>
							<th class="px-3 py-2.5 text-right font-semibold">Enrolled</th>
							<th class="px-3 py-2.5 text-right font-semibold">Completed</th>
							<th class="px-3 py-2.5 text-right font-semibold">Avg progress</th>
							<th class="px-3 py-2.5 text-right font-semibold">Points {year}</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border-default">
						{#each rows as r (r.e.id)}
							<tr class="hover:bg-inset">
								<td class="px-4 py-2.5">
									<a href="/learning-development/people/{r.e.id}" class="flex items-center gap-3">
										<Avatar name={r.e.name} size="sm" />
										<span>
											<span class="block font-semibold text-text-primary hover:text-primary hover:underline">{r.e.name}</span>
											<span class="block text-[11px] text-text-muted">{r.e.id} · {r.e.designation}</span>
										</span>
									</a>
								</td>
								<td class="px-3 py-2.5 text-xs text-text-secondary">{r.e.department}</td>
								<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.enrolled}</td>
								<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.completed}</td>
								<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.avgPct === null ? '—' : `${r.avgPct}%`}</td>
								<td class="px-3 py-2.5 text-right font-semibold tabular-nums text-text-primary">{r.points}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">Nobody matches this search.</p>
		{/if}
	</section>
</div>
