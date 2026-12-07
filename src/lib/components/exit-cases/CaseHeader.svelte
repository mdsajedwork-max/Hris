<!-- Who the case is about (Desk Page Pattern v3): the title band (back, desk, name, stage chip), then the key facts as one
	 full-width strip with hairlines between the cells -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import { ROUTE_LABEL } from '$lib/data/self-exit/profile';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CaseBand from './CaseBand.svelte';

	let { c, eyebrow, back, backLabel, extra }: { c: ExitRequest; eyebrow: string; back: string; backLabel?: string; extra?: Snippet } = $props();

	const facts = $derived<[string, string][]>([
		['Department', c.profile.department],
		['Clearance form', ROUTE_LABEL[c.route]],
		['Submitted', formatDate(c.submittedAt)],
		['Last working day', formatDate(c.lastDay)]
	]);
</script>

<div>
	<CaseBand {c} {eyebrow} {back} {backLabel} {extra} />
	<dl class="-mx-6 grid grid-cols-2 gap-px border-b border-border-default bg-border-default xl:grid-cols-4">
		{#each facts as [label, value] (label)}
			<div class="bg-surface px-6 py-4">
				<dt class="text-xs text-text-muted">{label}</dt>
				<dd class="mt-0.5 text-sm font-semibold text-text-primary">{value}</dd>
			</div>
		{/each}
	</dl>
</div>
