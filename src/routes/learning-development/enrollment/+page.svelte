<!-- Enrollment (ld-enrollment-page): who gets into which course or training. Requests to decide, invitations sent and
	 who is in what, as Learn-style tabs (?view=), plus Invite people. The tab follows the old pages' own parameters
	 (?batch → Invitations; ?training or ?tab → Participants), so their links keep working. -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { Inbox, Mail, Plus, Users } from '@lucide/svelte';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import RequestsTab from '$lib/components/learning-development/enrollment/RequestsTab.svelte';
	import InvitationsTab from '$lib/components/learning-development/enrollment/InvitationsTab.svelte';
	import ParticipantsTab from '$lib/components/learning-development/enrollment/ParticipantsTab.svelte';
	import InviteModal from '$lib/components/learning-development/enrollment/InviteModal.svelte';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import { requestStore } from '$lib/data/learning-development/requests/store.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import '$lib/components/learning-development/overview/viz.css';

	const BASE = '/learning-development/enrollment';
	onMount(() => requestStore.ensure());

	const q = $derived(page.url.searchParams);
	const view = $derived.by(() => {
		const v = q.get('view');
		if (v === 'requests' || v === 'invitations' || v === 'participants') return v;
		if (q.has('batch')) return 'invitations';
		if (q.has('training') || q.has('tab')) return 'participants';
		return 'requests';
	});
	const TABS = $derived([
		{ id: 'requests', label: 'Requests', icon: Inbox, n: requestStore.items.filter((i) => !i.decision).length },
		{ id: 'invitations', label: 'Invitations', icon: Mail, n: trainingStore.invitations.length },
		{ id: 'participants', label: 'Participants', icon: Users, n: trainingStore.trainings.filter((t) => t.kind === 'ilt' && (t.status === 'published' || t.status === 'archived')).length }
	] as const);

	let inviting = $state(false);
	let note = $state('');
</script>

<svelte:head>
	<title>Enrollment — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero title="Enrollment" eyebrow="Learning &amp; Development · Manage" sub="Requests to join or for more time, invitations sent, and who is in each training." />

	<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
		<section class="min-w-0 p-6 pt-6" aria-label="Enrollment" data-guide="page-main">
			<!-- Main tabs in the Learn style, flush under the hero; Invite people on the right -->
			<nav class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" aria-label="Enrollment">
				{#each TABS as t (t.id)}
					<a href="{BASE}?view={t.id}" aria-current={view === t.id ? 'page' : undefined} class={mainTab(view === t.id)}>
						<t.icon class="mr-1 h-4 w-4" />{t.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(view === t.id)}>{t.n}</span>
					</a>
				{/each}
				<!-- Full height of the tab row, flush right, square -->
				<button type="button" class="ml-auto inline-flex h-14 items-center gap-1.5 bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90" onclick={() => (inviting = true)}><Plus class="h-4 w-4" />Invite people</button>
			</nav>

			{#if note}<p class="mt-4 rounded-lg bg-status-present-bg px-4 py-2.5 text-sm font-medium text-status-present-text" role="status">{note}</p>{/if}

			<div class="mt-6">
				{#if view === 'requests'}<RequestsTab />
				{:else if view === 'invitations'}<InvitationsTab />
				{:else}<ParticipantsTab />{/if}
			</div>
		</section>
	</div>
</div>

<InviteModal open={inviting} onclose={() => (inviting = false)} ondone={(text) => (note = text)} />
