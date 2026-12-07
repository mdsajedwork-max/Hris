<!-- Where a due date stands: on track, due today, or overdue by N working days. Reused on every role screen. -->
<script lang="ts">
	import { formatDate, workingDaysBetween } from '$lib/data/offboardingDates';
	import { plural } from '$lib/data/self-exit/format';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { due, today }: { due?: string; today: string } = $props();

	const late = $derived(due && today > due ? Math.max(workingDaysBetween(due, today), 1) : 0);
	const dueToday = $derived(!!due && due === today);
</script>

{#if due}
	<span class="inline-flex items-center gap-1.5 text-xs {late ? 'font-semibold text-status-absent-text' : dueToday ? 'font-semibold text-status-late-text' : 'text-text-muted'}">
		<StatusMark status={late ? 'rejected' : dueToday ? 'dues' : 'estimate'} />
		{late ? `Overdue ${plural(late, 'day')}` : dueToday ? 'Due today' : `Due ${formatDate(due)}`}
	</span>
{/if}
