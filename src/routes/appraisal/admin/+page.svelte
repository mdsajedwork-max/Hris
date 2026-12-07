<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { CheckCircle2, ShieldX } from '@lucide/svelte';
	import { Card } from '$lib/components/ui';
	import type { StageId } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import AdminDashboard from '$lib/components/appraisal/admin/AdminDashboard.svelte';
	import ManageCycle from '$lib/components/appraisal/admin/ManageCycle.svelte';
	import AdminTabs from '$lib/components/appraisal/admin/AdminTabs.svelte';
	import AppraisalShell from '$lib/components/appraisal/AppraisalShell.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import { Alert02Icon, CheckmarkCircle02Icon, Notification01Icon, PencilEdit02Icon, Task01Icon } from '@hugeicons/core-free-icons';

	// Two workspaces: Dashboard (monitor) and Manage cycle (setup + work), kept in the URL
	const view = $derived(page.url.searchParams.get('view') === 'manage' ? 'manage' : 'dashboard');
	const step = $derived(page.url.searchParams.get('step') as StageId | null);
	const tab = $derived(page.url.searchParams.get('tab'));

	const openStep = (s: StageId, t?: string) => go({ view: 'manage', step: s, ...(t ? { tab: t } : {}) });

	function go(params: Record<string, string>) {
		goto(`?${new URLSearchParams(params)}`, { noScroll: true, keepFocus: true });
	}

	const p = $derived(store.adminProgress);
	const stats = $derived([
		{ label: 'In this cycle', value: p.total },
		{ label: 'Topic requests', value: p.pendingRequests.length, tone: p.pendingRequests.length ? ('late' as const) : ('plain' as const) },
		{ label: 'Supervisors behind', value: p.pendingBySupervisor.length, tone: p.pendingBySupervisor.length ? ('late' as const) : ('plain' as const) },
		{ label: 'Open concerns', value: p.openConcerns, tone: p.openConcerns ? ('absent' as const) : ('plain' as const) }
	]);

	// "Needs you" rows: icon, action label and handler per attention kind
	const KIND = {
		setup: { icon: Task01Icon, label: 'Assign topics', run: () => openStep('setup', 'assign') },
		request: { icon: PencilEdit02Icon, label: 'Open requests', run: () => openStep('topic-review') },
		behind: { icon: Notification01Icon, label: 'Send reminder', run: (sup?: string) => showToast(`Reminder sent to ${store.employee(sup)?.name} (demo)`) },
		concern: { icon: Alert02Icon, label: 'View concern', run: () => openStep('dispute-window') }
	};

	let toast = $state<string | null>(null);
	let toastTimer: ReturnType<typeof setTimeout> | undefined;
	function showToast(message: string) {
		toast = message;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => (toast = null), 3000);
	}
</script>

<svelte:head>
	<title>Appraisal Admin — HRIS Enterprise</title>
</svelte:head>

{#if !store.isHr}
	<Card padding="lg">
		<div class="flex flex-col items-center text-center py-6">
			<div class="w-10 h-10 rounded-[10px] bg-status-absent-bg text-status-absent-text flex items-center justify-center">
				<ShieldX class="w-5 h-5" />
			</div>
			<h2 class="mt-3 text-base font-bold text-text-primary">No access</h2>
			<p class="mt-1 max-w-md text-sm text-text-muted">Appraisal Admin is available to HR only.</p>
		</div>
	</Card>
{:else}
	<AppraisalShell
		title="Appraisal Admin"
		sub="Run the cycle: setup, topic requests, Corp scores and publishing."
		{stats}
		panelTitle="Needs you"
		panelSub={`${store.currentStage.name}: what is waiting on HR.`}
		panelFooter="Reminders are a demo and are not sent."
		wide={view === 'manage'}
	>
		{#snippet panel()}
			{#each store.attentionItems as it (it.key)}
				{@const k = KIND[it.kind]}
				<AttentionItem icon={k.icon} title={it.label} text={it.detail} actionLabel={k.label} onaction={() => k.run(it.supervisorId)} />
			{:else}
				<AttentionItem icon={CheckmarkCircle02Icon} title="Nothing needs you right now" text="Nothing is pending in {store.currentStage.name}." />
			{/each}
		{/snippet}

		<AdminTabs />
		<div role="tabpanel">
			{#if view === 'dashboard'}
				<AdminDashboard onOpenStep={openStep} />
			{:else}
				<ManageCycle {step} {tab} onSelect={openStep} onToast={showToast} />
			{/if}
		</div>
	</AppraisalShell>
{/if}

{#if toast}
	<div
		role="status"
		class="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-surface border border-border-default shadow-[0_10px_30px_rgba(15,23,42,0.12)] text-sm text-text-primary"
	>
		<CheckCircle2 class="w-4 h-4 text-status-present" />
		{toast}
	</div>
{/if}
