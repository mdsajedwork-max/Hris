<!-- ld-admin-people-profiles: one employee's learning across L&D, for admins (menu.ts keeps trainers out) -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import Avatar from '$lib/components/learning-development/enrolled/Avatar.svelte';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { learnerProfile, type Data } from '$lib/data/learning-development/progress/metrics';
	import { STATUS_TEXT } from '$lib/data/learning-development/progress/types';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { attendanceStore } from '$lib/data/learning-development/attendance/store.svelte';
	import { certificateStore } from '$lib/data/learning-development/certificates/store.svelte';

	onMount(() => progressStore.ensure());

	const data: Data = $derived({ trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today: todayIso() });
	const pr = $derived(learnerProfile(data, page.params.id ?? '', attendanceStore.sheets, certificateStore.certs));
	const f = $derived(pr?.figures);
	const dash = (v: number | null, suffix = '') => (v === null ? '—' : `${v}${suffix}`);
	const titleOf = (id: string) => trainingStore.trainings.find((t) => t.id === id)?.title ?? id;
	const H = 'mb-3 text-sm font-bold text-text-primary';
	const TH = 'px-3 py-2.5 font-semibold';
	const prePairs = $derived(pr?.rows.filter((r) => r.pre !== null && r.best !== null) ?? []);
</script>

<svelte:head>
	<title>{pr ? pr.e.name : 'Learner not found'} — HRIS Enterprise</title>
</svelte:head>

{#if !pr || !f}
	<div class="rounded-xl border border-dashed border-border-default p-10 text-center">
		<p class="text-sm text-text-muted">No employee with ID {page.params.id}.</p>
		<a href="/learning-development/people" class="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Back to Learners</a>
	</div>
{:else}
	<div class="space-y-6">
		<PageHero
			title={pr.e.name}
			eyebrow="Learning &amp; Development · Manage · Learner profile"
			meta="{pr.e.id} · {pr.e.designation} · {pr.e.department} · {pr.e.employmentType}"
			sub="Everything this person has been enrolled in, how far they got and how they scored."
			stats={[
				{ label: `Points ${data.today.slice(0, 4)}`, value: f.yearPoints },
				{ label: 'Rank this year', value: f.rank === null ? '—' : `#${f.rank}` },
				{ label: 'Completed', value: `${f.completed} / ${f.enrolled}` },
				{ label: 'Overdue', value: f.overdue, tone: f.overdue ? 'absent' : 'plain' },
				{ label: 'Points all time', value: f.allPoints },
				{ label: 'In progress', value: f.inProgress },
				{ label: 'Avg progress', value: dash(f.avgPct, '%') },
				{ label: 'Pass rate', value: dash(f.passRate === null ? null : Math.round(f.passRate), '%') },
				{ label: 'Attendance', value: dash(f.attendanceRate, '%') },
				{ label: 'Man-hours', value: f.manHours }
			]}
		/>

		<section class="rounded-xl bg-surface p-6" data-guide="learner-profile">
			<div class="mb-4 flex items-center gap-3">
				<Avatar name={pr.e.name} size="lg" />
				<a href="/learning-development/people" class="ml-auto text-xs font-semibold text-primary hover:underline">All learners</a>
			</div>

			<h3 class={H}>Trainings</h3>
			{#if pr.rows.length}
				<div class="overflow-x-auto rounded-lg border border-border-default">
					<table class="w-full min-w-[820px] text-sm">
						<thead class="bg-surface-alt text-left text-xs text-text-muted">
							<tr>
								<th class="px-4 py-2.5 font-semibold">Training</th>
								<th class={TH}>Status</th>
								<th class="{TH} text-right">Progress</th>
								<th class="{TH} text-right">Best final</th>
								<th class="{TH} text-right">Attempts</th>
								<th class="{TH} text-right">Sessions</th>
								<th class={TH}>Completed</th>
								<th class="{TH} text-right">Points</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-border-default">
							{#each pr.rows as r (r.t.id)}
								<tr>
									<td class="px-4 py-2.5">
										<p class="font-semibold text-text-primary">{r.t.title}</p>
										<p class="text-[11px] text-text-muted">{r.t.code} · {r.t.kind === 'elearning' ? 'E-learning' : 'Live training'}</p>
									</td>
									<td class="px-3 py-2.5 text-xs {r.overdue ? 'font-semibold text-status-absent-text' : 'text-text-secondary'}">{STATUS_TEXT[r.p.status]}{r.overdue ? ' · Overdue' : ''}</td>
									<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.p.pct}%</td>
									<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.best === null ? '—' : `${Math.round(r.best)}%`}</td>
									<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.t.kind === 'elearning' && r.attempts ? r.attempts : '—'}</td>
									<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.t.kind === 'ilt' ? `${r.p.attended} / ${r.t.sessions.length}` : '—'}</td>
									<td class="px-3 py-2.5 text-xs text-text-secondary">{r.p.completedAt ? formatDate(r.p.completedAt) : '—'}</td>
									<td class="px-3 py-2.5 text-right font-semibold tabular-nums text-text-primary">{r.t.kind === 'elearning' ? r.points : '—'}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">Not enrolled in any training yet.</p>
			{/if}

			<div class="mt-8 grid gap-8 lg:grid-cols-3">
				<section>
					<h3 class={H}>Live-session attendance</h3>
					<CellGrid as="dl" cols="grid-cols-3">
						<div class="bg-surface px-3 py-2"><dt class="text-[11px] text-text-muted">Present</dt><dd class="text-sm font-semibold text-text-primary">{pr.attendance.present}</dd></div>
						<div class="bg-surface px-3 py-2"><dt class="text-[11px] text-text-muted">Late</dt><dd class="text-sm font-semibold text-text-primary">{pr.attendance.late}</dd></div>
						<div class="bg-surface px-3 py-2"><dt class="text-[11px] text-text-muted">Absent</dt><dd class="text-sm font-semibold text-text-primary">{pr.attendance.absent}</dd></div>
					</CellGrid>
				</section>

				<section>
					<h3 class={H}>Pre vs final</h3>
					{#if prePairs.length}
						<ul class="space-y-2 text-sm">
							{#each prePairs as r (r.t.id)}
								<li class="flex items-center justify-between gap-3">
									<span class="min-w-0 truncate text-text-secondary">{r.t.title}</span>
									<span class="shrink-0 tabular-nums text-text-primary">{Math.round(r.pre!)}% → <b>{Math.round(r.best!)}%</b></span>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="text-sm text-text-muted">No course with both a pre-assessment and a final.</p>
					{/if}
				</section>

				<section>
					<h3 class={H}>Certificates</h3>
					{#if pr.certificates.length}
						<ul class="space-y-2 text-sm">
							{#each pr.certificates as c (c.id)}
								<li>
									<p class="font-semibold text-text-primary">{titleOf(c.trainingId)}</p>
									<p class="text-[11px] text-text-muted">{c.number}{c.issuedAt ? ` · ${formatDate(c.issuedAt)}` : ''}</p>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="text-sm text-text-muted">No certificates issued.</p>
					{/if}
				</section>
			</div>
		</section>
	</div>
{/if}
