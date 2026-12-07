<!-- One course's batches on the Plan tab (ld-tna-batches): each batch with dates, delivery, audience, seats, planned and actual
	 cost (ld-tna-period-budget) and its training; below the minimum, Merge / Run online / Defer; placed people (Remove) and the
	 waitlist (Move in). Record actuals opens the batch's expenses inline for what was really spent. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button } from '$lib/components/ui';
	import BatchEditor from './BatchEditor.svelte';
	import ExpenseTable from './ExpenseTable.svelte';
	import { actualOf, costPerHead, headcount, plannedOf } from '$lib/data/learning-development/tna/budget';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { STATUS_LABEL } from '$lib/data/learning-development/training/types';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { belowMinimum, minOf, type CourseRow } from '$lib/data/learning-development/tna/batches';
	import type { Batch, Cycle, ExpenseLine } from '$lib/data/learning-development/tna/types';
	import { formatDate } from '$lib/data/offboardingDates';

	let { cycle, row, startMonth }: { cycle: Cycle; row: CourseRow; startMonth?: string } = $props();
	let adding = $state(untrack(() => !!startMonth));
	let editing = $state('');
	let open = $state('');
	let confirmDefer = $state(false);
	let note = $state('');
	/** The batch whose actuals are being recorded, and its lines while editing */
	let recording = $state<{ id: string; lines: ExpenseLine[] } | null>(null);
	function saveActuals() {
		if (!recording) return;
		const r = cycleStore.recordActuals(recording.id, recording.lines);
		note = r ?? 'Actual expenses saved';
		if (!r) recording = null;
	}
	const money = (n: number) => n.toLocaleString();
	const min = $derived(minOf(cycle));
	const isNew = $derived(row.key.startsWith('new:'));

	const who = (ref: string) => {
		const m = cycleStore.mdps.find((x) => x.id === ref.split('/')[0]);
		return m ? (employeeById(m.employeeId)?.name ?? m.employeeId) : ref;
	};
	const lineOf = (ref: string) => {
		const [mi, li] = ref.split('/');
		return cycleStore.mdps.find((x) => x.id === mi)?.lines.find((l) => l.id === li);
	};
	const sourceOf = (ref: string) => lineOf(ref)?.source ?? '';
	// A no-show goes back to the pool once (ld-tna-delivery)
	function rebatch(ref: string) {
		const [mi, li] = ref.split('/');
		note = cycleStore.rebatch(mi, li) ?? `${who(ref)} is back in the pool to place`;
	}
	function audienceText(b: Batch) {
		const names = (ids: string[], list: { id: string; name: string }[]) => ids.map((id) => list.find((x) => x.id === id)?.name ?? id).join(', ');
		const parts = [b.audience.levels.length && names(b.audience.levels, groupStore.levels), b.audience.clusters.length && names(b.audience.clusters, groupStore.clusters), b.audience.locations.join(', '), b.audience.businesses.join(', ')].filter(Boolean);
		return parts.length ? parts.join(' · ') : 'Everyone approved';
	}
	function online(b: Batch) {
		const r = cycleStore.updateBatch(b.id, { audience: b.audience, startDate: b.startDate, endDate: b.endDate, delivery: 'online', capacity: b.capacity, expenses: $state.snapshot(b.expenses) });
		note = r ?? 'Switched to online';
	}
	function defer() {
		const n = cycleStore.deferRemaining(cycle.id, row.key);
		note = `${n} deferred to a later cycle`;
		confirmDefer = false;
	}
	const tr = (b: Batch) => (b.trainingId ? trainingStore.byId(b.trainingId) : undefined);
</script>

<div class="space-y-3 border-t border-border-default bg-surface-alt/40 p-4">
	{#if note}<p class="text-xs font-medium text-primary" role="status">{note}</p>{/if}
	{#each row.batches as b (b.id)}
		{@const t = tr(b)}
		{@const short = !b.trainingId && belowMinimum(b, min)}
		<div class="rounded-xl border border-border-default bg-surface" data-guide="plan-batch">
			{#if editing === b.id}
				<BatchEditor {cycle} courseKey={row.key} title={row.title} batch={b} onclose={() => (editing = '')} />
			{:else}
				<div class="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
					<button type="button" class="min-w-0 flex-1 basis-60 text-left" aria-expanded={open === b.id} onclick={() => (open = open === b.id ? '' : b.id)}>
						<span class="block text-sm font-semibold text-text-primary">{formatDate(b.startDate)} – {formatDate(b.endDate)} · {b.delivery === 'online' ? 'Online' : 'In person'}</span>
						<span class="block truncate text-xs text-text-muted">{audienceText(b)}{b.trainer ? ` · ${trainingStore.trainerInfo(b.trainer)?.name ?? ''}` : ''}{b.venue ? ` · ${b.venue}` : ''} · planned {money(plannedOf(b).total)} ({money(costPerHead(b))} per head) · {actualOf(b).total === null ? 'actual not recorded' : `actual ${money(actualOf(b).total!)}`}{b.waitlist.length ? ` · ${b.waitlist.length} waiting` : ''}</span>
					</button>
					<span class="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">{b.placed.length}/{b.capacity}</span>
					{#if short}<span class="rounded-md bg-status-late-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-late-text">Below minimum ({b.placed.length} of {min})</span>{/if}
					{#if t}
						<a href="/learning-development/create-plan-training/create?edit={t.id}" class="text-xs font-semibold text-primary hover:underline">{t.code} · {STATUS_LABEL[t.status]}</a>
						{#if recording?.id !== b.id}<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => (recording = { id: b.id, lines: structuredClone($state.snapshot(b.expenses)) })}>Record actuals</button>{/if}
					{:else if isNew}
						<a href="/learning-development/tna?view=lister" class="text-xs font-semibold text-status-late-text hover:underline" title="This is a new course: add it to the catalogue first">Add the course to the catalogue first</a>
					{:else}
						<a href="/learning-development/create-plan-training/create?need=batch:{b.id}" class="text-xs font-semibold text-primary hover:underline">Create training</a>
						<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => (editing = b.id)}>{short ? 'Merge' : 'Change'}</button>
						{#if short}<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => online(b)}>Run online</button>{/if}
						<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => (note = cycleStore.deleteBatch(b.id) ?? 'Batch removed')}>Delete</button>
					{/if}
				</div>
				{#if recording?.id === b.id}
					<div class="space-y-2 border-t border-border-default p-3">
						<p class="text-[11px] font-semibold text-text-muted">What was really spent</p>
						<ExpenseTable bind:lines={recording.lines} people={headcount(b)} mode="actual" />
						<div class="flex justify-end gap-2">
							<Button size="sm" variant="outline" onclick={() => (recording = null)}>Cancel</Button>
							<Button size="sm" onclick={saveActuals}>Save actuals</Button>
						</div>
					</div>
				{/if}
				{#if open === b.id}
					<div class="grid gap-3 border-t border-border-default p-3 md:grid-cols-2">
						<section>
							<p class="mb-1 text-[11px] font-semibold text-text-muted">In the batch</p>
							<ul class="divide-y divide-border-default rounded-lg border border-border-default">
								{#each b.placed as r (r)}
									<li class="flex items-center gap-2 px-3 py-1.5 text-xs"><span class="flex-1 truncate">{who(r)} <span class="text-text-muted">· {sourceOf(r)}</span></span>{#if !b.trainingId}<button type="button" class="font-semibold text-text-muted hover:text-status-absent" onclick={() => cycleStore.removeFromBatch(b.id, r)}>Remove</button>{:else}{@const l = lineOf(r)}{#if l?.status === 'Completed'}<span class="font-semibold text-status-present-text">Completed</span>{:else if l?.status === 'No-show'}<span class="font-semibold text-status-absent-text">No-show</span>{#if !l.rebatched}<button type="button" class="font-semibold text-primary hover:underline" onclick={() => rebatch(r)}>Re-batch</button>{/if}{/if}{/if}</li>
								{:else}
									<li class="px-3 py-1.5 text-xs text-text-muted">Nobody yet.</li>
								{/each}
							</ul>
						</section>
						<section>
							<p class="mb-1 text-[11px] font-semibold text-text-muted">Waitlist</p>
							<ul class="divide-y divide-border-default rounded-lg border border-border-default">
								{#each b.waitlist as r, i (r)}
									<li class="flex items-center gap-2 px-3 py-1.5 text-xs"><span class="w-5 text-text-muted">{i + 1}</span><span class="flex-1 truncate">{who(r)} <span class="text-text-muted">· {sourceOf(r)}</span></span>{#if !b.trainingId && b.placed.length < b.capacity}<button type="button" class="font-semibold text-primary hover:underline" onclick={() => cycleStore.moveFromWaitlist(b.id, r)}>Move in</button>{/if}</li>
								{:else}
									<li class="px-3 py-1.5 text-xs text-text-muted">Nobody waiting.</li>
								{/each}
							</ul>
						</section>
					</div>
				{/if}
			{/if}
		</div>
	{/each}

	{#if adding}
		<BatchEditor {cycle} courseKey={row.key} title={row.title} start={startMonth && `${startMonth}-01`} onclose={() => (adding = false)} />
	{:else}
		<div class="flex flex-wrap items-center gap-3">
			{#if row.toPlace}<Button size="sm" onclick={() => (adding = true)}>+ Batch</Button>{/if}
			{#if row.toPlace}
				<span class="ml-auto flex items-center gap-2">
					{#if confirmDefer}
						<span class="text-xs text-text-secondary">Defer the {row.toPlace} still to place to a later cycle?</span>
						<Button size="sm" variant="danger" onclick={defer}>Yes, defer</Button>
						<Button size="sm" variant="outline" onclick={() => (confirmDefer = false)}>Cancel</Button>
					{:else}
						<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-late-text" onclick={() => (confirmDefer = true)}>Defer the rest</button>
					{/if}
				</span>
			{/if}
		</div>
	{/if}
</div>
