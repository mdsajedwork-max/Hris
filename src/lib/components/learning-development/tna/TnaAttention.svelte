<!-- The Training Needs Analysis page's side panel (ld-tna-one-page): what needs attention where you are. Master data: people
	 without a group and empty groups. Setup and All cycles: the pre-check. Collect: MDPs past the SLA and undecided lines.
	 Plan and Deliver: courses still to place, short batches and no-shows. Each item links to where it is fixed. -->
<script lang="ts">
	import { Alert02Icon, Building03Icon, Calendar03Icon, CheckmarkCircle02Icon, Clock01Icon, UserQuestion01Icon } from '@hugeicons/core-free-icons';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { demandReport, pastSla } from '$lib/data/learning-development/tna/admin';
	import { belowMinimum, courseSummary, minOf } from '$lib/data/learning-development/tna/batches';
	import { defaultRules } from '$lib/data/learning-development/tna/cycle';
	import type { Section, Stage } from '$lib/data/learning-development/tna/workspace';
	import type { Cycle } from '$lib/data/learning-development/tna/types';

	let { base, section, stage, cycle, today }: { base: string; section: Section; stage: Stage | null; cycle?: Cycle; today: string } = $props();

	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
	const at = (q: string) => `${base}?${q}`;
	const inCycle = $derived(cycle ? cycleStore.visibleMdps.filter((m) => m.cycleId === cycle.id) : []);
	const kind = $derived(section === 'master' ? 'master' : !cycle || stage === 'setup' || !stage ? 'setup' : stage === 'collect' ? 'collect' : 'plan');

	// Master data
	const levels = $derived(groupStore.levelAssignment);
	const clusters = $derived(groupStore.clusterAssignment);
	const emptyLevels = $derived(groupStore.levels.filter((g) => !levels.byGroup.get(g.id)?.length).length);
	const emptyClusters = $derived(groupStore.clusters.filter((g) => !clusters.byGroup.get(g.id)?.length).length);
	// Setup: the cycle's pre-check, or everyone on the live catalogue when no cycle is chosen
	const check = $derived(kind === 'setup' && cycleStore.ready ? cycleStore.checkOf(cycle ?? cycleStore.published ?? { id: 'preview', status: 'draft', offerings: [], rules: defaultRules(), businesses: [], levels: [] }) : null);
	// Collect
	const late = $derived(kind === 'collect' ? pastSla(inCycle, today) : []);
	const undecided = $derived(kind === 'collect' && cycle ? demandReport(cycle, cycleStore.visibleMdps).undecided : 0);
	// Plan and Deliver
	const rows = $derived(kind === 'plan' && cycle ? courseSummary(cycle, cycleStore.visibleMdps, cycleStore.batches) : []);
	const toPlace = $derived(rows.filter((r) => r.toPlace).sort((a, b) => b.toPlace - a.toPlace));
	const short = $derived(cycle ? rows.flatMap((r) => r.batches.filter((b) => !b.trainingId && belowMinimum(b, minOf(cycle))).map((b) => ({ r, b }))) : []);
	const noShows = $derived(kind === 'plan' ? inCycle.reduce((n, m) => n + m.lines.filter((l) => l.status === 'No-show' && !l.rebatched).length, 0) : 0);

	const TITLE = { master: 'Needs attention', setup: 'Before you publish', collect: 'Waiting on decisions', plan: 'Still to plan' } as const;
	const SUB = $derived(
		kind === 'master' ? 'People without a group, and groups nobody falls into.' : kind === 'setup' ? (cycle ? `Checked for ${cycle.period}.` : 'Checked for everyone, on the published catalogue.') : kind === 'collect' ? `MDPs of ${cycle?.period} that are late or undecided.` : `Approved demand of ${cycle?.period} not yet in a batch.`
	);
	const FOOTER = {
		master: 'Rules run on the employee master every time, so fixing a rule places people at once.',
		setup: 'The employee master and the catalogue are checked live; fix a level or cluster and it updates at once.',
		collect: 'Supervisors have 5 working days; after that the MDP goes to the head of department.',
		plan: 'Batches fill by priority: supervisor-added, then HR, then the employee’s own, then earliest submit.'
	} as const;
</script>

<AmberPanel title={TITLE[kind]} sub={SUB} footer={FOOTER[kind]}>
	{#if kind === 'master'}
		{#if levels.unassigned.length}<AttentionItem icon={UserQuestion01Icon} title="{plural(levels.unassigned.length, 'person', 'people')} without a level" text="Their designation has no level yet." actionLabel="Open Levels" href={at('view=level')} />{/if}
		{#if clusters.unassigned.length}<AttentionItem icon={Building03Icon} title="{plural(clusters.unassigned.length, 'person', 'people')} without a cluster" text="No cluster rule matches them." actionLabel="Open Clusters" href={at('view=cluster')} />{/if}
		{#if emptyLevels}<AttentionItem icon={Alert02Icon} title="{plural(emptyLevels, 'level')} with no members" text="No designation with people is set to them." actionLabel="Open Levels" href={at('view=level')} />{/if}
		{#if emptyClusters}<AttentionItem icon={Alert02Icon} title="{plural(emptyClusters, 'cluster')} with no members" text="Their rules match nobody, or earlier clusters take everyone." actionLabel="Open Clusters" href={at('view=cluster')} />{/if}
		{#if !levels.unassigned.length && !clusters.unassigned.length && !emptyLevels && !emptyClusters}<AttentionItem icon={CheckmarkCircle02Icon} title="Everyone is assigned" text="Every employee has a level and a cluster, and every group has members." />{/if}
	{:else if kind === 'setup' && check}
		{#each check.unmapped as r (r.key)}<AttentionItem icon={UserQuestion01Icon} title="{r.name}: no level" text="{plural(r.count, 'person', 'people')} can't fill an MDP until it has one." actionLabel="Open Levels" href={at('view=level')} />{/each}
		{#if check.noCluster.length}<AttentionItem icon={Building03Icon} title="{plural(check.noCluster.length, 'person', 'people')} without a cluster" text="They will see Common Training only." actionLabel="Open Clusters" href={at('view=cluster')} />{/if}
		{#if check.noSupervisor.length}<AttentionItem icon={Alert02Icon} title="{plural(check.noSupervisor.length, 'person', 'people')} with no supervisor" text="They enter one by hand in their MDP, flagged for HR to verify." />{/if}
		{#each check.shortfalls.slice(0, 3) as s (s)}<AttentionItem icon={Alert02Icon} title="Not enough to choose from" text={s} />{/each}
		{#if !check.unmapped.length && !check.noCluster.length && !check.noSupervisor.length && !check.shortfalls.length}<AttentionItem icon={CheckmarkCircle02Icon} title="Ready" text="Everyone has a level, a cluster and a supervisor." />{/if}
	{:else if kind === 'collect' && cycle}
		{#each late.slice(0, 5) as x (x.m.id)}
			<AttentionItem icon={x.sla!.state === 'escalated' ? Alert02Icon : Clock01Icon} title="{employeeById(x.m.employeeId)?.name ?? x.m.employeeId}: {x.sla!.state === 'escalated' ? 'escalated' : 'reminder'}" text="Waiting {x.sla!.days} working days with the supervisor." actionLabel="Open MDPs" href={at(`cycle=${cycle.id}&view=mdps`)} />
		{/each}
		{#if undecided}<AttentionItem icon={Clock01Icon} title="{plural(undecided, 'training')} still undecided" text="Not yet approved, rejected or deferred." actionLabel="Open HR review" href={at(`cycle=${cycle.id}&view=review`)} />{/if}
		{#if !late.length && !undecided}<AttentionItem icon={CheckmarkCircle02Icon} title="Nothing waiting" text="No MDP is late and every training is decided." />{/if}
	{:else if kind === 'plan' && cycle}
		{#each toPlace.slice(0, 3) as r (r.key)}<AttentionItem icon={Calendar03Icon} title="{r.title}: {r.toPlace} to place" text="{plural(r.batches.length, 'batch', 'batches')} so far." actionLabel="Plan" href={at(`cycle=${cycle.id}&view=plan&course=${encodeURIComponent(r.key)}`)} />{/each}
		{#each short.slice(0, 3) as { r, b } (b.id)}<AttentionItem icon={Alert02Icon} title="{r.title}: below minimum" text="{b.placed.length} of {minOf(cycle)} in an in-person batch. Merge, run online or defer." actionLabel="Open" href={at(`cycle=${cycle.id}&view=plan&course=${encodeURIComponent(r.key)}`)} />{/each}
		{#if noShows}<AttentionItem icon={UserQuestion01Icon} title="{plural(noShows, 'no-show')} to re-batch" text="Each can be re-batched once from its batch." actionLabel="Open Plan" href={at(`cycle=${cycle.id}&view=plan`)} />{/if}
		{#if !toPlace.length && !short.length && !noShows}<AttentionItem icon={CheckmarkCircle02Icon} title="Everything is planned" text="Every approved training is in a batch." />{/if}
	{/if}
</AmberPanel>
