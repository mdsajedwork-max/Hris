<!-- The workspace's first section (Desk Page Pattern v3, was the left panel): what is blocking this case and what comes
	 next, so HR never has to hunt for it. Full width, under the title band. -->
<script lang="ts">
	import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon } from '@hugeicons/core-free-icons';
	import { caseDue } from '$lib/data/exit-cases/selectors';
	import { topSheetBlockers } from '$lib/data/exit-cases/hrValidation';
	import { formatDate } from '$lib/data/offboardingDates';
	import { STAGES } from '$lib/data/self-exit/stages';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';

	let { c }: { c: ExitRequest } = $props();

	const finished = $derived(c.closed || c.withdrawn);
	const due = $derived(caseDue(c));
	const blockers = $derived(c.accepted && c.stage <= 4 && !c.topSheets.length ? topSheetBlockers(c) : []);
</script>

<section class="-mx-6 grid gap-4 border-b border-border-default bg-surface-alt px-6 py-5 md:grid-cols-2" aria-label="Where this case stands">
	<AttentionItem icon={Clock01Icon} title={finished ? (c.withdrawn ? 'Withdrawn' : 'Closed') : STAGES[c.stage].label} text={finished ? undefined : STAGES[c.stage].text} meta={due ? `Due ${formatDate(due)}` : undefined} />
	{#if c.hold}<AttentionItem icon={Alert02Icon} title="On hold" text={c.hold.reason} />{/if}
	{#each blockers as b (b)}
		<AttentionItem icon={Alert02Icon} title="Blocking the Top Sheet" text={b} />
	{:else}
		{#if !finished}<AttentionItem icon={CheckmarkCircle02Icon} title="Nothing is blocking this case" />{/if}
	{/each}
	<p class="text-[11px] text-text-muted md:col-span-2">Reasons you give are logged in the case history.</p>
</section>
