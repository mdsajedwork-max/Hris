<!-- One case for a department: who it is, the case facts, then the panel this department works in (the checklist
	 departments get one checklist panel per clearance they own) -->
<script lang="ts">
	import { DEPT_CLEARANCE } from '$lib/data/exit-cases/departmentQueue';
	import { ROLE_LABEL, type Role } from '$lib/data/exit-cases/roles';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CaseHeader from '$lib/components/exit-cases/CaseHeader.svelte';
	import Timeline from '$lib/components/self-exit/tracker/Timeline.svelte';
	import AccountsClearancePanel from './AccountsClearancePanel.svelte';
	import ChecklistClearancePanel from './ChecklistClearancePanel.svelte';
	import ItClearancePanel from './ItClearancePanel.svelte';
	import PaymentPanel from './PaymentPanel.svelte';
	import RsmPanel from './RsmPanel.svelte';
	import SalesAdminPanel from './SalesAdminPanel.svelte';
	import SalesSignaturesPanel from './SalesSignaturesPanel.svelte';

	let { c, role, tab, today, back }: { c: ExitRequest; role: Role; tab: 'clear' | 'pay' | 'route'; today: string; back: string } = $props();

	// Sales Admin works the original at Routing, then the clearance; the other roles have one panel
	const routing = $derived(role === 'salesAdmin' && !c.accepted);
	const COPY: Record<string, [string, string]> = {
		it: ['IT clearance', 'Confirm access is revoked, record any damage, then release.'],
		accounts: ['Accounts clearance', 'State the dues and payables, then release.'],
		rsm: ['RSM/ASM clearance', 'Verify the distributor letter, then release.'],
		salesAdmin: ['Sales Admin clearance', 'Verify and release the final Sales clearance.']
	};
	// Admin, Store, Canteen, AEFPS and Legal: the clearances this role owns on the case
	const CHECKLIST_ROLES: Role[] = ['admin', 'store', 'canteen', 'aefps', 'legal'];
	const owned = $derived(CHECKLIST_ROLES.includes(role) ? c.clearances.filter((t) => DEPT_CLEARANCE[role]?.includes(t.id)) : []);
	const title = $derived(routing ? 'Signatures for HR' : role === 'accounts' && tab === 'pay' ? 'Payment' : (COPY[role]?.[0] ?? 'Clearance'));
	const sub = $derived(routing ? 'Record the Unit Director and Sales Head signatures, then send to HR.' : role === 'accounts' && tab === 'pay' ? 'Record the payment after GCPO instructs.' : (COPY[role]?.[1] ?? ''));
</script>

<div class="space-y-8">

	<CaseHeader {c} eyebrow="Department Desk" {back} />

	{#each owned as t (t.id)}
		<div>
			<h3 class="text-lg font-bold text-text-primary">{t.label} clearance</h3>
			<p class="mb-4 mt-0.5 text-xs text-text-muted">Work through the checklist for this employee, then release.</p>
			<ChecklistClearancePanel {c} clearanceId={t.id} by={ROLE_LABEL[role]} />
		</div>
	{/each}

	{#if !owned.length}
	<div>
		<h3 class="text-lg font-bold text-text-primary">{title}</h3>
		<p class="mb-4 mt-0.5 text-xs text-text-muted">{sub}</p>
		{#if routing}<SalesSignaturesPanel {c} />
		{:else if role === 'it'}<ItClearancePanel {c} />
		{:else if role === 'rsm'}<RsmPanel {c} />
		{:else if role === 'salesAdmin'}<SalesAdminPanel {c} />
		{:else if tab === 'pay'}<PaymentPanel {c} {today} />
		{:else}<AccountsClearancePanel {c} />{/if}
	</div>
	{/if}

	<Timeline events={c.events} />
</div>
