<!-- Reports (offboarding-admin-overview-reports): the catalogue on the left with row counts, the selected report on the
	 right. The report and its filters are in the address (?report=&dept=...), so chart links open it filtered. -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import ReportTable from '$lib/components/reports/ReportTable.svelte';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { REPORTS, reportById, reportRows } from '$lib/data/exit-cases/reports';

	onMount(() => registry.load());

	const cases = $derived(registry.cases);
	const today = $derived(registry.today);
	const def = $derived(reportById(page.url.searchParams.get('report')));
	const counts = $derived(Object.fromEntries(REPORTS.map((r) => [r.id, reportRows(r, cases, {}, today).length])));
</script>

<svelte:head>
	<title>{def.title} · Reports — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero title="Reports" eyebrow="Off boarding" sub="Standard offboarding reports. Filter one, sort it, then export it as CSV or print it." stats={[{ label: 'Reports', value: REPORTS.length }, { label: 'Cases', value: cases.length }]} />

	<!-- pt-6: the panel tucks 24px under the hero, like every desk -->
	<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface pt-6">
		<!-- Two panes, as on Exit Settings › Clearance checklists -->
		<div class="grid border-t border-border-default lg:grid-cols-[280px_minmax(0,1fr)]">
			<nav class="border-border-default max-lg:border-b lg:border-r print:hidden" aria-label="Reports">
				{#each REPORTS as r (r.id)}
					{@const on = r.id === def.id}
					<a
						href="?report={r.id}"
						aria-current={on ? 'page' : undefined}
						class="flex items-center gap-3 border-l-[3px] px-5 py-3 outline-none transition-colors focus-visible:bg-inset {on ? 'border-primary bg-primary-soft' : 'border-transparent hover:bg-inset'}"
					>
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm font-semibold {on ? 'text-primary' : 'text-text-primary'}">{r.title}</span>
							<span class="block truncate text-[11px] text-text-muted">{r.sub}</span>
						</span>
						<span class="shrink-0 text-[11px] font-semibold text-text-muted">{counts[r.id]}</span>
					</a>
				{/each}
			</nav>
			{#key def.id}<ReportTable {def} {cases} {today} />{/key}
		</div>
	</div>
</div>
