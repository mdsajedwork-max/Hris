<!-- One case as a full-width row (Desk Page Pattern v3, P5): the same facts as CaseCard, which L&D keeps using -->
<script lang="ts">
	import { diffDays, formatDate } from '$lib/data/offboardingDates';
	import { caseDue, isActive } from '$lib/data/exit-cases/selectors';
	import { planSla, stageTarget } from '$lib/data/self-exit/sla';
	import { ROUTE_LABEL } from '$lib/data/self-exit/profile';
	import { STAGES } from '$lib/data/self-exit/stages';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import SlaMark from './SlaMark.svelte';

	let { c, today, href, waiting = 0 }: { c: ExitRequest; today: string; href: string; waiting?: number } = $props();

	const stage = $derived(c.rejection ? 'Rejected' : c.withdrawn ? 'Withdrawn' : c.closed ? 'Closed' : STAGES[c.stage].label);
	const left = $derived(diffDays(today, c.lastDay));
	const finished = $derived(c.closed || c.withdrawn);
	// Steps the Delegation of Authority governs have no date, so the row says so
	const note = $derived(isActive(c) ? stageTarget(c, planSla(c)).note : undefined);
	const initials = $derived(
		c.profile.fullName
			.split(' ')
			.map((w) => w[0])
			.slice(0, 2)
			.join('')
	);
</script>

<li class="odd:bg-surface even:bg-surface-alt">
	<a {href} class="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5 outline-none transition-colors hover:bg-primary-soft/50 focus-visible:bg-primary-soft/50">
		<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{initials}</span>
		<span class="min-w-0 flex-1 basis-48">
			<span class="block truncate text-sm font-semibold text-text-primary">{c.profile.fullName}</span>
			<span class="block truncate text-xs text-text-muted">{c.profile.designation} · {ROUTE_LABEL[c.route]}</span>
		</span>
		<!-- Seven segments, one per stage, with the stage under them -->
		<span class="w-44 shrink-0">
			<span class="flex gap-1" role="img" aria-label="Stage {c.closed ? STAGES.length : c.stage + 1} of {STAGES.length}: {stage}">
				{#each STAGES as s, i (s.key)}
					<span class="h-1 flex-1 rounded {c.closed || i < c.stage ? 'bg-primary' : i === c.stage && !finished ? 'bg-primary/50' : 'bg-border-default'}"></span>
				{/each}
			</span>
			<span class="mt-1.5 block truncate text-xs font-semibold text-text-primary">{stage}</span>
		</span>
		<span class="hidden w-44 shrink-0 text-xs text-text-secondary md:block">
			{finished ? `Last day ${formatDate(c.lastDay)}` : left >= 0 ? `${formatDate(c.lastDay)} · ${left} days left` : `Left ${formatDate(c.lastDay)}`}
		</span>
		<span class="w-36 shrink-0 text-right">
			{#if waiting}<span class="block text-xs font-bold text-status-late-text">{waiting} for you</span>{/if}
			{#if note}<span class="text-xs text-text-muted">{note}</span>{:else}<SlaMark due={caseDue(c)} {today} />{/if}
		</span>
	</a>
</li>
