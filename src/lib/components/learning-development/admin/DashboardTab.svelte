<!-- A cycle's dashboard (ld-tna-mdp-admin; LMS_TNA_Workflow_Plan §4.10): submission tracker, MDPs waiting past the SLA, the demand
	 heatmap, Additional requests and data exceptions. Counts link to the MDPs tab with the matching filter. -->
<script lang="ts">
	import { EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { accessStore } from '$lib/data/learning-development/tna/access.svelte';
	import { scopedEmployees } from '$lib/data/learning-development/tna/scope';
	import { additionalRequests, heatmap, manualSupervisors, pastSla, roster, tracker, type TrackerRow } from '$lib/data/learning-development/tna/admin';
	import type { Cycle } from '$lib/data/learning-development/tna/types';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';

	let { cycle }: { cycle: Cycle } = $props();
	const today = todayIso();
	const mdps = $derived(cycleStore.visibleMdps.filter((m) => m.cycleId === cycle.id));
	const rows = $derived(roster(cycle, cycleStore.visibleMdps, scopedEmployees(EMPLOYEES, accessStore.scope), groupStore.levelAssignment, groupStore.clusterAssignment, groupStore.levels, groupStore.clusters));
	const tr = $derived(tracker(rows));
	const late = $derived(pastSla(mdps, today));
	const heat = $derived(heatmap(cycle, cycleStore.visibleMdps));
	const levelNames = $derived(groupStore.levels.map((l) => l.name));
	const clusterNames = $derived([...new Set(heat.flatMap((h) => [...h.byCluster.keys()]))].sort());
	const peak = $derived(Math.max(1, ...heat.flatMap((h) => [...h.byLevel.values()])));
	const adds = $derived(additionalRequests(cycle, cycleStore.visibleMdps));
	const check = $derived(cycleStore.checkOf(cycle));
	const manual = $derived(manualSupervisors(cycle, cycleStore.visibleMdps));

	const mdpsUrl = (q: Record<string, string>) => `/learning-development/tna?${new URLSearchParams({ cycle: cycle.id, view: 'mdps', ...q })}`;
	const levelId = (name: string) => groupStore.levels.find((l) => l.name === name)?.id ?? '';
	const clusterId = (name: string) => groupStore.clusters.find((g) => g.name === name)?.id ?? '';
	const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
	const name = (id: string) => employeeById(id)?.name ?? id;
</script>

{#snippet dims(title: string, list: TrackerRow[], link: (key: string) => Record<string, string>)}
	<section class="overflow-hidden rounded-xl border border-border-default">
		<p class="border-b border-border-default bg-surface-alt px-4 py-2 text-xs font-semibold text-text-muted">{title}</p>
		<ul class="divide-y divide-border-default">
			{#each list as t (t.key)}
				<li class="flex items-center gap-3 px-4 py-2">
					<a href={mdpsUrl(link(t.key))} class="min-w-0 flex-1 truncate text-sm text-text-primary hover:underline">{t.key}</a>
					<span class="flex h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-inset" aria-hidden="true"><span class="bg-primary" style="width: {pct(t.submitted, t.eligible)}%"></span></span>
					<span class="w-28 shrink-0 text-right text-xs tabular-nums text-text-muted">{t.submitted}/{t.eligible} · {t.approved} approved</span>
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

<div class="space-y-8">
	<section>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Submission tracker</h3>
		<div class="-mx-6 mb-4 grid gap-px overflow-hidden border-y border-border-default bg-border-default sm:grid-cols-3">
			<a href={mdpsUrl({})} class="bg-surface px-4 py-3 hover:bg-inset/40"><p class="text-[11px] font-semibold text-text-muted">Eligible</p><p class="text-2xl font-bold tabular-nums text-text-primary">{tr.total.eligible}</p></a>
			<div class="bg-surface px-4 py-3"><p class="text-[11px] font-semibold text-text-muted">Submitted</p><p class="text-2xl font-bold tabular-nums text-text-primary">{tr.total.submitted} <span class="text-sm font-semibold text-text-muted">{pct(tr.total.submitted, tr.total.eligible)}%</span></p></div>
			<a href={mdpsUrl({ status: 'approved' })} class="bg-surface px-4 py-3 hover:bg-inset/40"><p class="text-[11px] font-semibold text-text-muted">Approved</p><p class="text-2xl font-bold tabular-nums text-text-primary">{tr.total.approved} <span class="text-sm font-semibold text-text-muted">{pct(tr.total.approved, tr.total.eligible)}%</span></p></a>
		</div>
		<div class="grid gap-4 lg:grid-cols-3">
			{@render dims('By business', tr.business, (k) => ({ business: k }))}
			{@render dims('By cluster', tr.cluster, (k) => ({ cluster: clusterId(k) }))}
			{@render dims('By level', tr.level, (k) => ({ level: levelId(k) }))}
		</div>
	</section>

	<section>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Waiting with supervisors past 3 working days</h3>
		{#if late.length}
			<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default">
				{#each late as x (x.m.id)}
					<li><a href={mdpsUrl({ mdp: x.m.id })} class="flex items-center gap-3 px-4 py-2 hover:bg-inset/40">
						<span class="min-w-0 flex-1 truncate text-sm text-text-primary">{name(x.m.employeeId)} <span class="text-xs text-text-muted">· supervisor {name(x.m.snapshot?.supervisorId ?? '')} · submitted {formatDate(x.m.submittedAt)}</span></span>
						<span class="rounded-md px-1.5 py-0.5 text-[11px] font-semibold {x.sla!.state === 'escalated' ? 'bg-status-absent-bg text-status-absent-text' : 'bg-status-late-bg text-status-late-text'}">{x.sla!.days} working days</span>
					</a></li>
				{/each}
			</ul>
		{:else}
			<p class="text-sm text-text-muted">None.</p>
		{/if}
	</section>

	<section>
		<h3 class="mb-1 text-sm font-bold text-text-primary">Demand heatmap</h3>
		<p class="mb-3 text-xs text-text-muted">People per training still wanted, by level and by cluster, as recorded on their MDPs.</p>
		{#if heat.length}
			<div class="-mx-6 overflow-x-auto border-y border-border-default">
				<table class="w-full text-xs">
					<thead class="bg-surface-alt text-text-muted">
						<tr><th class="px-3 py-2 text-left font-semibold">Training</th><th class="px-3 py-2 text-right font-semibold">Total</th>{#each levelNames as l (l)}<th class="px-3 py-2 text-right font-semibold">{l}</th>{/each}{#each clusterNames as c (c)}<th class="max-w-24 truncate px-3 py-2 text-right font-semibold" title={c}>{c.split(/[ /(]/)[0]}</th>{/each}</tr>
					</thead>
					<tbody class="divide-y divide-border-default">
						{#each heat as h (h.key)}
							<tr>
								<td class="max-w-64 truncate px-3 py-1.5 text-text-primary" title={h.title}><a href={mdpsUrl({ course: h.key })} class="hover:underline">{h.title}</a></td>
								<td class="px-3 py-1.5 text-right font-semibold tabular-nums">{h.total}</td>
								{#each levelNames as l (l)}{@const n = h.byLevel.get(l) ?? 0}<td class="px-3 py-1.5 text-right tabular-nums" style="background: color-mix(in srgb, var(--primary) {Math.round((n / peak) * 35)}%, transparent)">{n || ''}</td>{/each}
								{#each clusterNames as c (c)}{@const n = h.byCluster.get(c) ?? 0}<td class="px-3 py-1.5 text-right tabular-nums text-text-muted">{n || ''}</td>{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="text-sm text-text-muted">No demand yet.</p>
		{/if}
	</section>

	<section>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Additional requests</h3>
		{#if adds.length}
			<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default">
				{#each adds as a (a.title)}
					<li class="flex flex-wrap items-center gap-3 px-4 py-2">
						<span class="min-w-0 flex-1 truncate text-sm text-text-primary">{a.title} <span class="text-xs text-text-muted">· {a.type}</span></span>
						<span class="text-xs text-text-muted">{[...a.statuses].map(([s, n]) => `${s} ${n}`).join(' · ')}</span>
						<span class="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">{a.count}</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="text-sm text-text-muted">None.</p>
		{/if}
	</section>

	<section data-guide="data-exceptions">
		<h3 class="mb-3 text-sm font-bold text-text-primary">Data exceptions</h3>
		<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default text-sm">
			{#each check.unmapped as r (r.key)}<li class="flex items-center gap-3 px-4 py-2"><span class="flex-1">"{r.name}" has no level · {r.count} people</span><a href="/learning-development/tna?view=level" class="text-xs font-semibold text-primary hover:underline">Open Levels</a></li>{/each}
			{#if check.noSupervisor.length}<li class="px-4 py-2">No supervisor in the employee master: {check.noSupervisor.map((e) => e.name).join(', ')}</li>{/if}
			{#each manual as m (m.id)}<li class="flex items-center gap-3 px-4 py-2"><span class="flex-1">{name(m.employeeId)} entered {name(m.snapshot!.supervisorId)} as supervisor by hand</span><a href={mdpsUrl({ mdp: m.id })} class="text-xs font-semibold text-primary hover:underline">View</a></li>{/each}
			{#if !check.unmapped.length && !check.noSupervisor.length && !manual.length}<li class="px-4 py-2 text-text-muted">None.</li>{/if}
		</ul>
	</section>
</div>
