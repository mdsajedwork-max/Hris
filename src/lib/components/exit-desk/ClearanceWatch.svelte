<!-- FRD steps 6, 7 and 8 prep: watch the parallel clearances, allow a gate exception, cross-check documents -->
<script lang="ts">
	import { Button, Checkbox, Textarea } from '$lib/components/ui';
	import { crossCheck, exception } from '$lib/data/exit-cases/hrActions';
	import { CROSS_CHECK_ITEMS } from '$lib/data/exit-cases/hrValidation';
	import { gateBlockers, releasedCount } from '$lib/data/self-exit/clearance';
	import { diffDays, formatDate, dateOnly } from '$lib/data/offboardingDates';
	import type { SlaItem } from '$lib/data/self-exit/sla';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import ClearanceCell from '$lib/components/self-exit/tasks/ClearanceCell.svelte';

	let { c, plan, today }: { c: ExitRequest; plan: SlaItem[]; today: string } = $props();

	let reason = $state('');
	let error = $state('');
	const count = $derived(releasedCount(c));
	const blockers = $derived(gateBlockers(c));

	function allow() {
		if (!reason.trim()) return (error = 'A reason is required.');
		error = '';
		exception(c.ownerId, reason.trim());
	}
</script>

{#if !c.accepted}
	<p class="text-sm text-text-muted">Clearances open when you accept the resignation.</p>
{:else}
	<div class="space-y-8">
		<Section title="Department clearances" sub="{count.done} of {count.total} released. They run in parallel from acceptance.">
			<CellGrid as="ul" cols="sm:grid-cols-2 xl:grid-cols-4">
				{#each c.clearances as task (task.id)}
					{@const due = plan.find((i) => i.clearanceId === task.id)?.due}
					<ClearanceCell {task} {due} overdue={!!due && today > due} readonly age={task.receivedAt ? Math.max(diffDays(dateOnly(task.receivedAt)!, today), 0) : 0} />
				{/each}
			</CellGrid>
		</Section>

		{#if blockers.length && !c.gateException}
			<Section title="Settlement gate" sub="The Top Sheet starts when every item below is done.">
				<ul class="list-inside list-disc text-xs text-text-secondary">{#each blockers as b (b)}<li>{b}</li>{/each}</ul>
				<div class="mt-3 max-w-xl space-y-2">
					<Textarea label="Head of HR exception reason" rows={2} bind:value={reason} {error} />
					<Button size="sm" variant="outline" onclick={allow}>Allow settlement to start</Button>
				</div>
			</Section>
		{:else if c.gateException}
			<p class="border-l-2 border-status-late py-0.5 pl-3 text-xs text-text-secondary">Exception on {formatDate(c.gateException.at)}: {c.gateException.reason}</p>
		{/if}

		<Section title="Document cross-check" sub="Required before the Top Sheet goes to Finance.">
			<div class="space-y-3">
				{#each CROSS_CHECK_ITEMS as item (item.id)}
					<Checkbox label={item.label} bind:checked={() => !!c.crossCheck?.[item.id], (v) => crossCheck(c.ownerId, item.id, v)} />
				{/each}
			</div>
		</Section>
	</div>
{/if}
