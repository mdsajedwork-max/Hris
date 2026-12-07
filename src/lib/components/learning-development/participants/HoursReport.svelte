<!-- FR-6.4: physical training hours by month (internal vs outside trainers) and by person, each exportable -->
<script lang="ts">
	import { Download } from '@lucide/svelte';
	import { Button, Select } from '$lib/components/ui';
	import Avatar from '../enrolled/Avatar.svelte';
	import Columns from '$lib/components/learning-development/overview/Columns.svelte';
	import { DEPARTMENTS, DESIGNATIONS, EMPLOYEES } from '$lib/data/learning-development/employees';
	import { toCsv } from '$lib/data/learning-development/progress/metrics';
	import { monthRows, personRows } from '$lib/data/learning-development/attendance/rules';
	import { attendanceStore as att } from '$lib/data/learning-development/attendance/store.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	let { today }: { today: string } = $props();

	let dept = $state('');
	let designation = $state('');
	const months = $derived(monthRows(store.trainings, att.sheets, today));
	const people = $derived(personRows(store.trainings, att.sheets, EMPLOYEES).filter((r) => (!dept || r.e.department === dept) && (!designation || r.e.designation === designation)));
	const monthLabel = (m: string) => new Date(`${m}-01T00:00:00`).toLocaleString('en', { month: 'short', year: 'numeric' });

	function download(name: string, csv: string) {
		const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `${name}-${today}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
	const H = 'text-sm font-bold text-text-primary';
</script>

<div class="space-y-10">
	<section>
		<div class="mb-3 flex flex-wrap items-end justify-between gap-3">
			<div>
				<h3 class={H}>By month</h3>
				<p class="text-xs text-text-muted">Sessions held, people who attended, and attended man-hours by trainer type.</p>
			</div>
			<Button variant="outline" size="sm" disabled={!months.length} onclick={() => download('training-hours-by-month', toCsv(['Month', 'Sessions', 'Attendees', 'Internal man-hours', 'External man-hours'], months.map((m) => [m.month, m.sessions, m.attendees, m.internalHours, m.externalHours])))}>
				{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
				Export CSV
			</Button>
		</div>
		{#if months.length}
			<Columns cols={[...months].reverse().map((m) => ({ key: m.month, label: monthLabel(m.month), value: m.internalHours + m.externalHours, color: 'var(--viz-6)', note: `internal ${m.internalHours} h · external ${m.externalHours} h` }))} suffix=" h" height={140} />
			<div class="mt-4 overflow-x-auto rounded-lg border border-border-default">
				<table class="w-full min-w-[560px] text-sm">
					<thead class="bg-surface-alt text-left text-xs text-text-muted">
						<tr>
							<th class="px-4 py-2.5 font-semibold">Month</th>
							<th class="px-3 py-2.5 text-right font-semibold">Sessions</th>
							<th class="px-3 py-2.5 text-right font-semibold">Attendees</th>
							<th class="px-3 py-2.5 text-right font-semibold">Internal h</th>
							<th class="px-3 py-2.5 text-right font-semibold">External h</th>
							<th class="px-3 py-2.5 text-right font-semibold">Total h</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border-default">
						{#each months as m (m.month)}
							<tr>
								<td class="px-4 py-2.5 font-semibold text-text-primary">{monthLabel(m.month)}</td>
								<td class="px-3 py-2.5 text-right tabular-nums">{m.sessions}</td>
								<td class="px-3 py-2.5 text-right tabular-nums">{m.attendees}</td>
								<td class="px-3 py-2.5 text-right tabular-nums">{m.internalHours}</td>
								<td class="px-3 py-2.5 text-right tabular-nums">{m.externalHours}</td>
								<td class="px-3 py-2.5 text-right font-semibold tabular-nums">{m.internalHours + m.externalHours}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No sessions held yet.</p>
		{/if}
	</section>

	<section>
		<div class="mb-3 flex flex-wrap items-end justify-between gap-3">
			<div>
				<h3 class={H}>By person</h3>
				<p class="text-xs text-text-muted">Sessions attended and hours, for everyone with attendance.</p>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<div class="w-44"><Select options={[{ value: '', label: 'All departments' }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))]} bind:value={dept} aria-label="Department" /></div>
				<div class="w-44"><Select options={[{ value: '', label: 'All designations' }, ...DESIGNATIONS.map((d) => ({ value: d, label: d }))]} bind:value={designation} aria-label="Designation" /></div>
				<Button variant="outline" size="sm" disabled={!people.length} onclick={() => download('training-hours-by-person', toCsv(['Employee ID', 'Name', 'Department', 'Designation', 'Sessions attended', 'Hours'], people.map((r) => [r.e.id, r.e.name, r.e.department, r.e.designation, r.sessions, r.hours])))}>
					{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
					Export CSV
				</Button>
			</div>
		</div>
		{#if people.length}
			<div class="overflow-x-auto rounded-lg border border-border-default">
				<table class="w-full min-w-[560px] text-sm">
					<thead class="bg-surface-alt text-left text-xs text-text-muted">
						<tr>
							<th class="px-4 py-2.5 font-semibold">Employee</th>
							<th class="px-3 py-2.5 font-semibold">Department</th>
							<th class="px-3 py-2.5 font-semibold">Designation</th>
							<th class="px-3 py-2.5 text-right font-semibold">Sessions</th>
							<th class="px-3 py-2.5 text-right font-semibold">Hours</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border-default">
						{#each people as r (r.e.id)}
							<tr>
								<td class="px-4 py-2.5"><div class="flex items-center gap-3"><Avatar name={r.e.name} /><div><p class="font-semibold text-text-primary">{r.e.name}</p><p class="text-[11px] text-text-muted">{r.e.id}</p></div></div></td>
								<td class="px-3 py-2.5 text-xs text-text-secondary">{r.e.department}</td>
								<td class="px-3 py-2.5 text-xs text-text-secondary">{r.e.designation}</td>
								<td class="px-3 py-2.5 text-right tabular-nums">{r.sessions}</td>
								<td class="px-3 py-2.5 text-right font-semibold tabular-nums">{r.hours}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No attendance recorded{dept || designation ? ' for these filters' : ''} yet.</p>
		{/if}
	</section>
</div>
