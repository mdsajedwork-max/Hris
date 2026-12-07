<!-- Decisions HR owes outside the normal step: withdrawal request, wrong-detail report, nominee documents (death) -->
<script lang="ts">
	import { Button, FileInput } from '$lib/components/ui';
	import { ackCorrection, nomineeDocument, withdrawal } from '$lib/data/exit-cases/hrActions';
	import { attachmentError } from '$lib/data/self-exit/attachments';
	import type { ExitRequest, FileMeta } from '$lib/data/self-exit/types';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import DecisionBar from '$lib/components/exit-cases/DecisionBar.svelte';

	let { c }: { c: ExitRequest } = $props();

	const show = $derived(c.withdrawal?.state === 'pending' || !!c.correction || !!c.death);
	let doc = $state<FileMeta | null>(null);
</script>

{#if show}
	<Section title="Needs a decision" sub="Outside the normal steps.">
		<CellGrid cols="md:grid-cols-2">
			{#if c.withdrawal?.state === 'pending'}
				<div class="space-y-2 bg-surface p-5">
					<p class="text-sm font-bold text-text-primary">Withdrawal request</p>
					<p class="text-xs text-text-secondary">{c.withdrawal.reason}</p>
					<p class="text-[11px] text-text-muted">After acceptance only Head of HR can approve.</p>
					<DecisionBar
						size="sm"
						actions={[
							{ label: 'Approve', run: () => withdrawal(c.ownerId, true) },
							{ label: 'Reject', danger: true, confirm: 'Reject the withdrawal request?', run: () => withdrawal(c.ownerId, false) }
						]}
					/>
				</div>
			{/if}
			{#if c.correction}
				<div class="space-y-2 bg-surface p-5">
					<p class="text-sm font-bold text-text-primary">Wrong detail reported</p>
					<p class="text-xs text-text-secondary">{c.correction.note}</p>
					<Button size="sm" variant="outline" onclick={() => ackCorrection(c.ownerId)}>Corrected in the master</Button>
				</div>
			{/if}
			{#if c.death}
				<div class="space-y-2 bg-surface p-5">
					<p class="text-sm font-bold text-text-primary">Nominee documents</p>
					<p class="text-xs text-text-secondary">Nominee: {c.death.nominee}. Payment goes to the nominee.</p>
					{#each c.death.documents ?? [] as d (d.name)}<p class="text-xs text-text-primary">{d.name}</p>{/each}
					<FileInput validate={attachmentError} buttonLabel="Add a document" bind:value={() => doc, (f) => { doc = null; if (f) nomineeDocument(c.ownerId, f); }} />
				</div>
			{/if}
		</CellGrid>
	</Section>
{/if}
