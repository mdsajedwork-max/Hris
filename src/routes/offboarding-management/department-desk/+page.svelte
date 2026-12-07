<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui';
	import { inMonth, toYearMonth } from '$lib/data/exit-cases/calendar';
	import { awaitingSalesAdmin, DEPT_CLEARANCE, deptCases, isDeptRole, readyToPay } from '$lib/data/exit-cases/departmentQueue';
	import { actionsForRole, busiestLane } from '$lib/data/exit-cases/queueRegistry';
	import type { Role } from '$lib/data/exit-cases/roles';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { isActive } from '$lib/data/exit-cases/selectors';
	import { todayIso } from '$lib/data/offboardingDates';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import { Inbox, PenLine, ShieldCheck, Wallet } from '@lucide/svelte';
	import ActionRows from '$lib/components/exit-cases/ActionRows.svelte';
	import NoticesButton from '$lib/components/exit-cases/NoticesButton.svelte';
	import CaseRow from '$lib/components/exit-cases/CaseRow.svelte';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import MainTabs from '$lib/components/exit-cases/MainTabs.svelte';
	import MonthSlider from '$lib/components/exit-cases/MonthSlider.svelte';
	import DeptCaseView from '$lib/components/department-desk/DeptCaseView.svelte';

	const BASE = '/offboarding-management/department-desk';
	type Tab = 'clear' | 'pay' | 'route';

	/** Per role: what the desk says and which tabs it has */
	const ROLE_VIEW: Record<string, { sub: string; panelSub: string; tabs: { id: Tab; label: string }[] }> = {
		it: { sub: 'Confirm access is revoked, record damage and release the IT clearance.', panelSub: 'IT clearances, soonest first.', tabs: [{ id: 'clear', label: 'Clearances' }] },
		accounts: {
			sub: 'State dues and payables, release the clearance and record the final payment.',
			panelSub: 'Clearances and payments, soonest first.',
			tabs: [
				{ id: 'clear', label: 'Clearances' },
				{ id: 'pay', label: 'Payments' }
			]
		},
		rsm: { sub: 'Verify the distributor letter and release the RSM/ASM clearance.', panelSub: 'Letters and clearances, soonest first.', tabs: [{ id: 'clear', label: 'Clearances' }] },
		salesAdmin: {
			sub: 'Collect the Unit Director and Sales Head signatures, then release the Sales clearance.',
			panelSub: 'Signatures and clearances, soonest first.',
			tabs: [
				{ id: 'clear', label: 'Clearances' },
				{ id: 'route', label: 'Signatures' }
			]
		},
		// Checklist departments (clearance-checklist-templates): one tab, a checklist per clearance
		admin: { sub: 'Check the assets come back, record any damage and release the Admin clearance.', panelSub: '', tabs: [{ id: 'clear', label: 'Clearances' }] },
		store: { sub: 'Check issued stock comes back and release the Store clearance.', panelSub: '', tabs: [{ id: 'clear', label: 'Clearances' }] },
		canteen: { sub: 'Settle the canteen bill and release the Canteen clearance.', panelSub: '', tabs: [{ id: 'clear', label: 'Clearances' }] },
		aefps: { sub: 'Settle fair price shop purchases and release the AEFPS clearance.', panelSub: '', tabs: [{ id: 'clear', label: 'Clearances' }] },
		legal: { sub: 'Check for legal matters, handle director nomination withdrawals and release the Legal clearances.', panelSub: '', tabs: [{ id: 'clear', label: 'Clearances' }] }
	};

	let month = $state(toYearMonth(todayIso()));

	// Super Admin acts as a default lane (`?lane=`, else the busiest; another lane is picked by acting as it in the Dev simulator); `role` is that lane from here on
	const LANE_ROLES: Role[] = ['it', 'accounts', 'rsm', 'salesAdmin', 'admin', 'store', 'canteen', 'aefps', 'legal'];
	const superadmin = $derived(roleContext.role === 'superadmin');
	let lane = $state<Role>(busiestLane(LANE_ROLES, registry.cases));
	$effect(() => {
		const l = page.url.searchParams.get('lane') as Role | null;
		if (l && LANE_ROLES.includes(l)) lane = l;
	});
	const role = $derived(superadmin ? lane : roleContext.role);
	const isDept = $derived(isDeptRole(role));
	const view = $derived(ROLE_VIEW[role] ?? ROLE_VIEW.it);
	const clearanceIds = $derived(DEPT_CLEARANCE[role] ?? []);
	const today = $derived(registry.today);
	const actions = $derived(isDept ? actionsForRole(role, registry.cases) : []);
	const mine = $derived(isDept ? deptCases(registry.cases, role) : []);

	// The tab is in the address (`?tab=`, the mind map links to them); without one, Needs you opens when it has items.
	// A tab the role does not have falls back to its first one; `activeTab` is the case tab (also what an opened case shows)
	const urlTab = $derived(page.url.searchParams.get('tab'));
	const activeTab = $derived<Tab>(view.tabs.find((t) => t.id === urlTab)?.id ?? view.tabs[0].id);
	const current = $derived(urlTab === 'needs' || (!view.tabs.some((t) => t.id === urlTab) && actions.length) ? 'needs' : activeTab);
	const TAB_ICON: Record<Tab, typeof Inbox> = { clear: ShieldCheck, pay: Wallet, route: PenLine };
	const TABS = $derived([
		{ id: 'needs', label: 'Needs you', icon: Inbox, n: actions.length, href: `${BASE}?tab=needs` },
		...view.tabs.map((t) => ({ id: t.id, label: t.label, icon: TAB_ICON[t.id], n: tabCount(t.id), href: `${BASE}?tab=${t.id}` }))
	]);
	const inTab = (c: ExitRequest, t: Tab) =>
		t === 'pay' ? c.approvals.some((a) => a.id === 'payment' && a.state !== 'waiting') : t === 'route' ? awaitingSalesAdmin(c) : !!c.accepted;
	const tabCount = (t: Tab) => (t === 'pay' ? mine.filter(readyToPay).length : mine.filter((c) => inTab(c, t)).length);

	const boardCases = $derived(mine.filter((c) => inTab(c, activeTab) && inMonth(c, month, toYearMonth(today))));
	const waiting = (c: { ownerId: string }) => actions.filter((a) => a.caseId === c.ownerId).length;
	const shown = $derived([...boardCases].sort((a, b) => waiting(b) - waiting(a) || a.lastDay.localeCompare(b.lastDay)));
	const late = $derived(actions.filter((a) => a.due && a.due < today));
	// Overdue items go in the Notices button at the end of the tab row
	const notices = $derived(late.map((a) => ({ text: `Overdue: ${a.title}`, href: `${BASE}?case=${a.caseId}` })));
	const overdue = $derived(late.length);
	const released = $derived(
		mine.filter((c) => {
			const mineHere = c.clearances.filter((t) => clearanceIds.includes(t.id));
			return mineHere.length > 0 && mineHere.every((t) => t.status !== 'progress' && t.status !== 'waiting');
		}).length
	);
</script>


<DeskShell
	title="Department Desk"
	eyebrow="Off boarding"
	sub={view.sub}
	allowed={isDept}
	deniedTitle="Department Desk is for the clearance departments"
	deniedText="Use the Dev simulator (bottom right) to act as IT, Accounts, RSM/ASM, Sales Admin, Admin Department, Store, Canteen, AEFPS or Legal."
	stats={[
		{ label: 'Need you', value: actions.length, tone: actions.length ? 'late' : 'plain' },
		{ label: 'Overdue', value: overdue, tone: 'absent' },
		{ label: 'In progress', value: mine.filter(isActive).length },
		{ label: 'Released', value: released }
	]}
	base={BASE}
>
	{#snippet tabs()}
		<MainTabs tabs={TABS} active={current}>
			{#snippet end()}<NoticesButton {notices} />{#if current !== 'needs'}<MonthSlider bind:month square />{/if}{/snippet}
		</MainTabs>
	{/snippet}

	{#snippet grid()}
		{#if current === 'needs'}
			{#if actions.length}
				<div class="-mx-6 -mb-6 border-t border-border-default"><ActionRows items={actions} base={BASE} {today} /></div>
			{:else}
				<p class="-mx-6 -mb-6 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">Nothing needs you. Clearances appear here once HR accepts a resignation.</p>
			{/if}
		{:else if shown.length}
			<ul class="-mx-6 -mb-6 divide-y divide-border-default border-t border-border-default">
				{#each shown as c (c.ownerId)}
					<CaseRow {c} {today} href="{BASE}?tab={activeTab}&case={c.ownerId}" waiting={waiting(c)} />
				{/each}
			</ul>
		{:else}
			<p class="-mx-6 -mb-6 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">No cases here.</p>
		{/if}
	{/snippet}

	{#snippet caseView(id)}
		{@const selected = registry.byId(id)}
		{#if selected && mine.some((c) => c.ownerId === selected.ownerId) && isDept}
			<DeptCaseView c={selected} {role} tab={activeTab} {today} back="{BASE}?tab={urlTab ?? current}" />
		{:else}
			<div class="space-y-3">
				<p class="text-sm font-semibold text-text-primary">This case is not open to your department yet.</p>
				<p class="text-xs text-text-secondary">Cases appear here once HR accepts the resignation.</p>
				<Button variant="outline" onclick={() => goto(BASE)}>Back to the list</Button>
			</div>
		{/if}
	{/snippet}
</DeskShell>
