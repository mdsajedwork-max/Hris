<!-- MDP (ld-mdp-page): Mine (ld-tna-cycle-mdp; LMS_TNA_Workflow_Plan §3 S1, §4.7: the acting person's MDPs, one per cycle) and Team
	 (ld-tna-mdp-approvals; §4.8: MDPs waiting for the supervisor or escalated head, the team's other MDPs, reports to nominate). Team shows only for supervisors.
	 Start opens the one MDP of the open cycle (V2); ?case=<id> opens an MDP (Mine) or a review (Team). -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { CircleHelp, ClipboardPen, UsersRound } from '@lucide/svelte';
	import { Button, Checkbox, Modal } from '$lib/components/ui';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import MineSummary from '$lib/components/learning-development/mdp/MineSummary.svelte';
	import ReviewView from '$lib/components/learning-development/approvals/ReviewView.svelte';
	import TeamDelivery from '$lib/components/learning-development/delivery/TeamDelivery.svelte';
	import FaqList from '$lib/components/learning-development/learn/FaqList.svelte';
	import { engagementStore } from '$lib/data/learning-development/engagement/store.svelte';
	import MdpView from '$lib/components/learning-development/mdp/MdpView.svelte';
	import { ICON } from '$lib/components/learning-development/learn/panelIcon';
	import { mainCount, mainTab, pill } from '$lib/components/learning-development/learn/pill';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { actorRole, approverOf, hodOf, slaOf, teamOf, waitingFor } from '$lib/data/learning-development/tna/approvals';
	import { export2, roster } from '$lib/data/learning-development/tna/admin';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { inBusiness, inLevel, isOpen } from '$lib/data/learning-development/tna/cycle';
	import { minimumFor, missingIn } from '$lib/data/learning-development/tna/mdp';
	import { whoOf } from '$lib/data/learning-development/training/seenBy';
	import { MDP_STATUS_LABEL, TNA_CATEGORIES, type MdpStatus } from '$lib/data/learning-development/tna/types';
	import { diffDays, formatDate, todayIso } from '$lib/data/offboardingDates';

	const BASE = '/learning-development/learn/mdp';
	onMount(() => (groupStore.ensure(), progressStore.ensure(), cycleStore.ensure(), cycleStore.refreshDelivery()));

	const today = todayIso();
	const person = $derived(ldRole.person);
	const pub = $derived(cycleStore.published);
	const mine = $derived(cycleStore.mdps.filter((m) => m.employeeId === ldRole.personId).sort((a, b) => (cycleStore.byId(b.cycleId)?.period ?? '').localeCompare(cycleStore.byId(a.cycleId)?.period ?? '')));
	const current = $derived(pub ? mine.find((m) => m.cycleId === pub.id) : undefined);
	const who = $derived(groupStore.ready ? whoOf(ldRole.personId, groupStore.levelAssignment, groupStore.clusterAssignment) : { level: null, cluster: null });

	/** Where the person stands with the published cycle, in the order the spec checks it */
	const gate = $derived.by(() => {
		if (!pub || !person) return 'no-cycle' as const;
		if (current) return isOpen(pub, today) ? ('open' as const) : today < pub.opens ? ('not-yet' as const) : ('closed' as const);
		if (today < pub.opens) return 'not-yet' as const;
		if (today > pub.closes) return 'closed' as const;
		if (!inBusiness(pub, person)) return 'not-eligible' as const;
		if (who.level === null) return 'unmapped' as const;
		if (!inLevel(pub, who.level)) return 'not-eligible' as const;
		return 'open' as const;
	});

	function start() {
		if (!pub) return;
		const m = cycleStore.startMdp(pub.id, ldRole.personId, today);
		if (m) goto(`${BASE}?case=${m.id}`);
	}
	const live = $derived((current?.lines ?? []).filter((l) => l.status !== 'Rejected'));
	const chosen = $derived(live.length);
	const approvedLines = $derived(live.filter((l) => ['Supervisor Approved', 'HR Approved', 'Scheduled', 'Enrolled', 'Completed'].includes(l.status)).length);
	const toPick = $derived(
		current && pub
			? TNA_CATEGORIES.filter((k) => k !== 'Additional' && (k !== 'Functional' || who.cluster !== null)).reduce((n, k) => n + missingIn(pub, who, cycleStore.contextFor(pub, current.employeeId, today)?.done ?? new Map(), current, k), 0)
			: 0
	);
	const daysLeft = $derived(pub && isOpen(pub, today) ? diffDays(today, pub.closes) : null);

	/** Why the person cannot start an MDP, as a plain message (the Mine tab has no side panel) */
	const gateText = $derived(
		gate === 'no-cycle' ? 'No TNA cycle is open. HR opens one each year; you will see it here.'
		: gate === 'not-yet' ? `${pub?.period} opens on ${formatDate(pub?.opens)}. You can start your MDP from that day.`
		: gate === 'closed' ? `MDP submission is closed for ${pub?.period}. You can still read what you submitted.`
		: gate === 'not-eligible' ? `You are not part of this cycle. ${pub?.period} is for other businesses or levels.`
		: gate === 'unmapped' ? `Your designation “${person?.designation}” has no level yet, so the form can't show your trainings. HR has been told.`
		: ''
	);

	// --- Team (supervisors and heads) ---
	const me = $derived(ldRole.personId);
	const isSupervisor = $derived(cycleStore.ready && cycleStore.isSupervisor(me));
	const caseId = $derived(page.url.searchParams.get('case'));
	// A case opens under the tab of its owner: your own MDP under Mine, anyone else's under Team
	const caseOwner = $derived(caseId ? cycleStore.mdps.find((x) => x.id === caseId)?.employeeId : undefined);
	const tab = $derived<'mine' | 'team'>(isSupervisor && (caseOwner ? caseOwner !== me : page.url.searchParams.get('tab') === 'team') ? 'team' : 'mine');
	const TEAM = `${BASE}?tab=team`;
	// Help opens the FAQ as a modal from the address (?show=help), as on Courses & Trainings
	const helpOpen = $derived(page.url.searchParams.get('show') === 'help');
	const withParams = (set: Record<string, string | null>) => {
		const u = new URLSearchParams(page.url.searchParams);
		for (const [k, v] of Object.entries(set)) v === null ? u.delete(k) : u.set(k, v);
		const s = u.toString();
		return s ? `${BASE}?${s}` : BASE;
	};
	const faqs = $derived(engagementStore.faqs.filter((f) => f.active).sort((a, b) => a.order - b.order));
		// Any published or closed cycle (ld-tna-admin-notices): ?cycle=, else the published one, else the latest closed
	const cycles = $derived([...cycleStore.cycles].filter((c) => c.status !== 'draft').sort((a, b) => b.period.localeCompare(a.period)));
	const tpub = $derived(cycleStore.byId(page.url.searchParams.get('cycle') ?? '') ?? cycleStore.published ?? cycles.find((c) => c.status === 'closed'));
	const inCycle = $derived(tpub ? cycleStore.mdps.filter((m) => m.cycleId === tpub.id) : []);
	const waiting = $derived(waitingFor(me, inCycle, EMPLOYEES, today).sort((a, b) => (a.submittedAt ?? '').localeCompare(b.submittedAt ?? '')));
	const team = $derived(teamOf(me, EMPLOYEES));
	const teamMdps = $derived(inCycle.filter((m) => m.status !== 'draft' && !waiting.includes(m) && (approverOf(m) === me || team.some((e) => e.id === m.employeeId) || m.nominatedBy === me)));
	const nominations = $derived(inCycle.filter((m) => m.status === 'draft' && m.nominatedBy === me));
	const noMdp = $derived(tpub && groupStore.ready ? team.filter((e) => !cycleStore.mdpOf(tpub.id, e.id) && whoOf(e.id, groupStore.levelAssignment, groupStore.clusterAssignment).level) : []);
	const reminders = $derived(waiting.filter((m) => slaOf(m, today)?.state !== 'ok').length);
	const escalatedToMe = $derived(waiting.filter((m) => actorRole(m, me, EMPLOYEES, today) === 'HOD').length);

	const STATUSES: MdpStatus[] = ['returned', 'pending-hr', 'approved'];
	const filter = $derived((page.url.searchParams.get('status') as MdpStatus | null) ?? '');
	// A head of department also sees their whole department, read-only (ld-tna-roles-scope; doc §9 HOD dept view)
	const isHead = $derived(EMPLOYEES.some((e) => e.id !== me && hodOf(e.id, EMPLOYEES) === me));
	const deptMdps = $derived(isHead ? inCycle.filter((m) => m.status !== 'draft' && hodOf(m.employeeId, EMPLOYEES) === me) : []);
	const showDept = $derived(isHead && page.url.searchParams.get('show') === 'department');
	const listed = $derived(showDept ? deptMdps : teamMdps);
	const shown = $derived(filter ? listed.filter((m) => m.status === filter) : listed);
	const q = (more: Record<string, string>) => `${BASE}?${new URLSearchParams({ tab: 'team', ...(tpub ? { cycle: tpub.id } : {}), ...(showDept ? { show: 'department' } : {}), ...more })}`;
	/** Export-2 of the listed MDPs: one row per training */
	function exportList() {
		if (!tpub) return;
		const ids = new Set(listed.map((m) => m.employeeId));
		const rows = roster(tpub, listed, EMPLOYEES.filter((e) => ids.has(e.id)), groupStore.levelAssignment, groupStore.clusterAssignment, groupStore.levels, groupStore.clusters);
		const href = URL.createObjectURL(new Blob(['﻿' + export2(rows, tpub)], { type: 'text/csv;charset=utf-8' }));
		Object.assign(document.createElement('a'), { href, download: `MDP-${showDept ? 'Department' : 'Team'}-${tpub.period}.csv` }).click();
		URL.revokeObjectURL(href);
	}

	let ticked = $state<string[]>([]);
	let confirming = $state(false);
	let note = $state('');
	function bulk() {
		const n = cycleStore.bulkApproveAndSend(ticked, me, today);
		note = `${n} MDP${n === 1 ? '' : 's'} approved and sent to HR`;
		ticked = [];
		confirming = false;
	}
	function nominate(id: string) {
		if (!tpub) return;
		const r = cycleStore.nominate(tpub.id, id, me, today);
		if (typeof r === 'string') note = r;
		else goto(`${BASE}?case=${r.id}`);
	}
	const name = (id: string) => employeeById(id)?.name ?? id;
	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
</script>

{#snippet tabRow()}
	<a href={BASE} role="tab" aria-selected={tab === 'mine'} class={mainTab(tab === 'mine')}><ClipboardPen class="mr-1 h-4 w-4" />Mine</a>
	<a href={TEAM} role="tab" aria-selected={tab === 'team'} class={mainTab(tab === 'team')}><UsersRound class="mr-1 h-4 w-4" />Team <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === 'team')}>{waiting.length}</span></a>
{/snippet}

{#snippet summary(id: string)}
	{@const m = cycleStore.mdps.find((x) => x.id === id)}
	{@const c = m ? cycleStore.byId(m.cycleId) : undefined}
	<AmberPanel title="Your MDP" sub={c ? `${c.period} · ${m ? MDP_STATUS_LABEL[m.status] : ''}` : ''} footer={c ? `Closes ${formatDate(c.closes)}.` : undefined}>
		{#if m && c}
			{#each TNA_CATEGORIES.filter((k) => k !== 'Functional' || who.cluster !== null) as k (k)}
				{@const n = m.lines.filter((l) => l.category === k).length}
				{@const min = minimumFor(c, who, cycleStore.contextFor(c, m.employeeId, today)?.done ?? new Map(), m, k)}
				<AttentionItem icon={n >= min ? ICON.done : ICON.request} title={k} text="{n} of {c.rules[k].min === c.rules[k].max ? c.rules[k].max : `${c.rules[k].min}–${c.rules[k].max}`}{n < min ? `, pick ${min - n} more` : ''}" />
			{/each}
		{/if}
	</AmberPanel>
{/snippet}

<DeskShell
	title="MDP"
	eyebrow="Learning &amp; Development · Learn"
	sub={tab === 'team' ? "Your team's development plans: decide each training, then send them to HR." : 'Your Management Development Plan: the trainings you need this cycle, picked from the lists for your level and cluster.'}
	stats={tab === 'team'
		? [
			{ label: 'Waiting for you', value: waiting.length, tone: waiting.length ? 'late' : 'plain' },
			{ label: 'Reminders', value: reminders, tone: reminders ? 'late' : 'plain' },
			{ label: 'Escalated to you', value: escalatedToMe, tone: escalatedToMe ? 'absent' : 'plain' },
			{ label: 'With HR', value: teamMdps.filter((m) => m.status === 'pending-hr').length }
		]
		: [
				{ label: 'Days left', value: daysLeft ?? '—', tone: daysLeft !== null && daysLeft <= 7 ? 'late' : 'plain' },
				{ label: 'Chosen', value: chosen },
				{ label: 'Approved', value: approvedLines },
				{ label: 'Still to pick', value: toPick, tone: toPick ? 'late' : 'plain' }
					]}
	tabs={isSupervisor ? tabRow : undefined}
	summary={tab === 'mine' ? summary : undefined}
	base={BASE}
>

	{#snippet headerActions()}
		<a href={withParams({ show: 'help' })} class="inline-flex items-center gap-1.5 text-sm font-semibold text-text-secondary hover:text-primary"><CircleHelp class="h-4 w-4" />Help</a>
	{/snippet}

	{#snippet grid()}
		{#if tab === 'team'}
			<div class="mt-4 space-y-8">
				{#if note}<p class="text-xs font-medium text-primary" role="status">{note}</p>{/if}
				{#if cycles.length > 1 && tpub}
					<select class="{FIELD} w-56" aria-label="Cycle" value={tpub.id} onchange={(e) => goto(`${BASE}?tab=team&cycle=${e.currentTarget.value}`)}>
						{#each cycles as c (c.id)}<option value={c.id}>{c.period} · {c.status === 'closed' ? 'Closed' : 'Published'}</option>{/each}
					</select>
				{/if}
				{#if cycleStore.ready}<TeamDelivery actor={me} {today} />{/if}
				{#if !tpub}
					<p class="text-sm text-text-muted">No TNA cycle is open.</p>
				{:else if !team.length && !waiting.length && !teamMdps.length}
					<p class="text-sm text-text-muted">You have no team MDPs.</p>
				{:else}
					<section data-guide="team-waiting">
						<div class="mb-3 flex flex-wrap items-center gap-2">
							<h3 class="text-sm font-bold text-text-primary">Waiting for you</h3>
							{#if ticked.length}
								<span class="ml-auto flex items-center gap-2">
									{#if confirming}
										<span class="text-xs text-text-secondary">Approve every training on {plural(ticked.length, 'MDP')} and send to HR?</span>
										<Button size="sm" variant="outline" onclick={() => (confirming = false)}>Cancel</Button>
										<GlowCta size="sm" onclick={bulk}>Yes, approve and send</GlowCta>
									{:else}
										<Button size="sm" onclick={() => (confirming = true)}>Approve and send {ticked.length}</Button>
									{/if}
								</span>
							{/if}
						</div>
						{#if waiting.length}
							<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
								{#each waiting as m (m.id)}
									{@const sla = slaOf(m, today)}
									<li class="flex items-center gap-3 px-4 py-2.5">
										<Checkbox bind:checked={() => ticked.includes(m.id), () => (ticked = ticked.includes(m.id) ? ticked.filter((x) => x !== m.id) : [...ticked, m.id])}><span class="sr-only">Select {name(m.employeeId)}</span></Checkbox>
										<a href="{BASE}?case={m.id}" class="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
											<span class="min-w-0 flex-1">
												<span class="block truncate text-sm font-semibold text-text-primary">{name(m.employeeId)}</span>
												<span class="block truncate text-xs text-text-muted">{m.snapshot?.designation} · {plural(m.lines.length, 'training')} · submitted {formatDate(m.submittedAt)}</span>
											</span>
											{#if sla?.state === 'escalated'}<span class="rounded-md bg-status-absent-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-absent-text">Escalated · {sla.days}d</span>{:else if sla?.state === 'reminder'}<span class="rounded-md bg-status-late-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-late-text">Reminder · {sla.days}d</span>{:else if sla}<span class="text-xs text-text-muted">{sla.days}d</span>{/if}
										</a>
									</li>
								{/each}
							</ul>
						{:else}
							<p class="text-sm text-text-muted">Nothing waiting for you.</p>
						{/if}
					</section>

					{#if teamMdps.length || deptMdps.length}
						<section>
							{#if isHead}
								<div class="mb-3 flex gap-2" role="tablist" aria-label="Whose MDPs">
									<a href="{BASE}?{new URLSearchParams({ tab: 'team', ...(tpub ? { cycle: tpub.id } : {}) })}" class={pill(!showDept)}>Your team</a>
									<a href="{BASE}?{new URLSearchParams({ tab: 'team', ...(tpub ? { cycle: tpub.id } : {}), show: 'department' })}" class={pill(showDept)}>Department <span class="text-text-muted">{deptMdps.length}</span></a>
								</div>
							{/if}
							<div class="mb-3 flex flex-wrap items-center gap-2" role="tablist">
								<h3 class="mr-2 text-sm font-bold text-text-primary">{showDept ? 'Your department' : 'Your team'}</h3>
								<a href={q({})} class={pill(!filter)}>All <span class="text-text-muted">{listed.length}</span></a>
								{#each STATUSES as st (st)}<a href={q({ status: st })} class={pill(filter === st)}>{MDP_STATUS_LABEL[st]} <span class="text-text-muted">{listed.filter((m) => m.status === st).length}</span></a>{/each}
								<Button size="sm" variant="outline" class="ml-auto" disabled={!listed.length} onclick={exportList}>Export</Button>
							</div>
							<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
								{#each shown as m (m.id)}
									<li><a href="{BASE}?case={m.id}" class="flex items-center gap-3 px-4 py-2.5 hover:bg-inset/40"><span class="min-w-0 flex-1 truncate text-sm text-text-primary">{name(m.employeeId)}</span><span class="text-xs text-text-muted">{MDP_STATUS_LABEL[m.status]}</span></a></li>
								{:else}
									<li class="px-4 py-3 text-sm text-text-muted">None.</li>
								{/each}
							</ul>
						</section>
					{/if}

					{#if (noMdp.length || nominations.length) && isOpen(tpub, today)}
						<section>
							<h3 class="mb-1 text-sm font-bold text-text-primary">No MDP yet</h3>
							<p class="mb-3 text-xs text-text-muted">Nominate trainings for a report who hasn't started; it goes straight to HR.</p>
							<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
								{#each nominations as m (m.id)}
									<li class="flex items-center gap-3 px-4 py-2.5"><span class="min-w-0 flex-1 truncate text-sm text-text-primary">{name(m.employeeId)}</span><a href="{BASE}?case={m.id}" class="text-xs font-semibold text-primary hover:underline">Continue nomination</a></li>
								{/each}
								{#each noMdp as e (e.id)}
									<li class="flex items-center gap-3 px-4 py-2.5"><span class="min-w-0 flex-1 truncate text-sm text-text-primary">{e.name} <span class="text-xs text-text-muted">· {e.designation}</span></span><button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => nominate(e.id)}>Nominate</button></li>
								{/each}
							</ul>
						</section>
					{/if}
				{/if}
			</div>
		{:else}
		<div class="mt-4 space-y-4">
			{#if gateText}<p class="text-sm font-medium text-text-secondary" role="status">{gateText}</p>{/if}
			<MineSummary mdp={current} cycle={pub} {who} {today} {gate} {daysLeft} base={BASE} onstart={start} earlier={mine.filter((x) => x !== current)} />
		</div>
		{/if}
	{/snippet}

	{#snippet caseView(id)}
		{#if tab === 'team'}
			{@const t = cycleStore.mdps.find((x) => x.id === id)}
			{#if t && t.status === 'draft' && t.nominatedBy === me}
				{#key t.id}<MdpView mdp={t} actor={me} onback={() => goto(TEAM)} />{/key}
			{:else if t && t.snapshot && (waiting.includes(t) || teamMdps.includes(t) || deptMdps.includes(t))}
				{#key t.id}<ReviewView mdp={t} actor={me} onback={() => goto(TEAM)} />{/key}
			{:else}
				<p class="text-sm text-text-muted">This MDP isn't one of your team's. <a href={TEAM} class="font-semibold text-primary hover:underline">Back to Team</a></p>
			{/if}
		{:else}
		{@const m = cycleStore.mdps.find((x) => x.id === id && x.employeeId === ldRole.personId)}
		{#if m && cycleStore.byId(m.cycleId)}
			{#key m.id}<MdpView mdp={m} onback={() => goto(BASE)} />{/key}
		{:else}
			<p class="text-sm text-text-muted">This MDP isn't yours or no longer exists. <a href={BASE} class="font-semibold text-primary hover:underline">Back to MDP</a></p>
		{/if}
		{/if}
	{/snippet}
</DeskShell>

<Modal open={helpOpen} title="Help" subtitle="Answers to common questions." maxWidth="lg" reveal="dots" onclose={() => goto(withParams({ show: null }), { replaceState: true, noScroll: true })}>
	<FaqList {faqs} />
</Modal>
