<!-- GCPO's live view of overdue tasks by owner: delay, payment impact, escalation level, and a comment to the owner (FR-NTF-03) -->
<script lang="ts">
	import { Button, Textarea } from '$lib/components/ui';
	import { gcpoComment } from '$lib/data/exit-cases/approvalActions';
	import { overdueByOwner } from '$lib/data/exit-cases/overdue';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import { plural } from '$lib/data/self-exit/format';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { base }: { base: string } = $props();

	const groups = $derived(overdueByOwner(registry.cases, registry.today));
	let writing = $state<string | null>(null);
	let text = $state('');

	function send(caseId: string) {
		gcpoComment(caseId, text);
		text = '';
		writing = null;
	}
</script>

{#if !groups.length}
	<p class="mt-6 flex items-center gap-1.5 text-sm text-status-present-text"><StatusMark status="confirmed" />Everything is on track. Nothing is overdue.</p>
{:else}
	<div class="mt-4 space-y-6">
		{#each groups as g (g.owner)}
			<section>
				<h3 class="text-sm font-bold text-text-primary">{g.owner} <span class="font-normal text-text-muted">· {plural(g.items.length, 'overdue task')}</span></h3>
				<CellGrid as="ul" cols="sm:grid-cols-1" class="mt-2">
					{#each g.items as i (i.caseId + i.task)}
						<li class="bg-surface p-4">
							<div class="flex flex-wrap items-start justify-between gap-3">
								<div>
									<p class="text-sm font-semibold text-text-primary"><a class="hover:underline" href="{base}?case={i.caseId}">{i.name}</a> · {i.task}</p>
									<p class="mt-0.5 text-xs text-status-absent-text">{plural(i.daysLate, 'working day')} late, was due {formatDate(i.due)}. This delays the employee's final payment.{i.level ? ` Escalated to ${i.level}.` : ''}</p>
								</div>
								<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => (writing = writing === i.caseId + i.task ? null : i.caseId + i.task)}>Comment</button>
							</div>
							{#if writing === i.caseId + i.task}
								<div class="mt-3 max-w-xl space-y-2">
									<Textarea label="Comment to {g.owner}" rows={2} bind:value={text} />
									<Button size="sm" disabled={!text.trim()} onclick={() => send(i.caseId)}>Send comment</Button>
								</div>
							{/if}
						</li>
					{/each}
				</CellGrid>
			</section>
		{/each}
	</div>
{/if}
