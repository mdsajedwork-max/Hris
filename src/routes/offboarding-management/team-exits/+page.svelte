<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui';
	import { AlertTriangle, Archive, Inbox, ListChecks, Send, Users, Wallet } from '@lucide/svelte';
	import { rowAction } from '$lib/components/ui/tabs';
	import { inMonth, toYearMonth } from '$lib/data/exit-cases/calendar';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { actionsFor, caseDue, isActive, visibleCases } from '$lib/data/exit-cases/selectors';
	import { todayIso } from '$lib/data/offboardingDates';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ActionRows from '$lib/components/exit-cases/ActionRows.svelte';
	import NoticesButton from '$lib/components/exit-cases/NoticesButton.svelte';
	import CaseRow from '$lib/components/exit-cases/CaseRow.svelte';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import MainTabs from '$lib/components/exit-cases/MainTabs.svelte';
	import MonthSlider from '$lib/components/exit-cases/MonthSlider.svelte';
	import CaseView from '$lib/components/team-exits/CaseView.svelte';
	import ReportDeathModal from '$lib/components/team-exits/ReportDeathModal.svelte';

	const BASE = '/offboarding-management/team-exits';

	let month = $state(toYearMonth(todayIso()));
	let deathOpen = $state(false);

	const cases = $derived(visibleCases(registry.cases, 'supervisor'));
	const actions = $derived(actionsFor('supervisor', registry.cases));
	const today = $derived(registry.today);
	const boardCases = $derived(cases.filter((c) => inMonth(c, month, toYearMonth(today))));
	const overdue = (c: ExitRequest) => {
		const due = caseDue(c);
		return !!due && today > due;
	};

	// Filters by stage group
	const FILTERS: { id: string; label: string; icon: typeof Users; test: (c: ExitRequest) => boolean }[] = [
		{ id: 'all', label: 'All', icon: Users, test: () => true },
		{ id: 'forward', label: 'To forward', icon: Send, test: (c) => isActive(c) && c.stage <= 1 },
		{ id: 'exit', label: 'Exit tasks', icon: ListChecks, test: (c) => isActive(c) && c.stage >= 2 && c.stage <= 3 },
		{ id: 'later', label: 'Settlement and payment', icon: Wallet, test: (c) => isActive(c) && c.stage >= 4 },
		{ id: 'done', label: 'Closed', icon: Archive, test: (c) => !isActive(c) }
	];
	// The tab is in the address (`?tab=`, the mind map links to them); without one, Needs you opens when it has items
	const filter = $derived.by(() => {
		const t = page.url.searchParams.get('tab');
		if (t === 'needs' || FILTERS.some((f) => f.id === t)) return t!;
		return actions.length ? 'needs' : 'all';
	});
	const TABS = $derived([
		{ id: 'needs', label: 'Needs you', icon: Inbox, n: actions.length, href: `${BASE}?tab=needs` },
		...FILTERS.map((f) => ({ id: f.id, label: f.label, icon: f.icon, n: boardCases.filter(f.test).length, href: `${BASE}?tab=${f.id}` }))
	]);
	const late = $derived(actions.filter((a) => a.due && a.due < today));
	// Overdue items go in the Notices button at the end of the tab row
	const notices = $derived(late.map((a) => ({ text: `Overdue: ${a.title}`, href: `${BASE}?case=${a.caseId}` })));
	const shown = $derived(
		boardCases
			.filter((FILTERS.find((f) => f.id === filter) ?? FILTERS[0]).test)
			.sort((a, b) => Number(overdue(b)) - Number(overdue(a)) || a.lastDay.localeCompare(b.lastDay))
	);
</script>

<DeskShell
	title="Team Exits"
	eyebrow="Off boarding"
	sub="Forward resignations, sign handovers and release clearances for your team."
	allowed={roleContext.role === 'supervisor' || roleContext.role === 'superadmin'}
	deniedTitle="Team Exits is for supervisors"
	deniedText="Use the Dev simulator (bottom right) to act as a Supervisor."
	stats={[
		{ label: 'Need you', value: actions.length, tone: actions.length ? 'late' : 'plain' },
		{ label: 'Overdue', value: cases.filter((c) => isActive(c) && overdue(c)).length, tone: 'absent' },
		{ label: 'In progress', value: cases.filter(isActive).length },
		{ label: 'Closed', value: cases.filter((c) => !isActive(c)).length }
	]}
	base={BASE}
>
	{#snippet tabs()}
		<MainTabs tabs={TABS} active={filter}>
			{#snippet end()}
				<NoticesButton {notices} />
				{#if filter !== 'needs'}<MonthSlider bind:month square />{/if}
				<button type="button" class={rowAction('danger')} onclick={() => (deathOpen = true)}><AlertTriangle class="h-4 w-4" />Emergency case</button>
			{/snippet}
		</MainTabs>
	{/snippet}

	{#snippet grid()}
		{#if filter === 'needs'}
			{#if actions.length}
				<div class="-mx-6 -mb-6 border-t border-border-default"><ActionRows items={actions} base={BASE} {today} /></div>
			{:else}
				<p class="-mx-6 -mb-6 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">Nothing needs you. New items appear here when your team resigns.</p>
			{/if}
		{:else if shown.length}
			<ul class="-mx-6 -mb-6 divide-y divide-border-default border-t border-border-default">
				{#each shown as c (c.ownerId)}
					<CaseRow {c} {today} href="{BASE}?tab={filter}&case={c.ownerId}" waiting={actions.filter((a) => a.caseId === c.ownerId).length} />
				{/each}
			</ul>
		{:else}
			<p class="-mx-6 -mb-6 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">No cases here.</p>
		{/if}
	{/snippet}

	{#snippet caseView(id)}
		{@const selected = registry.byId(id)}
		{#if selected && cases.some((c) => c.ownerId === selected.ownerId)}
			<CaseView c={selected} {today} back="{BASE}?tab={filter}" />
		{:else}
			<div class="space-y-3">
				<p class="text-sm font-semibold text-text-primary">You do not have access to this case.</p>
				<p class="text-xs text-text-secondary">Supervisors only see cases of the people who report to them.</p>
				<Button variant="outline" onclick={() => goto(BASE)}>Back to my team</Button>
			</div>
		{/if}
	{/snippet}
</DeskShell>

<ReportDeathModal bind:open={deathOpen} onreported={(id) => goto(`${BASE}?case=${id}`)} />
