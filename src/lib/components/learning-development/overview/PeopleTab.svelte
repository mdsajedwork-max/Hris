<!-- FR-10.3 / 10.4: combined filters over employees and their enrollments, with CSV export of exactly the rows shown -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Download } from '@lucide/svelte';
	import { Button, Input, Select } from '$lib/components/ui';
	import { ChevronRight } from '@lucide/svelte';
	import { DEPARTMENTS } from '$lib/data/learning-development/employees';
	import TopPerformers from './TopPerformers.svelte';
	import { isAdmin, ldRole } from '$lib/data/learning-development/role.svelte';
	import { NO_FILTERS, peopleRows, toCsv, type Data, type PeopleFilters } from '$lib/data/learning-development/progress/metrics';

	/** `initial`: filters handed over from a chart or insight link */
	/** `leaders`: show Top performers (the Manage Overview, admins only) */
	let { data, initial = NO_FILTERS, leaders = false }: { data: Data; initial?: PeopleFilters; leaders?: boolean } = $props();

	let f = $state<PeopleFilters>(untrack(() => ({ ...initial })));
	const rows = $derived(peopleRows(data, f));
	/** Learner profiles are admin only (ld-admin-people-profiles); trainers see this tab in Teaching Analytics */
	const admin = $derived(isAdmin(ldRole.role));
	/** One status per person, worst first */
	const statusOf = (r: (typeof rows)[number]) => (r.overdue ? ['Overdue', 'bg-status-absent-bg text-status-absent-text'] : r.enrolled && r.completed === r.enrolled ? ['Completed', 'bg-status-present-bg text-status-present-text'] : r.avgPct > 0 ? ['In progress', 'bg-primary-soft text-primary'] : ['Not started', 'bg-inset text-text-muted']);

	const all = (label: string, values: readonly string[]) => [{ value: '', label }, ...values.map((v) => ({ value: v, label: v }))];
	const STATUS = [
		{ value: '', label: 'Any status' },
		{ value: 'not-started', label: 'Not started' },
		{ value: 'in-progress', label: 'In progress' },
		{ value: 'completed', label: 'Completed' },
		{ value: 'overdue', label: 'Overdue' }
	];

	function exportCsv() {
		const csv = toCsv(
			['Employee ID', 'Name', 'Department', 'Designation', 'Employment type', 'Enrolled', 'Completed', 'Avg progress %', 'Avg best score %', 'Overdue'],
			rows.map((r) => [r.e.id, r.e.name, r.e.department, r.e.designation, r.e.employmentType, r.enrolled, r.completed, r.avgPct, r.avgBest, r.overdue])
		);
		const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `learning-people-${data.today}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<!-- Learning Overview, People tab (ld-overview-redesign): Top performers, three filters, a compact list -->
<div class="space-y-6">
	{#if leaders && admin}<TopPerformers {data} />{/if}

	<section class="overflow-hidden rounded-xl border border-border-default bg-surface">
		<div class="flex flex-wrap items-center gap-3 border-b border-border-default p-4">
			<div class="min-w-56 flex-1"><Input type="search" placeholder="Search name or employee ID" bind:value={f.q} aria-label="Search people" /></div>
			<div class="w-52"><Select options={all('All departments', DEPARTMENTS)} bind:value={f.department} aria-label="Department" /></div>
			<div class="w-44"><Select options={STATUS} bind:value={f.status} aria-label="Learning status" /></div>
			<Button variant="ghost" size="sm" onclick={() => (f = { ...NO_FILTERS })}>Clear</Button>
			<Button variant="outline" size="sm" class="ml-auto" disabled={!rows.length} onclick={exportCsv}>
				{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
				Export CSV
			</Button>
		</div>

		{#if rows.length}
			<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,10rem)_5rem_minmax(8rem,11rem)_7rem_1rem] items-center gap-4 bg-surface-alt px-5 py-2.5 text-xs font-semibold text-text-muted">
				<span>{rows.length} {rows.length === 1 ? 'person' : 'people'}</span><span>Department</span><span class="text-right">Courses</span><span>Progress</span><span>Status</span><span></span>
			</div>
			<ul class="divide-y divide-border-default">
				{#each rows as r (r.e.id)}
					{@const st = statusOf(r)}
					<li>
						<svelte:element this={admin ? 'a' : 'div'} href={admin ? `/learning-development/people/${r.e.id}` : undefined} class="grid grid-cols-[minmax(0,1fr)_minmax(0,10rem)_5rem_minmax(8rem,11rem)_7rem_1rem] items-center gap-4 px-5 py-3 {admin ? 'hover:bg-inset/50' : ''}">
							<span class="flex min-w-0 items-center gap-3">
								<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{r.e.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('')}</span>
								<span class="min-w-0">
									<span class="block truncate text-sm font-semibold text-text-primary">{r.e.name}</span>
									<span class="block truncate text-[11px] text-text-muted">{r.e.id} · {r.e.designation}</span>
								</span>
							</span>
							<span class="truncate text-xs text-text-secondary">{r.e.department}</span>
							<span class="text-right text-sm tabular-nums text-text-primary">{r.completed}/{r.enrolled}</span>
							<span class="flex items-center gap-2">
								<span class="h-2 flex-1 overflow-hidden rounded-full bg-inset"><span class="block h-full rounded-full bg-primary" style="width: {r.avgPct}%"></span></span>
								<span class="w-9 text-right text-xs tabular-nums text-text-secondary">{r.avgPct}%</span>
							</span>
							<span><span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {st[1]}">{st[0]}</span></span>
							{#if admin}<ChevronRight class="h-4 w-4 text-text-muted" />{:else}<span></span>{/if}
						</svelte:element>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="p-6 text-center text-sm text-text-muted">Nobody matches this search and these filters.</p>
		{/if}
	</section>
</div>
