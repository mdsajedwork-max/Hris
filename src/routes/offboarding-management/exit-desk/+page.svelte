<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { Archive, FileText, Inbox, ListChecks, Plus, RotateCcw, UserCheck } from '@lucide/svelte';
	import { Button, Input, Select } from '$lib/components/ui';
	import { rowAction } from '$lib/components/ui/tabs';
	import { inMonth, toYearMonth } from '$lib/data/exit-cases/calendar';
	import { BOARD_TABS, filterBoard } from '$lib/data/exit-cases/hrBoard';
	import { HR_KIND_LABEL, hrActions } from '$lib/data/exit-cases/hrQueue';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { caseDue, isActive, type ActionItem } from '$lib/data/exit-cases/selectors';
	import { HR_INITIATED } from '$lib/data/exit-cases/variants';
	import { todayIso } from '$lib/data/offboardingDates';
	import { estimateForRequest } from '$lib/data/self-exit/estimate';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import ActionRows from '$lib/components/exit-cases/ActionRows.svelte';
	import NoticesButton from '$lib/components/exit-cases/NoticesButton.svelte';
	import CaseRow from '$lib/components/exit-cases/CaseRow.svelte';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import MainTabs from '$lib/components/exit-cases/MainTabs.svelte';
	import MonthSlider from '$lib/components/exit-cases/MonthSlider.svelte';
	import CaseWorkspace from '$lib/components/exit-desk/CaseWorkspace.svelte';

	const BASE = '/offboarding-management/exit-desk';

	let month = $state(toYearMonth(todayIso()));
	let search = $state('');
	let route = $state('');
	let type = $state('');

	const cases = $derived(registry.cases);
	const actions = $derived(hrActions(cases));
	const today = $derived(registry.today);
	const boardCases = $derived(cases.filter((c) => inMonth(c, month, toYearMonth(today))));
	const overdue = (c: ExitRequest) => {
		const due = caseDue(c);
		return !!due && today > due;
	};
	const net = (c: ExitRequest) => (c.topSheets.at(-1)?.estimate ?? estimateForRequest(c)).net;

	// The tab is in the address (`?tab=`); without one, Inbox opens when HR has items, else Accept
	const tab = $derived.by(() => {
		const t = page.url.searchParams.get('tab');
		if (BOARD_TABS.some((b) => b.id === t)) return t!;
		return actions.length ? 'inbox' : 'accept';
	});
	const tabDef = $derived(BOARD_TABS.find((t) => t.id === tab) ?? BOARD_TABS[0]);
	const shown = $derived(
		filterBoard(boardCases.filter((c) => tabDef.test(c, actions)), { search, route, type }).sort((a, b) => Number(overdue(b)) - Number(overdue(a)) || a.lastDay.localeCompare(b.lastDay))
	);
	const ICON: Record<string, typeof Inbox> = { inbox: Inbox, accept: UserCheck, exit: ListChecks, topsheet: FileText, returned: RotateCcw, close: Archive };
	const TABS = $derived(
		BOARD_TABS.map((t) => ({
			id: t.id,
			label: t.label,
			icon: ICON[t.id] ?? Inbox,
			// Inbox counts the actions it lists; the others the cases in the month
			n: t.id === 'inbox' ? actions.length : boardCases.filter((c) => t.test(c, actions)).length,
			href: `${BASE}?tab=${t.id}`
		}))
	);
	// Inbox: HR's actions grouped by step, in the order of HR_KIND_LABEL
	const groups = $derived(
		(Object.keys(HR_KIND_LABEL) as ActionItem['kind'][]).map((kind) => ({ kind, items: actions.filter((a) => a.kind === kind) })).filter((g) => g.items.length)
	);
	const late = $derived(actions.filter((a) => a.due && a.due < today));
	// Overdue items go in the Notices button at the end of the tab row
	const notices = $derived(late.map((a) => ({ text: `Overdue: ${a.title}`, href: `${BASE}?case=${a.caseId}` })));

	const typeOptions = [{ value: '', label: 'All exit types' }, { value: 'Resignation', label: 'Resignation' }, ...HR_INITIATED.map((t) => ({ value: t, label: t }))];
	const routeOptions = [{ value: '', label: 'All routes' }, ...['Corporate', 'Factory', 'Sales'].map((r) => ({ value: r, label: r }))];
</script>

<DeskShell
	title="Exit Desk"
	eyebrow="Off boarding"
	sub="Accept resignations, run exit interviews, prepare settlements and close cases."
	allowed={roleContext.role === 'hr' || roleContext.role === 'superadmin'}
	deniedTitle="Exit Desk is for HR"
	deniedText="Use the Dev simulator (bottom right) to act as HR."
	stats={[
		{ label: 'Due today', value: cases.filter((c) => isActive(c) && caseDue(c) === today).length, tone: 'late' },
		{ label: 'Overdue', value: cases.filter((c) => isActive(c) && overdue(c)).length, tone: 'absent' },
		{ label: 'Open cases', value: cases.filter(isActive).length },
		{ label: 'Recoverable', value: cases.filter((c) => isActive(c) && c.topSheets.length > 0 && net(c) < 0).length }
	]}
	base={BASE}
>
	{#snippet tabs()}
		<MainTabs tabs={TABS} active={tab}>
			{#snippet end()}
				<NoticesButton {notices} />
				{#if tab !== 'inbox'}<MonthSlider bind:month square />{/if}
				<button type="button" class={rowAction()} onclick={() => goto(`${BASE}/create`)}><Plus class="h-4 w-4" />Create an exit</button>
			{/snippet}
		</MainTabs>
	{/snippet}

	{#snippet belowTabs()}
		{#if tab !== 'inbox'}
			<div class="mt-6 grid gap-3 md:grid-cols-[1fr_180px_180px]">
				<Input placeholder="Search by name or reference" aria-label="Search cases" bind:value={search} />
				<Select options={routeOptions} bind:value={route} aria-label="Route" />
				<Select options={typeOptions} bind:value={type} aria-label="Exit type" />
			</div>
		{/if}
	{/snippet}

	{#snippet grid()}
		{#if tab === 'inbox'}
			{#if groups.length}
				<div class="-mx-6 -mb-6 border-t border-border-default">
					{#each groups as g (g.kind)}<ActionRows items={g.items} base={BASE} {today} heading="{HR_KIND_LABEL[g.kind]} · {g.items.length}" />{/each}
				</div>
			{:else}
				<p class="-mx-6 -mb-6 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">Nothing needs HR right now. New items appear here as cases move.</p>
			{/if}
		{:else if shown.length}
			<ul class="-mx-6 -mb-6 mt-4 divide-y divide-border-default border-t border-border-default">
				{#each shown as c (c.ownerId)}
					<CaseRow {c} {today} href="{BASE}?tab={tab}&case={c.ownerId}" waiting={actions.filter((a) => a.caseId === c.ownerId).length} />
				{/each}
			</ul>
		{:else}
			<p class="-mx-6 -mb-6 mt-4 border-t border-dashed border-border-default p-6 text-center text-sm text-text-muted">No cases here.</p>
		{/if}
	{/snippet}

	{#snippet caseView(id)}
		{@const selected = registry.byId(id)}
		{#if selected}
			<CaseWorkspace c={selected} {today} back="{BASE}?tab={tab}" />
		{:else}
			<div class="space-y-3">
				<p class="text-sm font-semibold text-text-primary">This case was not found.</p>
				<Button variant="outline" onclick={() => goto(BASE)}>Back to the board</Button>
			</div>
		{/if}
	{/snippet}
</DeskShell>
