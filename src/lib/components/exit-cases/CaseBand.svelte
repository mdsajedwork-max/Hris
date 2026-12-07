<!-- An opened case's title band (Desk Page Pattern v3): back to the list as a square tab, then the desk, the person,
	 where they work and the stage chip. Replaces EmployeeCard and Exit Desk's summary column on the desks. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ArrowLeft } from '@lucide/svelte';
	import { mainTab } from '$lib/components/ui/tabs';
	import { STAGES } from '$lib/data/self-exit/stages';
	import type { ExitRequest } from '$lib/data/self-exit/types';

	interface Props {
		c: ExitRequest;
		/** The desk, shown above the name */
		eyebrow: string;
		/** The list the case was opened from */
		back: string;
		backLabel?: string;
		/** Buttons beside the stage chip */
		extra?: Snippet;
	}
	let { c, eyebrow, back, backLabel = 'All cases', extra }: Props = $props();

	const stage = $derived(c.rejection ? 'Rejected' : c.withdrawn ? 'Withdrawn' : c.closed ? 'Closed' : STAGES[c.stage].label);
	const tone = $derived(c.rejection ? 'bg-status-absent-bg text-status-absent-text' : c.closed || c.withdrawn ? 'bg-inset text-text-secondary' : 'bg-primary-soft text-primary');
	const p = $derived(c.profile);
</script>

<div class="-mx-6 border-b border-border-default">
	<nav class="flex items-stretch border-b border-border-default">
		<a href={back} class={mainTab(false)}><ArrowLeft class="mr-1 h-4 w-4" />{backLabel}</a>
	</nav>
	<div class="flex flex-wrap items-start justify-between gap-3 px-6 py-5">
		<div class="min-w-0">
			<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{eyebrow}</p>
			<h2 class="mt-1 text-lg font-bold text-text-primary">{p.fullName}</h2>
			<p class="mt-0.5 text-xs text-text-muted">{p.employeeCode} · {p.designation} · {c.exitType} · {c.reference}</p>
		</div>
		<div class="flex items-center gap-2">
			{#if extra}{@render extra()}{/if}
			<span class="rounded-full px-2.5 py-1 text-xs font-semibold {tone}">{stage}</span>
		</div>
	</div>
</div>
