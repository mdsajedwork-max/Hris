<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui';
	import { inMonth, toYearMonth } from '$lib/data/exit-cases/calendar';
	import { overdueByOwner } from '$lib/data/exit-cases/overdue';
	import { actionsForRole, busiestLane } from '$lib/data/exit-cases/queueRegistry';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import type { Role } from '$lib/data/exit-cases/roles';
	import { ROLE_LABEL } from '$lib/data/exit-cases/roles';
	import { isActive } from '$lib/data/exit-cases/selectors';
	import { stepFor } from '$lib/data/self-exit/lifecycle/lanes';
	import { todayIso } from '$lib/data/offboardingDates';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ApprovalCaseView from '$lib/components/approval-desk/ApprovalCaseView.svelte';
	import GcpoPanel from '$lib/components/approval-desk/GcpoPanel.svelte';
	import { AlarmClock, FileText, Inbox } from '@lucide/svelte';
	import ActionRows from '$lib/components/exit-cases/ActionRows.svelte';
	import NoticesButton from '$lib/components/exit-cases/NoticesButton.svelte';
	import CaseRow from '$lib/components/exit-cases/CaseRow.svelte';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import MainTabs from '$lib/components/exit-cases/MainTabs.svelte';
	import MonthSlider from '$lib/components/exit-cases/MonthSlider.svelte';

	const BASE = '/offboarding-management/approval-desk';
	const LANE_ROLES: Role[] = ['iac', 'headIac', 'cfo', 'gcpo'];

	let month = $state(toYearMonth(todayIso()));

	// Super Admin acts as a default lane (`?lane=`, else the busiest; another lane is picked by acting as it in the Dev simulator); `role` is that lane from here on
	const superadmin = $derived(roleContext.role === 'superadmin');
	let lane = $state<Role>(busiestLane(LANE_ROLES, registry.cases));
	$effect(() => {
		const l = page.url.searchParams.get('lane') as Role | null;
		if (l && LANE_ROLES.includes(l)) lane = l;
	});
	const role = $derived(superadmin ? lane : roleContext.role);
	const isLane = $derived(LANE_ROLES.includes(role));
	const today = $derived(registry.today);
	const actions = $derived(isLane ? actionsForRole(role, registry.cases) : []);

	// Files the lane has at its step now, or has already signed (so past months show what it decided)
	const mine = $derived(
		isLane ? registry.cases.filter((c: ExitRequest) => !!stepFor(c, role) || c.approvals.some((a) => a.signatures?.some((s) => s.role === role))) : []
	);
	const boardCases = $derived(mine.filter((c) => inMonth(c, month, toYearMonth(today))));
	const overdueCount = $derived(overdueByOwner(registry.cases, today).reduce((n, g) => n + g.items.length, 0));
	const waiting = (c: ExitRequest) => actions.filter((a) => a.caseId === c.ownerId).length;
	const shown = $derived([...boardCases].sort((a, b) => waiting(b) - waiting(a) || a.lastDay.localeCompare(b.lastDay)));

	// The tab is in the address (`?tab=`, the mind map links to them); without one, Needs you opens when it has items.
	// Overdue exists for GCPO only, and TABS drops it for other roles
	const urlTab = $derived(page.url.searchParams.get('tab'));
	const tab = $derived(
		urlTab === 'needs' || urlTab === 'files' || (urlTab === 'overdue' && role === 'gcpo') ? urlTab : actions.length ? 'needs' : 'files'
	);
	const TABS = $derived([
		{ id: 'needs', label: 'Needs you', icon: Inbox, n: actions.length, href: `${BASE}?tab=needs` },
		{ id: 'files', label: 'Files', icon: FileText, n: boardCases.length, href: `${BASE}?tab=files` },
		...(role === 'gcpo' ? [{ id: 'overdue', label: 'Overdue', icon: AlarmClock, n: overdueCount, href: `${BASE}?tab=overdue` }] : [])
	]);
	const late = $derived(actions.filter((a) => a.due && a.due < today));
	// Overdue items go in the Notices button at the end of the tab row
	const notices = $derived(late.map((a) => ({ text: `Overdue: ${a.title}`, href: `${BASE}?case=${a.caseId}` })));
</script>


<DeskShell
	title="Approval Desk"
	eyebrow="Off boarding"
	sub="Approve, return or reject the settlement file at your step{isLane ? ` as ${ROLE_LABEL[role]}` : ''}."
	allowed={isLane}
	deniedTitle="Approval Desk is for IAC, Head of IAC, CFO and GCPO"
	deniedText="Use the Dev simulator (bottom right) to act as one of these roles."
	stats={[
		{ label: 'Need you', value: actions.length, tone: actions.length ? 'late' : 'plain' },
		{ label: 'Files in month', value: boardCases.length },
		{ label: 'Decided by you', value: mine.filter((c) => c.approvals.some((a) => a.signatures?.some((s) => s.role === role))).length },
		...(role === 'gcpo' ? [{ label: 'Overdue tasks', value: overdueCount, tone: 'absent' as const }] : [])
	]}
	base={BASE}
>
	{#snippet tabs()}
		<MainTabs tabs={TABS} active={tab}>
			{#snippet end()}<NoticesButton {notices} />{#if tab === 'files'}<MonthSlider bind:month square />{/if}{/snippet}
		</MainTabs>
	{/snippet}

	{#snippet grid()}
		{#if tab === 'overdue'}
			<div class="mt-4"><GcpoPanel base={BASE} /></div>
		{:else if tab === 'needs'}
			{#if actions.length}
				<div class="-mx-6 -mb-6 border-t border-border-default"><ActionRows items={actions} base={BASE} {today} /></div>
			{:else}
				<p class="-mx-6 -mb-6 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">Nothing needs your decision as {ROLE_LABEL[role]}. Files appear here when HR publishes a Top Sheet.</p>
			{/if}
		{:else if shown.length}
			<ul class="-mx-6 -mb-6 divide-y divide-border-default border-t border-border-default">
				{#each shown as c (c.ownerId)}
					<CaseRow {c} {today} href="{BASE}?tab=files&case={c.ownerId}" waiting={waiting(c)} />
				{/each}
			</ul>
		{:else}
			<p class="-mx-6 -mb-6 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">No files here.</p>
		{/if}
	{/snippet}

	{#snippet caseView(id)}
		{@const selected = registry.byId(id)}
		{#if selected && isLane && (isActive(selected) || mine.some((c) => c.ownerId === selected.ownerId)) && selected.approvals.length}
			<ApprovalCaseView c={selected} {role} back="{BASE}?tab={tab}" />
		{:else}
			<div class="space-y-3">
				<p class="text-sm font-semibold text-text-primary">This file has not reached the approval chain.</p>
				<p class="text-xs text-text-secondary">Files appear here once HR publishes the Top Sheet.</p>
				<Button variant="outline" onclick={() => goto(BASE)}>Back to the list</Button>
			</div>
		{/if}
	{/snippet}
</DeskShell>
