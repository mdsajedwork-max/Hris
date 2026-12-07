<!-- One report from the catalogue: filters (kept in the address), a sortable table with a sticky header and a totals row,
	 Export CSV and Print. Print shows only this block: the title, the filters in use and the table. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ArrowDown, ArrowUp, Download, Printer } from '@lucide/svelte';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import { STAGES } from '$lib/data/self-exit/stages';
	import { formatDate } from '$lib/data/offboardingDates';
	import { money } from '$lib/data/self-exit/format';
	import { downloadText } from '$lib/data/self-exit/documents';
	import { reportRows, type ReportDef } from '$lib/data/exit-cases/reports';
	import { PERIODS, sortRows, toCsv, totals, type Cell, type Column, type FilterKey, type Filters } from '$lib/data/exit-cases/analyticsCore';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';

	let { def, cases, today }: { def: ReportDef; cases: ExitRequest[]; today: string } = $props();

	const params = $derived(page.url.searchParams);
	const filters = $derived<Filters>(Object.fromEntries(def.filters.map((k) => [k, params.get(k) ?? undefined]).filter(([, v]) => v)));
	const sortKey = $derived(params.get('sort') ?? undefined);
	const dir = $derived<'asc' | 'desc'>(params.get('dir') === 'desc' ? 'desc' : 'asc');

	const all = $derived(def.rows(cases, today));
	const rows = $derived(sortRows(reportRows(def, cases, filters, today), sortKey, dir));
	const sums = $derived(totals(def.columns, rows));
	const hasTotals = $derived(def.columns.some((c) => c.total));

	// Choices come from the data, so a clearance report lists clearance departments
	const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))].sort();
	const OPTIONS = $derived<Record<FilterKey, { value: string; label: string }[]>>({
		period: PERIODS.map((p) => ({ value: p.value, label: p.label })),
		dept: uniq(all.map((r) => r.f.dept)).map((v) => ({ value: v, label: v })),
		route: ['Corporate', 'Factory', 'Sales'].map((v) => ({ value: v, label: v })),
		stage: STAGES.map((s) => ({ value: s.key, label: s.label })),
		type: uniq(all.map((r) => r.f.type)).map((v) => ({ value: v, label: v }))
	});
	const LABEL: Record<FilterKey, string> = { period: 'Period', dept: 'Department', route: 'Route', stage: 'Stage', type: 'Exit type' };
	const ANY: Record<FilterKey, string> = { period: 'All time', dept: 'All departments', route: 'All routes', stage: 'All stages', type: 'All exit types' };

	function setParam(k: string, v?: string) {
		const p = new URLSearchParams(page.url.searchParams);
		if (v && v !== 'all') p.set(k, v);
		else p.delete(k);
		goto(`?${p}`, { replaceState: true, noScroll: true, keepFocus: true });
	}
	function sortBy(c: Column) {
		const p = new URLSearchParams(page.url.searchParams);
		p.set('dir', sortKey === c.key && dir === 'asc' ? 'desc' : 'asc');
		p.set('sort', c.key);
		goto(`?${p}`, { replaceState: true, noScroll: true, keepFocus: true });
	}
	const show = (c: Column, v: Cell) => (v === undefined || v === '' ? '—' : c.kind === 'money' ? money(Number(v)) : c.kind === 'date' ? formatDate(String(v)) : String(v));
	const inUse = $derived(def.filters.filter((k) => filters[k]).map((k) => `${LABEL[k]}: ${OPTIONS[k].find((o) => o.value === filters[k])?.label ?? filters[k]}`));
	const exportCsv = () => downloadText(`${def.id === 'register' ? 'exit-register' : def.id}-${today}.csv`, toCsv(def.columns, rows));
</script>

<section class="report-print min-w-0 space-y-4 p-6" aria-label={def.title}>
	<div>
		<h2 class="text-lg font-bold text-text-primary">{def.title}</h2>
		<p class="mt-0.5 text-xs text-text-muted">{def.sub}</p>
		<p class="mt-1 hidden text-xs text-text-secondary print:block">{inUse.length ? inUse.join(' · ') : 'No filters'} · {rows.length} rows · {formatDate(today)}</p>
	</div>

	<!-- Filter row; Export CSV and Print at its end -->
	<div class="flex flex-wrap items-center gap-2 print:hidden">
		{#each def.filters as k (k)}
			<select class="{FIELD} !rounded-none" value={filters[k] ?? ''} onchange={(e) => setParam(k, e.currentTarget.value)} aria-label={LABEL[k]}>
				<option value="">{ANY[k]}</option>
				{#each OPTIONS[k].filter((o) => o.value !== 'all') as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
			</select>
		{/each}
		<span class="ml-auto text-xs text-text-muted">{rows.length} row{rows.length === 1 ? '' : 's'}</span>
		<button type="button" class="inline-flex h-10 items-center gap-1.5 border border-border-default bg-surface px-3 text-xs font-semibold text-text-secondary hover:bg-inset" onclick={exportCsv}><Download class="h-4 w-4" />Export CSV</button>
		<button type="button" class="inline-flex h-10 items-center gap-1.5 border border-border-default bg-surface px-3 text-xs font-semibold text-text-secondary hover:bg-inset" onclick={() => window.print()}><Printer class="h-4 w-4" />Print</button>
	</div>

	<div class="-mx-6 max-h-[640px] overflow-auto border-y border-border-default print:max-h-none print:overflow-visible">
		<table class="w-full border-collapse text-sm">
			<thead class="sticky top-0 z-10 bg-inset">
				<tr>
					{#each def.columns as c (c.key)}
						<th class="whitespace-nowrap border-b border-border-default px-4 py-2.5 text-xs font-semibold text-text-secondary {c.kind === 'number' || c.kind === 'money' ? 'text-right' : 'text-left'}">
							<button type="button" class="inline-flex items-center gap-1 hover:text-text-primary" onclick={() => sortBy(c)} aria-label="Sort by {c.label}">
								{c.label}
								{#if sortKey === c.key}{#if dir === 'asc'}<ArrowUp class="h-3 w-3" />{:else}<ArrowDown class="h-3 w-3" />{/if}{/if}
							</button>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody class="divide-y divide-border-default">
				{#each rows as r, i (i)}
					<tr class="hover:bg-inset/40">
						{#each def.columns as c (c.key)}
							<td class="px-4 py-2.5 {c.kind === 'number' || c.kind === 'money' ? 'text-right tabular-nums' : ''} {c.key === 'name' ? 'font-semibold text-text-primary' : 'text-text-secondary'}">{show(c, r.cells[c.key])}</td>
						{/each}
					</tr>
				{:else}
					<tr><td colspan={def.columns.length} class="px-4 py-8 text-center text-sm text-text-muted">No rows match these filters</td></tr>
				{/each}
			</tbody>
			{#if hasTotals && rows.length}
				<tfoot class="sticky bottom-0 bg-surface">
					<tr class="border-t-2 border-border-default">
						{#each def.columns as c, ci (c.key)}
							<td class="px-4 py-2.5 text-sm font-bold text-text-primary {c.total ? 'text-right tabular-nums' : ''}">{c.total ? show(c, sums[c.key]) : ci === 0 ? 'Total' : ''}</td>
						{/each}
					</tr>
				</tfoot>
			{/if}
		</table>
	</div>
</section>

<style>
	/* Print only the report: everything else on the page is hidden, the report sits at the top-left */
	@media print {
		:global(body *) {
			visibility: hidden;
		}
		.report-print,
		.report-print :global(*) {
			visibility: visible;
		}
		.report-print {
			position: absolute;
			inset: 0 auto auto 0;
			width: 100%;
		}
	}
</style>
