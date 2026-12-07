<!-- The live key figures of the exit being filled in, as one full-width strip under the tab row (Desk Page Pattern v3, P5) -->
<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Calendar03Icon, Clock01Icon, PackageIcon, Wallet01Icon } from '@hugeicons/core-free-icons';
	import { useResignation } from '$lib/data/self-exit/formContext';
	import { ROUTE_LABEL } from '$lib/data/self-exit/profile';
	import { money, plural } from '$lib/data/self-exit/format';
	import { formatDate } from '$lib/data/offboardingDates';
	import { EDGE_GRID } from '../shared/edge';

	/** Extra classes for the strip, e.g. dropping its top line under a tab row */
	let { class: cls = '' }: { class?: string } = $props();
	const r = useResignation();

	const rows = $derived([
		{ icon: Calendar03Icon, label: 'Last working day', value: r.lastDay ? formatDate(r.lastDay) : 'Not set' },
		{
			icon: Clock01Icon,
			label: 'Notice',
			value: r.notice.hasRule ? `${r.notice.served} of ${plural(r.notice.required, 'day')}` : 'HR will confirm'
		},
		{ icon: Wallet01Icon, label: 'Estimated net settlement', value: r.estimate ? money(r.estimate.net) : 'Set your last day' },
		{ icon: PackageIcon, label: 'Your clearance form', value: ROUTE_LABEL[r.route] }
	]);
</script>

<div>
	<dl class="{EDGE_GRID} grid-cols-2 xl:grid-cols-4 {cls}" aria-label="Your exit">
		{#each rows as row (row.label)}
			<div class="flex gap-3 bg-surface px-6 py-4">
				<HugeiconsIcon icon={row.icon} size={18} class="mt-0.5 shrink-0 text-text-muted" />
				<div>
					<dt class="text-xs text-text-muted">{row.label}</dt>
					<dd class="text-sm font-semibold text-text-primary">{row.value}</dd>
				</div>
			</div>
		{/each}
	</dl>
	<p class="mt-2 text-[11px] text-text-muted">Updates as you fill in the form. Talk to your HR partner before you submit.</p>
</div>
