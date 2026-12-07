<!-- The cycle's training budget (ld-tna-calendar-budget, ld-tna-period-budget), covering trainings and e-learning courses: the
	 total and allocations by category, month, training or course, and batch, each with budget, planned, actual and remaining and a breakdown by expense head; courses above the average;
	 the standing flag while planned spend is over the total. The total and allocations are edited in place. -->
<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { FIELD, NUMBER_FIELD } from '$lib/components/exit-settings/fieldClass';
	import OverTotal from './OverTotal.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import type { CourseRow } from '$lib/data/learning-development/tna/batches';
	import { budgetLines, courseDemand, monthLabel, overAverage, periodText, spend, calendar, type BudgetLine, type Group } from '$lib/data/learning-development/tna/budget';
	import { formatDate } from '$lib/data/offboardingDates';
	import { EXPENSE_HEADS, TNA_CATEGORIES, type Allocation, type Budget, type Cycle, type ExpenseHead } from '$lib/data/learning-development/tna/types';

	let { cycle, rows }: { cycle: Cycle; rows: CourseRow[] } = $props();
	const batches = $derived(cycleStore.batches.filter((b) => b.cycleId === cycle.id));
	const s = $derived(spend(cycle, cycleStore.batches, cycleStore.mdps));
	// Trainings by their course key; e-learning courses by `el:<id>` or `el-new:<title>` (ld-tna-period-budget)
	const elearning = $derived(courseDemand(cycle, cycleStore.mdps));
	const courseName = (k: string) =>
		k.startsWith('el:') ? `${trainingStore.byId(k.slice(3))?.title ?? 'Removed course'} (e-learning)` : k.startsWith('el-new:') ? `${elearning.find((d) => d.key === k)?.title ?? k.slice(7)} (e-learning)` : (rows.find((r) => r.key === k)?.title ?? k.replace(/^new:/, ''));
	const batchName = (id: string) => {
		const b = batches.find((x) => x.id === id);
		return b ? `${courseName(b.courseKey)} · ${formatDate(b.startDate)}` : 'Removed batch';
	};
	const lines = $derived(cycle.budget ? budgetLines(cycle.budget, s, { course: courseName, batch: batchName }) : []);
	const above = $derived(overAverage(cycle, cycleStore.mdps, cycleStore.batches));
	const money = (n: number) => n.toLocaleString();

	// --- Editing: one form for the total or one allocation ---
	type Target = { group: Group; key: string };
	let form = $state<(Target & { amount: string; heads: Record<ExpenseHead, string>; split: boolean }) | null>(null);
	let err = $state('');
	let open = $state<string | null>(null);
	let confirmRemove = $state<string | null>(null);

	const MAP: Record<Exclude<Group, 'Total'>, 'byCategory' | 'byMonth' | 'byCourse' | 'byBatch'> = { Category: 'byCategory', Month: 'byMonth', Course: 'byCourse', Batch: 'byBatch' };
	const allocOf = (t: Target): Allocation | undefined => (!cycle.budget ? undefined : t.group === 'Total' ? { amount: cycle.budget.total, heads: cycle.budget.heads } : (cycle.budget[MAP[t.group]] as Record<string, Allocation> | undefined)?.[t.key]);
	const keysOf = (g: Group): [string, string][] =>
		g === 'Category' ? TNA_CATEGORIES.map((k) => [k, k]) : g === 'Month' ? calendar(cycle, rows).months.map((m) => [m, monthLabel(m)]) : g === 'Course' ? [...rows.map((r): [string, string] => [r.key, r.title]), ...elearning.map((d): [string, string] => [d.key, courseName(d.key)])] : g === 'Batch' ? batches.map((b) => [b.id, batchName(b.id)]) : [['total', 'Total']];

	function edit(t: Target) {
		const a = allocOf(t);
		form = { ...t, amount: a ? String(a.amount) : '', heads: Object.fromEntries(EXPENSE_HEADS.map((h) => [h, a?.heads?.[h] !== undefined ? String(a.heads[h]) : ''])) as Record<ExpenseHead, string>, split: !!a?.heads && Object.keys(a.heads).length > 0 };
		err = '';
	}
	function save() {
		if (!form) return;
		const heads = form.split ? Object.fromEntries(EXPENSE_HEADS.filter((h) => form!.heads[h] !== '').map((h) => [h, Number(form!.heads[h])])) : {};
		const a: Allocation = { amount: Number(form.amount), ...(Object.keys(heads).length ? { heads } : {}) };
		const b: Budget = cycle.budget ? structuredClone($state.snapshot(cycle.budget)) : { total: 0, byCategory: {} };
		if (form.group === 'Total') Object.assign(b, { total: a.amount, heads: a.heads });
		else ((b[MAP[form.group]] ??= {}) as Record<string, Allocation>)[form.key] = a;
		err = cycleStore.setBudget(cycle.id, b) ?? '';
		if (!err) form = null;
	}
	function remove(t: Target) {
		const b = structuredClone($state.snapshot(cycle.budget!));
		delete (b[MAP[t.group as Exclude<Group, 'Total'>]] as Record<string, Allocation> | undefined)?.[t.key];
		cycleStore.setBudget(cycle.id, b);
		confirmRemove = null;
	}
	const label = 'block text-[11px] font-semibold text-text-muted';
	const GROUPS: Exclude<Group, 'Total'>[] = ['Category', 'Month', 'Course', 'Batch'];
	const GROUP_LABEL: Record<Exclude<Group, 'Total'>, string> = { Category: 'Category', Month: 'Month', Course: 'Training or course', Batch: 'Batch' };
</script>

{#snippet row(l: BudgetLine)}
	{@const id = `${l.group}:${l.key}`}
	<li class="px-4 py-2.5 text-sm">
		<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
			<button type="button" class="flex w-48 min-w-0 items-center gap-1.5 text-left font-semibold text-text-primary" aria-expanded={open === id} onclick={() => (open = open === id ? null : id)}>
				<ChevronDown class="h-3.5 w-3.5 shrink-0 text-text-muted transition-transform {open === id ? '' : '-rotate-90'}" /><span class="truncate">{l.label}</span>
			</button>
			<span class="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-inset"><span class="block h-full rounded-full {l.over ? 'bg-status-absent' : 'bg-primary'}" style="width: {l.budget ? Math.min(100, (l.planned / l.budget) * 100) : l.planned ? 100 : 0}%"></span></span>
			<span class="text-xs tabular-nums text-text-secondary">Budget {money(l.budget)} · planned {money(l.planned)} · actual {money(l.actual)} · remaining {money(l.remaining)}</span>
			{#if l.over}<span class="rounded-md bg-status-absent-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-absent-text">Over by {money(l.over)}</span>{/if}
			<span class="flex gap-2">
				<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => edit({ group: l.group, key: l.key })}>Edit</button>
				{#if l.group !== 'Total'}
					{#if confirmRemove === id}
						<button type="button" class="text-xs font-semibold text-status-absent hover:underline" onclick={() => remove({ group: l.group, key: l.key })}>Yes, remove</button>
						<button type="button" class="text-xs font-semibold text-text-muted" onclick={() => (confirmRemove = null)}>Keep</button>
					{:else}<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => (confirmRemove = id)}>Remove</button>{/if}
				{/if}
			</span>
		</div>
		{#if open === id}
			<table class="mt-2 w-full max-w-xl text-xs">
				<thead class="text-text-muted"><tr><th class="py-1 text-left font-semibold">Expense</th><th class="py-1 text-right font-semibold">Budget</th><th class="py-1 text-right font-semibold">Planned</th><th class="py-1 text-right font-semibold">Actual</th></tr></thead>
				<tbody class="divide-y divide-border-default tabular-nums">
					{#each EXPENSE_HEADS.filter((h) => l.heads[h] || l.split?.[h] !== undefined) as h (h)}
						<tr><td class="py-1 text-text-primary">{h}</td><td class="py-1 text-right">{l.split?.[h] !== undefined ? money(l.split[h]!) : '—'}</td><td class="py-1 text-right">{money(l.heads[h]?.planned ?? 0)}</td><td class="py-1 text-right">{money(l.heads[h]?.actual ?? 0)}</td></tr>
					{:else}
						<tr><td class="py-1 text-text-muted" colspan="4">Nothing planned yet.</td></tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</li>
{/snippet}

<section class="-mx-6 border-y border-border-default" aria-label="Training budget" data-guide="calendar-budget">
	<div class="flex flex-wrap items-center gap-3 border-b border-border-default px-4 py-2.5">
		<p class="flex-1 text-sm font-bold text-text-primary">Training budget <span class="font-normal text-text-muted">· {periodText(cycle)}</span></p>
		{#if cycle.budget && !form}<Button size="sm" variant="outline" onclick={() => edit({ group: 'Category', key: TNA_CATEGORIES[0] })}>+ Allocate</Button>{/if}
		{#if !cycle.budget && !form}<Button size="sm" variant="outline" onclick={() => edit({ group: 'Total', key: 'total' })}>Set budget</Button>{/if}
	</div>
	<OverTotal {cycle} />
	{#if form}
		<div class="space-y-3 border-b border-border-default p-4">
			<div class="flex flex-wrap items-end gap-3">
				{#if form.group !== 'Total'}
					<label class="space-y-1"><span class={label}>For</span>
						<select class="{FIELD} w-32" value={form.group} onchange={(e) => { const g = e.currentTarget.value as Group; form!.group = g; form!.key = keysOf(g)[0]?.[0] ?? ''; }}>{#each GROUPS as g (g)}<option value={g}>{GROUP_LABEL[g]}</option>{/each}</select>
					</label>
					<label class="space-y-1"><span class={label}>{GROUP_LABEL[form.group]}</span>
						<select class="{FIELD} w-64" bind:value={form.key}>{#each keysOf(form.group) as [k, t] (k)}<option value={k}>{t}</option>{/each}</select>
					</label>
				{/if}
				<label class="space-y-1"><span class={label}>{form.group === 'Total' ? 'Total' : 'Amount'}</span><input type="number" min="0" step="1" class={NUMBER_FIELD} bind:value={form.amount} /></label>
				<label class="flex items-center gap-2 pb-2 text-xs text-text-secondary"><input type="checkbox" bind:checked={form.split} />Split by expense</label>
			</div>
			{#if form.split}
				<div class="flex flex-wrap items-end gap-3">
					{#each EXPENSE_HEADS as h (h)}<label class="space-y-1"><span class={label}>{h}</span><input type="number" min="0" step="1" class={NUMBER_FIELD} placeholder="—" bind:value={form.heads[h]} /></label>{/each}
				</div>
			{/if}
			{#if err}<p class="text-xs font-medium text-status-absent" role="alert">{err}</p>{/if}
			<div class="flex justify-end gap-2">
				<Button size="sm" variant="outline" onclick={() => (form = null)}>Cancel</Button>
				<Button size="sm" disabled={form.amount === '' || !form.key} onclick={save}>Save</Button>
			</div>
		</div>
	{/if}
	{#if lines.length}
		<ul class="divide-y divide-border-default">{@render row(lines[0])}</ul>
		{#each GROUPS as g (g)}
			{@const ls = lines.filter((l) => l.group === g)}
			{#if ls.length}
				<p class="border-t border-border-default bg-surface-alt px-4 py-1.5 text-[11px] font-semibold text-text-muted">By {GROUP_LABEL[g].toLowerCase()}</p>
				<ul class="divide-y divide-border-default">{#each ls as l (l.key)}{@render row(l)}{/each}</ul>
			{/if}
		{/each}
		{#if above.length}
			<p class="border-t border-border-default bg-surface-alt px-4 py-1.5 text-[11px] font-semibold text-text-muted">Above the average per training or course ({money(above[0].average)})</p>
			<ul class="divide-y divide-border-default">
				{#each above as a (a.key)}<li class="flex flex-wrap items-center gap-3 px-4 py-2 text-sm"><span class="flex-1 font-semibold text-text-primary">{courseName(a.key)}</span><span class="text-xs tabular-nums text-text-secondary">planned {money(a.planned)}</span><span class="rounded-md bg-status-late-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-late-text">{money(a.by)} above the average</span></li>{/each}
			</ul>
		{/if}
	{:else if !form}
		<p class="px-4 py-3 text-sm text-text-muted">No budget set. Planned so far: {money(s.total.planned)} (actual {money(s.total.actual)}).</p>
	{/if}
</section>
