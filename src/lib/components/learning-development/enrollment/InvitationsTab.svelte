<!-- Enrollment, Invitations tab (ld-enrollment-page): the former invitations page without its hero and side panel -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon } from '@hugeicons/core-free-icons';
	import { BellRing } from '@lucide/svelte';
	import { Input, Select } from '$lib/components/ui';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import BatchView from '$lib/components/learning-development/invitations/BatchView.svelte';
	import Pager from '$lib/components/learning-development/invitations/Pager.svelte';
	import '$lib/components/learning-development/overview/viz.css';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { BATCH_QUERY, batchRows, listBatches, outboxAttention, outboxFigures, type BatchQuery, type BatchSort } from '$lib/data/learning-development/invitations';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';

	const BASE = '/learning-development/enrollment';
	const SIZE = 25;
	const TABS = [
		{ id: 'behind', label: 'Behind' },
		{ id: 'all', label: 'All' },
		{ id: 'done', label: 'Done' }
	] as const;
	const KINDS = [
		{ value: 'any', label: 'Any kind' },
		{ value: 'mandatory', label: 'Mandatory' },
		{ value: 'optional', label: 'Optional' }
	];
	const SINCE = [
		{ value: 0, label: 'All time' },
		{ value: 30, label: '30 days' },
		{ value: 90, label: '90 days' },
		{ value: 365, label: '12 months' }
	];

	// New launches since the last visit need progress records for their people
	onMount(() => progressStore.ensure());

	const today = todayIso();
	// Plain state: ?batch= keeps this component mounted, so the list keeps its place on the way back
	let query = $state<BatchQuery>({ ...BATCH_QUERY });
	let pageNo = $state(1);

	const rows = $derived(batchRows(store.invitations, store.trainings, progressStore.records, today));
	const figs = $derived(outboxFigures(rows));
	const alerts = $derived(outboxAttention(rows, today));
	const list = $derived(listBatches(rows, query, EMPLOYEES));
	const shown = $derived(list.rows.slice((pageNo - 1) * SIZE, pageNo * SIZE));
	// Any change to tab, filters, search or sort starts again at page 1
	$effect(() => {
		JSON.stringify(query);
		pageNo = 1;
	});

	function sortBy(key: BatchSort) {
		query.desc = query.sort === key ? !query.desc : true;
		query.sort = key;
	}
	const ariaSort = (key: BatchSort) => (query.sort === key ? (query.desc ? 'descending' : 'ascending') : 'none');
	const arrow = (key: BatchSort) => (query.sort === key ? (query.desc ? ' ↓' : ' ↑') : '');
	const SORTS: { key: BatchSort; label: string; right: boolean }[] = [
		{ key: 'sent', label: 'Sent', right: false },
		{ key: 'invited', label: 'Invited', right: true }
	];

	const batchId = $derived(page.url.searchParams.get('batch'));
	const selected = $derived(batchId ? rows.find((r) => r.b.id === batchId) : undefined);
</script>

{#snippet sortHead(key: BatchSort, label: string, right: boolean)}
	<th class="px-3 py-2.5 font-semibold {right ? 'text-right' : ''}" aria-sort={ariaSort(key)}>
		<button type="button" class="font-semibold outline-none hover:text-text-primary focus-visible:text-primary {query.sort === key ? 'text-text-primary' : ''}" onclick={() => sortBy(key)}>{label}{arrow(key)}</button>
	</th>
{/snippet}

<div class="viz">
			{#if batchId}
				{#if selected}
					{#key selected.b.id}<BatchView r={selected} records={progressStore.records} back={BASE} />{/key}
				{:else}
					<p class="text-sm font-semibold text-text-primary">Invitation not found.</p>
					<a href={BASE} class="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Back to all invitations</a>
				{/if}
			{:else}
				<div class="flex flex-wrap items-center gap-2 lg:flex-nowrap">
					<div class="flex shrink-0 items-center gap-1 whitespace-nowrap" role="tablist" aria-label="Status">
						{#each TABS as c (c.id)}
							<button
								type="button"
								role="tab"
								aria-selected={query.tab === c.id}
								onclick={() => (query.tab = c.id)}
								class="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {query.tab === c.id ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}"
							>
								{c.label} <span class="text-text-muted">{list.counts[c.id]}</span>
							</button>
						{/each}
					</div>
					<!-- One row from lg up: selects keep their width, search takes what is left -->
					<div class="flex w-full flex-wrap gap-2 sm:flex-nowrap lg:ml-auto lg:min-w-0 lg:flex-1 lg:justify-end">
						<div class="w-32 shrink-0"><Select aria-label="Kind" options={KINDS} bind:value={() => query.kind, (v) => (query.kind = v as BatchQuery['kind'])} /></div>
						<div class="w-32 shrink-0"><Select aria-label="Sent within" options={SINCE} bind:value={() => query.since, (v) => (query.since = Number(v))} /></div>
						<div class="w-full min-w-0 sm:flex-1 lg:max-w-64"><Input placeholder="Search training or person" aria-label="Search invitations" bind:value={query.q} /></div>
					</div>
				</div>

				{#if list.rows.length}
					<!-- Edge to edge like Requests: out past the section's side padding, square, a gap above -->
					<div class="-mx-6 mt-4 overflow-x-auto border-y border-border-default">
						<table class="w-full min-w-[820px] text-sm">
							<thead class="bg-surface-alt text-left text-xs text-text-muted">
								<tr>
									<th class="px-4 py-2.5 font-semibold">Training</th>
									{#each SORTS as h (h.key)}{@render sortHead(h.key, h.label, h.right)}{/each}
									<th class="w-40 px-3 py-2.5 font-semibold">Started</th>
									{@render sortHead('notStarted', 'Not started', true)}
									<th class="px-3 py-2.5 text-right font-semibold">Reminders</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-border-default">
								{#each shown as r (r.b.id)}
									{@const total = r.b.recipients.length}
									{@const pct = total ? (r.started / total) * 100 : 0}
									<tr class="hover:bg-inset">
										<td class="px-4 py-2.5">
											<a href="{BASE}?batch={r.b.id}" class="font-semibold text-text-primary hover:text-primary hover:underline">{r.t.title}</a>
											<p class="text-[11px] text-text-muted">
												{KIND_LABEL[r.t.kind]}{r.sendCount > 1 ? ` · Send ${r.sendIndex} of ${r.sendCount}` : ''} ·
												<span class={r.b.mandatory ? 'font-semibold text-status-late-text' : ''}>{r.b.mandatory ? 'Mandatory' : 'Optional'}</span>
											</p>
										</td>
										<td class="px-3 py-2.5 text-xs whitespace-nowrap text-text-secondary">{formatDate(r.b.sentAt.slice(0, 10))}</td>
										<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{total}</td>
										<td class="px-3 py-2.5">
											<!-- Started vs not started, filling in as a dot matrix -->
											<span class="flex h-2 gap-0.5 overflow-hidden rounded-full" style="background: var(--viz-grid)" title="{r.started} started · {r.notStarted.length} not started">
												{#if r.started}<span class="dotfill h-full" style="width: {pct}%; --dot-color: var(--viz-good)"></span>{/if}
												{#if r.notStarted.length}<span class="dotfill h-full" style="width: {100 - pct}%; --dot-color: var(--viz-idle); --dot-delay: 90ms"></span>{/if}
											</span>
											<p class="mt-1 text-[11px] tabular-nums text-text-muted">{r.started} started</p>
										</td>
										<td class="px-3 py-2.5 text-right tabular-nums {r.notStarted.length ? 'font-semibold text-status-late-text' : 'text-text-muted'}">{r.notStarted.length}</td>
										<td class="px-3 py-2.5 text-right tabular-nums text-text-muted">
											{#if r.reminders}<span class="inline-flex items-center gap-1"><BellRing class="h-3 w-3" />{r.reminders}</span>{:else}0{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
					<Pager total={list.rows.length} size={SIZE} bind:page={pageNo} />
				{:else if rows.length}
					<p class="mt-6 text-sm text-text-muted">
						Nothing matches.
						<button type="button" class="ml-1 font-semibold text-primary hover:underline" onclick={() => (query = { ...BATCH_QUERY })}>Clear filters</button>
					</p>
				{:else}
					<p class="mt-6 text-sm text-text-muted">No invitations yet. They appear here when a training is published with people.</p>
				{/if}
			{/if}
		</div>

