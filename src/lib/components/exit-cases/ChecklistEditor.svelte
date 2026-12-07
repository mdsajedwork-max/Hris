<!-- One employee's checklist for a clearance (clearance-checklist-templates): tick items, record damage, add or remove
	 items for this employee. Read-only once the clearance is released. Used by every department panel and Team Exits. -->
<script lang="ts">
	import { Plus, X } from '@lucide/svelte';
	import { addChecklistItem, removeChecklistItem, setChecklistItem } from '$lib/data/exit-cases/departmentActions';
	import { isReleased } from '$lib/data/self-exit/clearance';
	import { money } from '$lib/data/self-exit/format';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	/** `by` is the acting department, written to the case history when an item is added or removed */
	let { c, clearanceId, by }: { c: ExitRequest; clearanceId: string; by: string } = $props();

	const task = $derived(c.clearances.find((t) => t.id === clearanceId));
	const items = $derived(task?.items ?? []);
	const locked = $derived(!task || isReleased(task) || !!c.closed);
	// A damage value only means something where the clearance has a dues head
	const damage = $derived(!!task?.duesHead && clearanceId !== 'finance');
	const done = $derived(items.filter((i) => i.done).length);
	let label = $state('');

	function add() {
		if (!label.trim()) return;
		addChecklistItem(c.ownerId, clearanceId, label, by);
		label = '';
	}
</script>

{#if task}
	<div class="space-y-2">
		<p class="text-xs font-semibold text-text-secondary">Checklist · {done} of {items.length} done</p>
		{#if items.length}
			<ul class="divide-y divide-border-default overflow-hidden rounded-lg border border-border-default">
				{#each items as it (it.id)}
					<li class="flex flex-wrap items-center gap-3 bg-surface px-4 py-2.5">
						{#if locked}
							<StatusMark status={it.done ? 'confirmed' : 'pending'} />
							<span class="min-w-0 flex-1 text-sm {it.done ? 'text-text-primary' : 'text-text-muted'}">{it.label}</span>
							{#if it.damageValue}<span class="text-xs text-status-absent-text">Damage {money(it.damageValue)}</span>{/if}
						{:else}
							<label class="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
								<input type="checkbox" class="h-4 w-4 accent-[var(--primary)]" checked={it.done} onchange={(e) => setChecklistItem(c.ownerId, clearanceId, it.id, { done: e.currentTarget.checked })} />
								<span class="text-sm text-text-primary">{it.label}</span>
								{#if it.addedBy}<span class="text-[11px] text-text-muted">added</span>{/if}
							</label>
							{#if damage}
								<input
									type="number"
									min="0"
									class="h-8 w-28 rounded-md border border-border-default bg-surface-alt px-2 text-right text-xs outline-none focus:border-primary"
									placeholder="Damage ৳"
									value={it.damageValue ?? ''}
									aria-label="Damage value for {it.label}"
									onchange={(e) => setChecklistItem(c.ownerId, clearanceId, it.id, { damageValue: Math.max(0, Number(e.currentTarget.value) || 0) })}
								/>
							{/if}
							<button type="button" class="flex h-8 w-8 items-center justify-center rounded-md text-text-muted outline-none transition-colors hover:bg-inset hover:text-status-absent focus-visible:ring-3 focus-visible:ring-primary/25" aria-label="Remove {it.label}" onclick={() => removeChecklistItem(c.ownerId, clearanceId, it.id, by)}><X class="h-4 w-4" /></button>
						{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<p class="text-xs text-text-muted">No checklist items for this employee.</p>
		{/if}
		{#if !locked}
			<form class="flex items-center gap-2" onsubmit={(e) => (e.preventDefault(), add())}>
				<input class="h-9 flex-1 rounded-lg border border-border-default bg-surface-alt px-3 text-sm outline-none focus:border-primary focus:bg-surface" placeholder="Add an item for this employee" bind:value={label} aria-label="New checklist item" />
				<button type="submit" class="inline-flex h-9 items-center gap-1 border border-border-default bg-surface px-3 text-xs font-semibold text-text-secondary outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25"><Plus class="h-3.5 w-3.5" />Add</button>
			</form>
		{/if}
	</div>
{/if}
