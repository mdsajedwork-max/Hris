<!-- Enrollment, Requests tab (ld-enrollment-page): the former responses page without its hero and side panel -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon } from '@hugeicons/core-free-icons';
	import { Input } from '$lib/components/ui';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import ReasonModal from '$lib/components/learning-development/certificates/ReasonModal.svelte';
	import InboxItemRow from '$lib/components/learning-development/requests/InboxItem.svelte';
	import { diffDays, todayIso } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { requestStore as req } from '$lib/data/learning-development/requests/store.svelte';
	import type { InboxItem } from '$lib/data/learning-development/requests/types';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	const CHIPS = [
		{ id: 'all', label: 'All' },
		{ id: 'rsvp', label: 'RSVPs' },
		{ id: 'enrol', label: 'Enrollment' },
		{ id: 'extend', label: 'Extensions' }
	] as const;

	// The layout loads these; load here too in case this page mounted first (e.g. after a code reload)
	onMount(() => req.ensure());

	const today = todayIso();
	let chip = $state<(typeof CHIPS)[number]['id']>('all');
	let showDecided = $state(false);
	let search = $state('');
	let rejecting = $state<InboxItem | null>(null);

	const items = $derived(req.items);
	const open = $derived(items.filter((i) => !i.decision));
	const ofKind = (i: InboxItem, k: string) => k === 'all' || (k === 'extend' ? i.kind.startsWith('extend') : i.kind === k);
	const shown = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return items
			.filter((i) => ofKind(i, chip) && !!i.decision === showDecided)
			.filter((i) => !q || (employeeById(i.employeeId)?.name.toLowerCase().includes(q) ?? false) || (store.byId(i.trainingId)?.title.toLowerCase().includes(q) ?? false))
			.sort((a, b) => (showDecided ? (b.decision?.at ?? '').localeCompare(a.decision?.at ?? '') : a.at.localeCompare(b.at)));
	});

	// Needs attention: proposals for sessions in the next week, and requests waiting more than five days
	const soonProposals = $derived(
		open.filter((i) => {
			const t = store.byId(i.trainingId);
			const s = i.rsvp?.answer === 'propose' && t?.kind === 'ilt' && i.rsvp.session !== undefined ? t.sessions[i.rsvp.session] : undefined;
			return !!s?.date && s.date >= today && diffDays(today, s.date) <= 7;
		})
	);
	const waiting = $derived(open.filter((i) => i.kind !== 'rsvp' && diffDays(i.at.slice(0, 10), today) > 5));
	const decidedThisWeek = $derived(items.filter((i) => i.decision && i.decision.outcome !== 'answered' && diffDays(i.decision.at.slice(0, 10), today) <= 7).length);
</script>

<div class="viz">
			<div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Kind">
				{#each CHIPS as c (c.id)}
					<button
						type="button"
						role="tab"
						aria-selected={chip === c.id}
						onclick={() => (chip = c.id)}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {chip === c.id ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}"
					>
						{c.label} <span class="text-text-muted">{items.filter((i) => ofKind(i, c.id) && !!i.decision === showDecided).length}</span>
					</button>
				{/each}
				<div class="ml-auto inline-flex rounded-lg border border-border-default p-0.5 text-xs font-semibold" role="group" aria-label="Open or decided">
					<button type="button" class="rounded-md px-3 py-1 {!showDecided ? 'bg-primary-soft text-primary' : 'text-text-secondary'}" onclick={() => (showDecided = false)} aria-pressed={!showDecided}>Open</button>
					<button type="button" class="rounded-md px-3 py-1 {showDecided ? 'bg-primary-soft text-primary' : 'text-text-secondary'}" onclick={() => (showDecided = true)} aria-pressed={showDecided}>Decided</button>
				</div>
			</div>
			<div class="mt-4"><Input placeholder="Search by employee or training" aria-label="Search responses" bind:value={search} /></div>

			{#if shown.length}
				<!-- Square and edge to edge (out past the page section's 24px side padding): one-pixel dividers, no margin or rounded corners -->
				<ul class="-mx-6 mt-4 grid grid-cols-1 gap-px border-y border-border-default bg-border-default">
					{#each shown as item (item.id)}
						<InboxItemRow {item} onreject={(i) => (rejecting = i)} />
					{/each}
				</ul>
			{:else}
				<p class="mt-6 rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">{showDecided ? 'Nothing decided here yet.' : 'Nothing open here.'}</p>
			{/if}
		</div>
{#if rejecting}
	{@const r = rejecting}
	<ReasonModal title="Reject request" subtitle="{employeeById(r.employeeId)?.name ?? r.employeeId} · {store.byId(r.trainingId)?.title ?? ''}" action="Reject" onconfirm={(reason) => req.reject(r.id, reason)} onclose={() => (rejecting = null)} />
{/if}
