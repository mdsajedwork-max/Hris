<!-- FRD step 2: review the resignation and send it on. Sales goes to Sales Admin first. -->
<script lang="ts">
	import { Button, Textarea } from '$lib/components/ui';
	import { forward } from '$lib/data/exit-cases/supervisorActions';
	import { formatDate, dateOnly } from '$lib/data/offboardingDates';
	import { noticeStatus } from '$lib/data/self-exit/notice';
	import { planSla } from '$lib/data/self-exit/sla';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';
	import SlaMark from '$lib/components/exit-cases/SlaMark.svelte';

	let { c, today }: { c: ExitRequest; today: string } = $props();

	let note = $state('');
	const sales = $derived(c.route === 'Sales');
	const notice = $derived(noticeStatus(dateOnly(c.submittedAt)!, c.lastDay, c.profile.jobType));
	const due = $derived(planSla(c).find((i) => i.id === 'routing')?.due);
	const facts = $derived<[string, string][]>([
		['Requested last day', formatDate(c.lastDay)],
		['Notice', notice.hasRule ? `${notice.served} of ${notice.required} days` : `${notice.served} days`],
		['Reason', c.reason],
		['Letter', c.letter.name]
	]);
</script>

<div class="space-y-4">
	<CellGrid as="dl" cols="sm:grid-cols-2 xl:grid-cols-4">
		{#each facts as [label, value] (label)}
			<div class="bg-surface p-4">
				<dt class="text-xs text-text-muted">{label}</dt>
				<dd class="mt-0.5 text-sm font-semibold text-text-primary">{value}</dd>
			</div>
		{/each}
	</CellGrid>

	{#if c.routing}
		<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text"><StatusMark status="confirmed" />Forwarded {formatDate(c.routing.at)} by {c.routing.by}</p>
		{#if c.routing.note}<p class="text-xs text-text-secondary">Note: {c.routing.note}</p>{/if}
		{#if sales && c.stage === 1}
			<p class="border-l-2 border-border-default py-0.5 pl-3 text-xs text-text-secondary">With Sales Admin for the Unit Director and Sales Head signatures, then HR.</p>
		{/if}
	{:else}
		<div class="flex items-center gap-3"><SlaMark {due} {today} /><span class="text-xs text-text-muted">{sales ? '4 working days for Sales' : '3 working days'}</span></div>
		{#if sales}
			<p class="border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">Sales route: you send it to Sales Admin, who collects the Unit Director and Sales Head signatures and sends it to HR.</p>
		{/if}
		<Textarea label="Note for {sales ? 'Sales Admin' : 'HR'} (optional)" rows={2} bind:value={note} />
		<Button size="lg" onclick={() => forward(c.ownerId, note)}>{sales ? 'Send to Sales Admin' : 'Forward to HR'}</Button>
	{/if}
</div>
