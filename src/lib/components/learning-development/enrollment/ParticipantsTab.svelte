<!-- Enrollment, Participants tab (ld-enrollment-page): the former participants page without its hero and side panel -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { ArrowLeft } from '@lucide/svelte';
	import { Alert02Icon, CheckmarkCircle02Icon, UserRemove01Icon } from '@hugeicons/core-free-icons';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import Columns from '$lib/components/learning-development/overview/Columns.svelte';
	import AttendanceGrid from '$lib/components/learning-development/participants/AttendanceGrid.svelte';
	import HoursReport from '$lib/components/learning-development/participants/HoursReport.svelte';
	import UploadPanel from '$lib/components/learning-development/participants/UploadPanel.svelte';
	import '$lib/components/learning-development/overview/viz.css';
	import { diffDays, formatDate, todayIso } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { held, isMarked, liveTrainings, markOf, monthRows, trainingFigures } from '$lib/data/learning-development/attendance/rules';
	import { attendanceStore as att } from '$lib/data/learning-development/attendance/store.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';

	const BASE = '/learning-development/enrollment';
	const TABS = [
		{ id: 'attendance', label: 'Attendance' },
		{ id: 'hours', label: 'Hours report' }
	] as const;

	// The layout loads attendance; load here too in case this page mounted first (e.g. after a code reload)
	onMount(() => {
		if (!att.ready) att.load();
	});

	const today = todayIso();
	const trainings = $derived(liveTrainings(store.trainings));
	const trainingId = $derived(page.url.searchParams.get('training'));
	const selected = $derived(trainingId ? trainings.find((t) => t.id === trainingId) : undefined);
	const f = $derived(selected ? trainingFigures(selected, att.sheet(selected.id), today) : null);
	const tab = $derived(trainingId ? 'attendance' : (TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'attendance'));

	// Hero figures
	const heldCount = $derived(trainings.reduce((n, t) => n + held(t, today).length, 0));
	const cells = $derived(trainings.flatMap((t) => held(t, today).flatMap((i) => t.participants.map((id) => markOf(att.sheet(t.id), i, id))).filter(Boolean)));
	const rate = $derived(cells.length ? Math.round((cells.filter((m) => m === 'present' || m === 'late').length / cells.length) * 100) : null);
	const hours = $derived(monthRows(store.trainings, att.sheets, today).reduce((n, m) => n + m.internalHours + m.externalHours, 0));
	const thisWeek = $derived(trainings.reduce((n, t) => n + t.sessions.filter((s) => s.date && s.date >= today && diffDays(today, s.date) <= 7).length, 0));

	// Needs attention: held sessions nobody marked, and people absent twice or more
	const unmarked = $derived(trainings.flatMap((t) => held(t, today).filter((i) => !isMarked(att.sheet(t.id), i)).map((i) => ({ t, i }))));
	const absentees = $derived(
		trainings.flatMap((t) =>
			t.participants
				.map((id) => ({ t, id, n: held(t, today).filter((i) => markOf(att.sheet(t.id), i, id) === 'absent').length }))
				.filter((x) => x.n >= 2)
		)
	);
</script>

<div class="viz">
			<nav class="flex flex-wrap gap-2" aria-label="Views">
				{#each TABS as t (t.id)}
					<a
						href="{BASE}?tab={t.id}"
						aria-current={tab === t.id ? 'page' : undefined}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {tab === t.id ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}"
					>
						{t.label}
					</a>
				{/each}
			</nav>

			<div class="mt-6">
				{#if trainingId}
					{#if selected}
						<div class="space-y-6">
							<div>
								<a href={BASE} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />All live trainings</a>
								<h2 class="mt-4 text-lg font-bold text-text-primary">{selected.title}</h2>
								<p class="mt-0.5 text-xs text-text-muted">{selected.code} · {selected.participants.length} participants · {selected.sessionCount} sessions of {selected.sessionHours} h · {store.trainerInfo(selected.trainer)?.name ?? 'No trainer'}</p>
							</div>
							{#if f}
							<!-- Square and edge to edge, like the tables -->
							<dl class="-mx-6 grid grid-cols-2 gap-px border-y border-border-default bg-border-default sm:grid-cols-4">
								{#each [['Participants', selected.participants.length, ''], ['Sessions held', `${f.held} of ${selected.sessionCount}`, `${f.marked} marked`], ['Attendance rate', f.rate === null ? '—' : `${f.rate}%`, 'present or late'], ['Completed', f.completed, 'attended every session']] as [label, value, sub] (label)}
									<div class="bg-surface p-4">
										<dt class="text-xs text-text-muted">{label}</dt>
										<dd class="mt-0.5 text-2xl font-bold text-text-primary">{value}</dd>
										{#if sub}<dd class="text-[11px] text-text-muted">{sub}</dd>{/if}
									</div>
								{/each}
							</dl>
							<section>
								<h3 class="text-sm font-bold text-text-primary">Attendance by session</h3>
								<p class="mb-4 text-xs text-text-muted">Present or late, out of those marked.</p>
								{#if f.perSession.some((s) => s.marked)}
									<Columns cols={f.perSession.map((s) => ({ key: String(s.session), label: `S${s.session}`, value: s.rate, note: `${s.marked} marked` }))} max={100} suffix="%" height={150} />
								{:else}
									<p class="text-xs text-text-muted">No attendance marked yet.</p>
								{/if}
							</section>
							{/if}
							<section>
								<h3 class="text-sm font-bold text-text-primary">Attendance</h3>
								<p class="mb-4 text-xs text-text-muted">One row per person, one column per session.</p>
								<AttendanceGrid t={selected} {today} />
							</section>
							<section>
								<h3 class="text-sm font-bold text-text-primary">Bulk upload</h3>
								<p class="mb-3 text-xs text-text-muted">A CSV with employee ID, session number and status (present, late or absent).</p>
								<UploadPanel t={selected} {today} />
							</section>
						</div>
					{:else}
						<p class="text-sm font-semibold text-text-primary">Live training not found.</p>
						<a href={BASE} class="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Back to all live trainings</a>
					{/if}
				{:else if tab === 'hours'}
					<HoursReport {today} />
				{:else if trainings.length}
					<!-- Edge to edge like Requests and Invitations: out past the section's side padding, square -->
					<div class="-mx-6 overflow-x-auto border-y border-border-default">
						<table class="w-full min-w-[720px] text-sm">
							<thead class="bg-surface-alt text-left text-xs text-text-muted">
								<tr>
									<th class="px-4 py-2.5 font-semibold">Training</th>
									<th class="w-40 px-3 py-2.5 font-semibold">Held sessions marked</th>
									<th class="px-3 py-2.5 text-right font-semibold">Participants</th>
									<th class="px-3 py-2.5 text-right font-semibold">Held</th>
									<th class="px-3 py-2.5 text-right font-semibold">Marked</th>
									<th class="px-3 py-2.5 text-right font-semibold">Upcoming</th>
									<th class="px-3 py-2.5 text-right font-semibold">Completed</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-border-default">
								{#each trainings as t (t.id)}
									{@const r = trainingFigures(t, att.sheet(t.id), today)}
									<tr class="hover:bg-inset">
										<td class="px-4 py-2.5">
											<a href="{BASE}?training={t.id}" class="font-semibold text-text-primary hover:text-primary hover:underline">{t.title}</a>
											<p class="text-[11px] text-text-muted">{t.code} · {KIND_LABEL[t.kind]}</p>
										</td>
										<td class="px-3 py-2.5">
											<!-- Held sessions marked, filling in as a dot matrix -->
											<span class="flex h-2 gap-0.5 overflow-hidden rounded-full" style="background: var(--viz-grid)" title="{r.marked} of {r.held} held sessions marked">
												{#if r.marked}<span class="dotfill h-full" style="width: {(r.marked / Math.max(t.sessions.length, 1)) * 100}%; --dot-color: var(--viz-good)"></span>{/if}
												{#if r.held - r.marked}<span class="dotfill h-full" style="width: {((r.held - r.marked) / Math.max(t.sessions.length, 1)) * 100}%; --dot-color: var(--viz-warn); --dot-delay: 90ms"></span>{/if}
											</span>
										</td>
										<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{t.participants.length}</td>
										<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.held}</td>
										<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.marked}</td>
										<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{t.sessions.length - r.held}</td>
										<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{r.completed}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{:else}
					<p class="-mx-6 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">No live trainings are published yet.</p>
				{/if}
			</div>
		</div>

