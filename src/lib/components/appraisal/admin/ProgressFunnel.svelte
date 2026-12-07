<script lang="ts">
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	const p = $derived(store.adminProgress);
	const rows = $derived([
		{ label: 'Topics confirmed', n: p.topicsConfirmed },
		{ label: 'Self-ratings submitted', n: p.selfSubmitted },
		{ label: 'Supervisor ratings submitted', n: p.supervisorSubmitted }
	]);
	const pct = (n: number) => (p.total ? Math.round((n / p.total) * 100) : 0);
</script>

<!-- Bento cells, one per stage of work: count, label and a thin progress rule along the bottom -->
<ul class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default sm:grid-cols-3">
	{#each rows as r (r.label)}
		{@const v = pct(r.n)}
		<li class="group relative bg-surface px-4 py-3 transition-colors hover:bg-inset">
			<div class="flex items-baseline justify-between gap-2">
				<span class="text-2xl font-extrabold leading-none tabular-nums {v === 100 ? 'text-status-present-text' : 'text-text-primary'}">{r.n}<span class="text-sm font-semibold text-text-muted">/{p.total}</span></span>
				<span class="text-[11px] font-medium text-text-muted">{v}%</span>
			</div>
			<p class="mt-2 text-sm font-bold text-text-primary">{r.label}</p>
			<span class="absolute inset-x-0 bottom-0 h-0.5 bg-border-subtle transition-[height] duration-200 group-hover:h-1.5" aria-hidden="true">
				<span class="block h-full transition-[width] duration-500 motion-reduce:transition-none {v === 100 ? 'bg-status-present' : 'bg-primary'}" style="width: {v}%"></span>
			</span>
		</li>
	{/each}
</ul>
