<!-- One case as a card: who, where it is, how long is left, and whether it is on time. Role-neutral. -->
<script lang="ts">
	import { diffDays, formatDate } from '$lib/data/offboardingDates';
	import { caseDue, isActive } from '$lib/data/exit-cases/selectors';
	import { planSla, stageTarget } from '$lib/data/self-exit/sla';
	import { ROUTE_LABEL } from '$lib/data/self-exit/profile';
	import { STAGES } from '$lib/data/self-exit/stages';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import SlaMark from './SlaMark.svelte';

	interface Props {
		c: ExitRequest;
		today: string;
		href: string;
		/** Items waiting on the viewer for this case */
		waiting?: number;
	}
	let { c, today, href, waiting = 0 }: Props = $props();

	const stage = $derived(c.rejection ? 'Rejected' : c.withdrawn ? 'Withdrawn' : c.closed ? 'Closed' : STAGES[c.stage].label);
	const left = $derived(diffDays(today, c.lastDay));
	const finished = $derived(c.closed || c.withdrawn);
	// Steps the Delegation of Authority governs have no date, so the card says so
	const note = $derived(isActive(c) ? stageTarget(c, planSla(c)).note : undefined);
</script>

<a {href} class="group block bg-surface p-5 outline-none transition-colors hover:bg-inset focus-visible:bg-inset">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<p class="truncate text-sm font-bold text-text-primary">{c.profile.fullName}</p>
			<p class="truncate text-[11px] text-text-muted">{c.profile.designation} · {ROUTE_LABEL[c.route]}</p>
		</div>
		{#if waiting}<span class="shrink-0 text-xs font-bold text-status-late-text">{waiting} for you</span>{/if}
	</div>

	<!-- Seven segments, one per stage -->
	<div class="mt-4 flex gap-1" role="img" aria-label="Stage {c.closed ? STAGES.length : c.stage + 1} of {STAGES.length}: {stage}">
		{#each STAGES as s, i (s.key)}
			<span class="h-1 flex-1 rounded {c.closed || i < c.stage ? 'bg-primary' : i === c.stage && !finished ? 'bg-primary/50' : 'bg-border-default'}"></span>
		{/each}
	</div>
	<p class="mt-2 text-xs font-semibold text-text-primary">{stage}</p>

	<div class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
		<p class="text-xs text-text-secondary">
			{finished ? `Last day ${formatDate(c.lastDay)}` : left >= 0 ? `${formatDate(c.lastDay)} · ${left} days left` : `Left ${formatDate(c.lastDay)}`}
		</p>
		{#if note}<span class="text-xs text-text-muted">{note}</span>{:else}<SlaMark due={caseDue(c)} {today} />{/if}
	</div>
</a>
