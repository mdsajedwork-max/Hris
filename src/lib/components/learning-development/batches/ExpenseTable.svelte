<!-- A batch's expense lines (ld-tna-period-budget). Plan: head, fixed or per person, planned amount and note, with the planned
	 total and cost per head. Actual (after delivery): each line's planned cost beside what was really spent and its bill or
	 reference, and unplanned lines with only an actual. -->
<script lang="ts">
	import { X } from '@lucide/svelte';
	import { FIELD, NUMBER_FIELD } from '$lib/components/exit-settings/fieldClass';
	import { lineCost } from '$lib/data/learning-development/tna/budget';
	import { EXPENSE_HEADS, type ExpenseLine } from '$lib/data/learning-development/tna/types';

	let { lines = $bindable(), people, mode }: { lines: ExpenseLine[]; people: number; mode: 'plan' | 'actual' } = $props();

	const newId = () => `exp-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
	const planned = $derived(lines.reduce((n, l) => n + lineCost(l, people), 0));
	const actual = $derived(lines.reduce((n, l) => n + (l.actual ?? 0), 0));
	const money = (n: number) => n.toLocaleString();
	const num = (v: string) => (v === '' ? 0 : Math.floor(Number(v)));

	function add() {
		lines = [...lines, mode === 'plan' ? { id: newId(), head: 'Trainer fee', basis: 'fixed', planned: 0, note: '' } : { id: newId(), head: 'Other', basis: 'fixed', planned: 0, note: 'Not planned', actual: 0, actualNote: '' }];
	}
	const remove = (id: string) => (lines = lines.filter((l) => l.id !== id));
	const th = 'px-3 py-2 text-left text-[11px] font-semibold text-text-muted';
	const td = 'px-3 py-1.5';
</script>

<div class="overflow-x-auto rounded-lg border border-border-default">
	<table class="w-full min-w-[560px] text-sm">
		<thead class="border-b border-border-default bg-surface-alt">
			<tr>
				<th class={th}>Expense</th>
				{#if mode === 'plan'}<th class={th}>Basis</th><th class={th}>Planned</th><th class={th}>Note</th><th class="w-8"></th>
				{:else}<th class="{th} text-right">Planned</th><th class={th}>Actual</th><th class={th}>Bill or reference</th>{/if}
			</tr>
		</thead>
		<tbody class="divide-y divide-border-default">
			{#each lines as l, i (l.id)}
				<tr>
					<td class={td}>
						{#if mode === 'plan' || !l.planned}
							<select class="{FIELD} w-full min-w-40" aria-label="Expense" bind:value={lines[i].head}>{#each EXPENSE_HEADS as h (h)}<option value={h}>{h}</option>{/each}</select>
						{:else}<span class="font-semibold text-text-primary">{l.head}</span>{#if l.note}<span class="block text-xs text-text-muted">{l.note}</span>{/if}{/if}
					</td>
					{#if mode === 'plan'}
						<td class={td}><select class="{FIELD} w-32" aria-label="Basis" bind:value={lines[i].basis}><option value="fixed">Fixed</option><option value="person">Per person</option></select></td>
						<td class={td}>
							<input type="number" min="0" step="1" class={NUMBER_FIELD} aria-label="Planned" value={l.planned} oninput={(e) => (lines[i].planned = num(e.currentTarget.value))} />
							{#if l.basis === 'person'}<span class="block text-[11px] text-text-muted">× {people} = {money(lineCost(l, people))}</span>{/if}
						</td>
						<td class={td}><input class="{FIELD} w-full min-w-32" aria-label="Note" placeholder="e.g. supplier" bind:value={lines[i].note} /></td>
						<td class={td}>{#if lines.length > 1}<button type="button" class="rounded-lg p-1.5 text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Remove {l.head}" onclick={() => remove(l.id)}><X class="h-4 w-4" /></button>{/if}</td>
					{:else}
						<td class="{td} text-right tabular-nums text-text-secondary">{l.planned ? money(lineCost(l, people)) : 'Not planned'}</td>
						<td class={td}><input type="number" min="0" step="1" class={NUMBER_FIELD} aria-label="Actual" placeholder="—" value={l.actual ?? ''} oninput={(e) => (lines[i].actual = e.currentTarget.value === '' ? undefined : num(e.currentTarget.value))} /></td>
						<td class={td}><input class="{FIELD} w-full min-w-32" aria-label="Bill or reference" placeholder="e.g. SB-114" bind:value={lines[i].actualNote} /></td>
					{/if}
				</tr>
			{/each}
		</tbody>
		<tfoot class="border-t border-border-default bg-surface-alt/60 text-xs">
			<tr>
				<td class={td} colspan={mode === 'plan' ? 2 : 1}><button type="button" class="font-semibold text-primary hover:underline" onclick={add}>{mode === 'plan' ? '+ Add expense' : '+ Unplanned expense'}</button></td>
				{#if mode === 'plan'}
					<td class="{td} font-semibold tabular-nums text-text-primary" colspan="3">Planned {money(planned)} · {people ? money(Math.round(planned / people)) : 0} per head</td>
				{:else}
					<td class="{td} text-right font-semibold tabular-nums text-text-primary">{money(planned)}</td>
					<td class="{td} font-semibold tabular-nums text-text-primary" colspan="2">Actual {money(actual)}{actual !== planned ? ` · ${actual > planned ? '+' : ''}${money(actual - planned)} against planned` : ''}</td>
				{/if}
			</tr>
		</tfoot>
	</table>
</div>
