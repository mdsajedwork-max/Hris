<!-- The MDPs tab of a cycle (ld-tna-mdp-admin; LMS_TNA_Workflow_Plan §4.10): every eligible employee with filters and the MDP count,
	 View / Print, Override status and Reassign supervisor, Add MDP on behalf, Export-1 and Export-2. Filters live in the address,
	 so Dashboard counts can link here. &mdp=<id> opens one MDP. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Search } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import HrReviewView from '$lib/components/learning-development/approvals/HrReviewView.svelte';
	import ReviewView from '$lib/components/learning-development/approvals/ReviewView.svelte';
	import MdpView from '$lib/components/learning-development/mdp/MdpView.svelte';
	import { BUSINESSES, DEPARTMENTS, EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { pageNumbers, pageOf } from '$lib/data/learning-development/requests/needs';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { accessStore } from '$lib/data/learning-development/tna/access.svelte';
	import { scopedEmployees } from '$lib/data/learning-development/tna/scope';
	import { isOpen } from '$lib/data/learning-development/tna/cycle';
	import { courseOptions, export1, export2, filterRoster, NO_ADMIN_FILTER, ROW_STATUS_LABEL, roster, type AdminFilter, type RowStatus } from '$lib/data/learning-development/tna/admin';
	import { TNA_CATEGORIES, type Cycle, type MdpStatus } from '$lib/data/learning-development/tna/types';
	import { todayIso } from '$lib/data/offboardingDates';

	let { cycle }: { cycle: Cycle } = $props();
	const today = todayIso();

	const rows = $derived(roster(cycle, cycleStore.visibleMdps, scopedEmployees(EMPLOYEES, accessStore.scope), groupStore.levelAssignment, groupStore.clusterAssignment, groupStore.levels, groupStore.clusters));
	const KEYS = Object.keys(NO_ADMIN_FILTER) as (keyof AdminFilter)[];
	const filter = $derived(Object.fromEntries(KEYS.map((k) => [k, page.url.searchParams.get(k === 'q' ? 'search' : k) ?? ''])) as unknown as AdminFilter);
	const shown = $derived(filterRoster(rows, filter, cycle));
	const courses = $derived(courseOptions(rows, cycle));
	const supervisors = $derived([...new Set(rows.map((r) => r.supervisorId).filter(Boolean))].map((id) => ({ id, name: employeeById(id)?.name ?? id })).sort((a, b) => a.name.localeCompare(b.name)));
	let pageNo = $state(1);
	const pg = $derived(pageOf(shown, pageNo));
	const STATUSES: RowStatus[] = ['not-started', 'draft', 'pending-supervisor', 'returned', 'pending-hr', 'approved'];

	function set(k: keyof AdminFilter, v: string) {
		const u = new URL(page.url);
		const key = k === 'q' ? 'search' : k;
		if (v) u.searchParams.set(key, v);
		else u.searchParams.delete(key);
		pageNo = 1;
		goto(u, { replaceState: true, keepFocus: true, noScroll: true });
	}
	function clearAll() {
		const u = new URL(page.url);
		for (const k of [...KEYS, 'search']) u.searchParams.delete(k);
		goto(u, { replaceState: true, keepFocus: true, noScroll: true });
	}
	const active = $derived(KEYS.some((k) => filter[k]));
	let search = $state(page.url.searchParams.get('search') ?? '');
	$effect(() => {
		const v = search;
		const t = setTimeout(() => v !== (page.url.searchParams.get('search') ?? '') && set('q', v), 200);
		return () => clearTimeout(t);
	});

	// Opening one MDP
	const openId = $derived(page.url.searchParams.get('mdp'));
	const open = $derived(openId ? cycleStore.mdps.find((m) => m.id === openId) : undefined);
	function url(patch: Record<string, string | null>) {
		const u = new URL(page.url);
		for (const [k, v] of Object.entries(patch)) v === null ? u.searchParams.delete(k) : u.searchParams.set(k, v);
		return u;
	}
	const back = () => goto(url({ mdp: null }));

	// Row actions
	let act = $state<{ id: string; kind: 'override' | 'reassign' } | null>(null);
	let target = $state('');
	let reason = $state('');
	let note = $state('');
	function apply() {
		if (!act) return;
		const r = act.kind === 'override' ? cycleStore.overrideStatus(act.id, target as MdpStatus, reason) : cycleStore.reassignSupervisor(act.id, target, reason, today);
		note = r ?? (act.kind === 'override' ? 'Status changed' : 'Supervisor changed');
		if (!r) (act = null), (target = ''), (reason = '');
	}

	// Add on behalf
	const candidates = $derived(rows.filter((r) => r.status === 'not-started' && r.levelId));
	let behalfOf = $state('');
	function startBehalf() {
		const r = cycleStore.startOnBehalf(cycle.id, behalfOf, today);
		if (typeof r === 'string') note = r;
		else goto(url({ mdp: r.id }));
	}

	function download(name: string, csv: string) {
		const href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
		const a = Object.assign(document.createElement('a'), { href, download: name });
		a.click();
		URL.revokeObjectURL(href);
	}
	const tab = (on: boolean) => `rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}`;
	const sel = `${FIELD} w-40`;
</script>

{#if open}
	{#key open.id}
		{#if open.status === 'draft' && open.addedByHr}
			<MdpView mdp={open} actor="HR" onback={back} />
		{:else if open.snapshot && (open.status === 'pending-hr' || open.status === 'approved')}
			<HrReviewView mdp={open} onback={back} />
		{:else if open.snapshot}
			<ReviewView mdp={open} actor="HR" onback={back} />
		{:else}
			<div class="space-y-3"><p class="text-sm text-text-muted">This MDP is still a draft with the employee.</p><Button size="sm" variant="outline" onclick={back}>Back</Button></div>
		{/if}
	{/key}
{:else}
	<div class="space-y-4">
		<div class="flex flex-wrap items-center gap-2" data-guide="mdps-filters">
			<label class="relative min-w-0 flex-1 basis-56">
				<span class="sr-only">Search name or staff ID</span>
				<Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
				<input class="{FIELD} w-full pl-9" placeholder="Search name or staff ID" bind:value={search} />
			</label>
			<select class={sel} aria-label="Business" value={filter.business} onchange={(e) => set('business', e.currentTarget.value)}><option value="">All businesses</option>{#each BUSINESSES as b (b)}<option value={b}>{b}</option>{/each}</select>
			<select class={sel} aria-label="Department" value={filter.department} onchange={(e) => set('department', e.currentTarget.value)}><option value="">All departments</option>{#each DEPARTMENTS as d (d)}<option value={d}>{d}</option>{/each}</select>
			<select class={sel} aria-label="Cluster" value={filter.cluster} onchange={(e) => set('cluster', e.currentTarget.value)}><option value="">All clusters</option>{#each groupStore.clusters as g (g.id)}<option value={g.id}>{g.name}</option>{/each}</select>
			<select class={sel} aria-label="Level" value={filter.level} onchange={(e) => set('level', e.currentTarget.value)}><option value="">All levels</option>{#each groupStore.levels as l (l.id)}<option value={l.id}>{l.name}</option>{/each}</select>
			<select class={sel} aria-label="Status" value={filter.status} onchange={(e) => set('status', e.currentTarget.value)}><option value="">All statuses</option>{#each STATUSES as st (st)}<option value={st}>{ROW_STATUS_LABEL[st]}</option>{/each}<option value="escalated">Escalated</option></select>
			<select class={sel} aria-label="Category" value={filter.category} onchange={(e) => set('category', e.currentTarget.value)}><option value="">All categories</option>{#each TNA_CATEGORIES as k (k)}<option value={k}>{k}</option>{/each}</select>
			<select class="{FIELD} w-56" aria-label="Training" value={filter.course} onchange={(e) => set('course', e.currentTarget.value)}><option value="">All trainings</option>{#each courses as c (c.key)}<option value={c.key}>{c.title}</option>{/each}</select>
			<select class="{FIELD} w-48" aria-label="Supervisor" value={filter.supervisor} onchange={(e) => set('supervisor', e.currentTarget.value)}><option value="">All supervisors</option>{#each supervisors as s (s.id)}<option value={s.id}>{s.name}</option>{/each}</select>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<p class="text-sm font-semibold text-text-primary" role="status">MDP count: {shown.length.toLocaleString()}<span class="font-normal text-text-muted"> of {rows.length.toLocaleString()}</span></p>
			{#if active}<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => ((search = ''), clearAll())}>Clear all</button>{/if}
			<span class="ml-auto flex gap-2" data-guide="mdps-exports">
				<Button size="sm" variant="ghost" onclick={() => ((note = 'Reloaded'), cycleStore.reload())}>Reload</Button>
				<Button size="sm" variant="outline" disabled={!shown.length} onclick={() => download(`MDP-Export-1-${cycle.period}.csv`, export1(shown, cycle))}>Export-1</Button>
				<Button size="sm" variant="outline" disabled={!shown.length} onclick={() => download(`MDP-Export-2-${cycle.period}.csv`, export2(shown, cycle))}>Export-2</Button>
			</span>
		</div>
		{#if note}<p class="text-xs font-medium text-primary" role="status">{note}</p>{/if}

		{#if isOpen(cycle, today) && candidates.length}
			<div class="flex flex-wrap items-center gap-2 rounded-xl border border-border-default px-4 py-3">
				<span class="text-xs font-semibold text-text-muted">Add MDP on behalf of</span>
				<select class="{FIELD} min-w-0 flex-1 basis-56" aria-label="Employee" bind:value={behalfOf}>
					<option value="">Pick someone without an MDP…</option>
					{#each candidates as r (r.e.id)}<option value={r.e.id}>{r.e.name} · {r.e.id} · {r.department}</option>{/each}
				</select>
				<Button size="sm" disabled={!behalfOf} onclick={startBehalf}>Start</Button>
			</div>
		{/if}

		{#if !shown.length}
			<p class="-mx-6 border-y border-border-default px-4 py-10 text-center text-sm text-text-muted">Nobody matches.</p>
		{:else}
			<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default">
				{#each pg.items as r (r.e.id)}
					<li class="space-y-2 px-4 py-2.5">
						<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
							<span class="min-w-0 flex-1 basis-56">
								<span class="block truncate text-sm font-semibold text-text-primary">{r.e.name} <span class="text-xs font-normal tabular-nums text-text-muted">{r.e.id}</span></span>
								<span class="block truncate text-xs text-text-muted">{r.designation} · {r.department} · {r.level || 'No level'} · {r.cluster || 'No cluster'} · {r.business} · supervisor {employeeById(r.supervisorId)?.name ?? '—'}</span>
							</span>
							<span class="text-xs text-text-muted">{r.trainings} training{r.trainings === 1 ? '' : 's'}</span>
							<span class="rounded-md px-1.5 py-0.5 text-[11px] font-semibold {r.status === 'approved' ? 'bg-status-present-bg text-status-present-text' : r.status === 'not-started' ? 'bg-inset text-text-muted' : 'bg-primary-soft text-primary'}">{ROW_STATUS_LABEL[r.status]}</span>
							{#if r.mdp}
								<a href={url({ mdp: r.mdp.id }).search} class="text-xs font-semibold text-primary hover:underline">View</a>
								{#if r.status === 'approved'}<a href="/learning-development/learn/mdp/print?id={r.mdp.id}" class="text-xs font-semibold text-primary hover:underline">Print</a>{/if}
								{#if r.mdp.snapshot}<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => ((act = { id: r.mdp!.id, kind: 'override' }), (target = ''), (reason = ''))}>Override</button>{/if}
								{#if r.status === 'pending-supervisor'}<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => ((act = { id: r.mdp!.id, kind: 'reassign' }), (target = ''), (reason = ''))}>Reassign</button>{/if}
							{/if}
						</div>
						{#if act && act.id === r.mdp?.id}
							<div class="flex flex-wrap items-center gap-2">
								{#if act.kind === 'override'}
									<select class="{FIELD} w-48" aria-label="New status" bind:value={target}><option value="">New status…</option>{#each STATUSES.filter((s) => s !== 'not-started' && s !== r.status) as st (st)}<option value={st}>{ROW_STATUS_LABEL[st]}</option>{/each}</select>
								{:else}
									<select class="{FIELD} w-56" aria-label="New supervisor" bind:value={target}><option value="">New supervisor…</option>{#each EMPLOYEES.filter((e) => e.id !== r.e.id && e.id !== r.supervisorId) as e (e.id)}<option value={e.id}>{e.name} · {e.designation}</option>{/each}</select>
								{/if}
								<input class="{FIELD} min-w-0 flex-1" placeholder="Reason" aria-label="Reason" bind:value={reason} />
								<Button size="sm" disabled={!target || !reason.trim()} onclick={apply}>{act.kind === 'override' ? 'Change status' : 'Reassign'}</Button>
								<Button size="sm" variant="outline" onclick={() => (act = null)}>Cancel</Button>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
			<div class="flex flex-wrap items-center justify-between gap-3">
				<p class="text-xs text-text-muted">Showing {pg.from.toLocaleString()}–{pg.to.toLocaleString()} of {pg.total.toLocaleString()}</p>
				{#if pg.pages > 1}
					<nav class="flex items-center gap-1" aria-label="Pages">
						<button type="button" class={tab(false)} disabled={pg.page === 1} onclick={() => (pageNo = pg.page - 1)}>Previous</button>
						{#each pageNumbers(pg.page, pg.pages) as n, i (i)}
							{#if n === '…'}<span class="px-1 text-xs text-text-muted">…</span>{:else}<button type="button" class="{tab(n === pg.page)} tabular-nums" onclick={() => (pageNo = n)}>{n}</button>{/if}
						{/each}
						<button type="button" class={tab(false)} disabled={pg.page === pg.pages} onclick={() => (pageNo = pg.page + 1)}>Next</button>
					</nav>
				{/if}
			</div>
		{/if}
	</div>
{/if}
