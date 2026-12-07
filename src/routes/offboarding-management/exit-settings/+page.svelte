<script lang="ts">
	import { page } from '$app/state';
	import { Bell, Clock, FileText, Gavel, ListChecks, MessageSquareText, Scale, Wallet } from '@lucide/svelte';
	import { mainTab } from '$lib/components/ui/tabs';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import ApprovalsTab from '$lib/components/exit-settings/ApprovalsTab.svelte';
	import ChecklistsTab from '$lib/components/exit-settings/ChecklistsTab.svelte';
	import InterviewTab from '$lib/components/exit-settings/InterviewTab.svelte';
	import BenefitsTab from '$lib/components/exit-settings/BenefitsTab.svelte';
	import EscalationTab from '$lib/components/exit-settings/EscalationTab.svelte';
	import NoticeTab from '$lib/components/exit-settings/NoticeTab.svelte';
	import SlaTab from '$lib/components/exit-settings/SlaTab.svelte';
	import TemplatesTab from '$lib/components/exit-settings/TemplatesTab.svelte';
	import NoticesButton from '$lib/components/exit-cases/NoticesButton.svelte';

	type TabId = 'notice' | 'sla' | 'escalation' | 'benefits' | 'approvals' | 'checklists' | 'interview' | 'templates';
	const TABS: { id: TabId; label: string; icon: typeof Bell }[] = [
		{ id: 'notice', label: 'Notice rules', icon: Scale },
		{ id: 'sla', label: 'SLAs', icon: Clock },
		{ id: 'escalation', label: 'Escalation', icon: Bell },
		{ id: 'benefits', label: 'Benefits and settlement', icon: Wallet },
		{ id: 'approvals', label: 'Delegation of Authority', icon: Gavel },
		{ id: 'checklists', label: 'Clearance checklists', icon: ListChecks },
		{ id: 'interview', label: 'Exit interview', icon: MessageSquareText },
		{ id: 'templates', label: 'Templates', icon: FileText }
	];
	/** The settings group each pending item belongs to opens on this tab */
	const TAB_OF = { notice: 'notice', benefits: 'benefits', settlement: 'benefits' } as const;

	// The tab is in the address (`?tab=`, the mind map links to them)
	const tab = $derived<TabId>(TABS.find((x) => x.id === page.url.searchParams.get('tab'))?.id ?? 'notice');
	const pending = $derived(settings.pending);
</script>

<svelte:head>
	<title>Exit Settings — HRIS Enterprise</title>
</svelte:head>

{#if roleContext.role !== 'sysadmin' && roleContext.role !== 'superadmin'}
	<div class="rounded-xl border border-border-default bg-surface p-8">
		<h1 class="text-lg font-bold text-text-primary">Exit Settings is for the System Admin</h1>
		<p class="mt-1 text-sm text-text-secondary">Use the Dev simulator (bottom right) to act as System Admin. This screen shows rules only and never any case.</p>
	</div>
{:else}
	<div class="space-y-6">
		<PageHero
			title="Exit Settings"
			eyebrow="Off boarding"
			sub="The rules the exit workflow runs on, and the wording of its documents."
			stats={[
				{ label: 'Pending confirmation', value: pending.length, tone: pending.length ? 'late' : 'plain' },
				{ label: 'Setting groups', value: TABS.length }
			]}
		/>

		<!-- Desk Page Pattern v3 frame: no left panel; problems are alert strips under the one tab row -->
		<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
			<section class="min-w-0 p-6 pt-6" aria-label="Settings">
				<nav class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" aria-label="Setting groups">
					{#each TABS as t (t.id)}
						<a href="?tab={t.id}" aria-current={tab === t.id ? 'page' : undefined} class={mainTab(tab === t.id)}><t.icon class="mr-1 h-4 w-4" />{t.label}</a>
					{/each}
					<!-- Values still to confirm go in the Notices button at the end of the tab row -->
					<span class="ml-auto flex items-stretch">
						<NoticesButton
							notices={pending.map((p) => ({
								text: `${p.issue} · ${p.label}: check the values on the ${TABS.find((t) => t.id === TAB_OF[p.group as keyof typeof TAB_OF])?.label} tab, then confirm.`,
								actionLabel: 'Mark confirmed',
								onaction: () => settings.confirm(p.group)
							}))}
						/>
					</span>
				</nav>

				<div class="mt-6">
					<!-- Each tab keeps its own draft, so a keyed block resets it when the admin returns after confirming -->
					{#key `${tab}:${pending.length}`}
						{#if tab === 'notice'}<NoticeTab />
						{:else if tab === 'sla'}<SlaTab />
						{:else if tab === 'escalation'}<EscalationTab />
						{:else if tab === 'benefits'}<BenefitsTab />
						{:else if tab === 'approvals'}<ApprovalsTab />
						{:else if tab === 'checklists'}<ChecklistsTab />
						{:else if tab === 'interview'}<InterviewTab />
						{:else}<TemplatesTab />{/if}
					{/key}
				</div>
			</section>
		</div>
	</div>
{/if}
