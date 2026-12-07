<script lang="ts">
	import { Table } from '$lib/components/ui';
	import { COMMENT_REQUIRED_AT_OR_ABOVE, COMMENT_REQUIRED_AT_OR_BELOW, RATING_PRESETS } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	const cycle = $derived(store.cycle);
	const stageRows = $derived(cycle.stages.map((s, i) => ({ ...s, n: i + 1 })));
	const stageColumns = [
		{ key: 'n', label: '#', width: '50px' },
		{ key: 'name', label: 'Stage' },
		{ key: 'owner', label: 'Owner' },
		{ key: 'start', label: 'Start', width: '130px' },
		{ key: 'end', label: 'End', width: '130px' }
	];
	const weights = $derived([
		['Self', cycle.weights.self],
		['Supervisor', cycle.weights.supervisor],
		['Corp', cycle.weights.corp]
	]);
</script>

<!-- Read-only in this release. One surface with sections (no nested cards). -->
<div class="space-y-6">
	<section class="space-y-2">
		<h3 class="text-sm font-bold text-text-primary">Timeline <span class="font-normal text-text-muted">· {cycle.name} · {cycle.period}</span></h3>
		<Table columns={stageColumns} rows={stageRows} hoverable={false} />
	</section>

	<div class="grid gap-6 md:grid-cols-2">
		<section class="space-y-2">
			<h3 class="text-sm font-bold text-text-primary">Score weights <span class="font-normal text-text-muted">· points = % ÷ 20</span></h3>
			<ul class="divide-y divide-border-subtle border border-border-default rounded-lg">
				{#each weights as [label, w] (label)}
					<li class="flex items-center justify-between px-3 py-2.5 text-sm">
						<span class="text-text-secondary">{label}</span>
						<span class="font-semibold text-text-primary">{w}%</span>
					</li>
				{/each}
			</ul>
		</section>

		<section class="space-y-2">
			<h3 class="text-sm font-bold text-text-primary">Grade scale <span class="font-normal text-text-muted">· points</span></h3>
			<ul class="divide-y divide-border-subtle border border-border-default rounded-lg">
				{#each cycle.gradeScale as g (g.grade)}
					<li class="flex items-center justify-between px-3 py-2 text-sm">
						<span><strong class="text-text-primary w-8 inline-block">{g.grade}</strong><span class="text-text-secondary">{g.label}</span></span>
						<span class="tabular-nums text-xs text-text-muted">{g.min.toFixed(2)}–{g.max.toFixed(2)}</span>
					</li>
				{/each}
			</ul>
		</section>
	</div>

	<section class="space-y-2">
		<h3 class="text-sm font-bold text-text-primary">Rating rules</h3>
		<ul class="space-y-1.5 text-sm text-text-secondary list-disc pl-5">
			<li>Ratings are whole percentages from 0 to 100.</li>
			<li>Presets: {RATING_PRESETS.map((p) => `${p.value}% ${p.label}`).join(' · ')}, or a custom value.</li>
			<li>A comment is required for ratings of {COMMENT_REQUIRED_AT_OR_BELOW}% or below and {COMMENT_REQUIRED_AT_OR_ABOVE}% or above.</li>
			<li>Missing components (e.g. a self-rating not submitted) have their weight shared across the others.</li>
			<li>One concern round per employee during the Dispute Window.</li>
		</ul>
	</section>
</div>
