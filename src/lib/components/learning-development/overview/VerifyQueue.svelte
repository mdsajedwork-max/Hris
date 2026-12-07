<!-- Assessment audit and result verification (FDD-02 FR-4.3; design D11): final attempts waiting for an L&D check.
	 Read-only answers; Verify releases the result, Return voids it and gives the attempt back. -->
<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import QuestionCard from '$lib/components/learning-development/learn/QuestionCard.svelte';
	import ReasonModal from '$lib/components/learning-development/certificates/ReasonModal.svelte';
	import { formatDateTime } from '$lib/data/offboardingDates';
	import { enrollments, pctOf, type Data } from '$lib/data/learning-development/progress/metrics';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import type { Attempt } from '$lib/data/learning-development/progress/types';

	let { data }: { data: Data } = $props();

	const queue = $derived(
		enrollments(data)
			.flatMap((x) => x.p.attempts.filter((a) => a.kind === 'final' && a.verified === false).map((a) => ({ x, a })))
			.sort((p, q) => p.a.at.localeCompare(q.a.at))
	);
	let openKey = $state('');
	let returning = $state<{ trainingId: string; employeeId: string; a: Attempt; name: string } | null>(null);
	const keyOf = (trainingId: string, employeeId: string, a: Attempt) => `${trainingId}:${employeeId}:${a.at}`;
</script>

{#if queue.length}
	<section class="rounded-xl border border-status-late-text/40 bg-status-late-bg/40 p-5">
		<h3 class="text-sm font-bold text-text-primary">To verify <span class="font-normal text-text-muted">{queue.length}</span></h3>
		<p class="mb-3 text-xs text-text-muted">Final results on courses that verify before release. Check the answers, then verify or return.</p>
		<ul class="divide-y divide-border-default rounded-lg border border-border-default bg-surface">
			{#each queue as { x, a } (keyOf(x.t.id, x.e.id, a))}
				{@const k = keyOf(x.t.id, x.e.id, a)}
				<li>
					<div class="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
						<button type="button" class="flex min-w-0 flex-1 items-center gap-2 text-left" aria-expanded={openKey === k} onclick={() => (openKey = openKey === k ? '' : k)}>
							<ChevronDown class="h-4 w-4 shrink-0 text-text-muted transition-transform {openKey === k ? 'rotate-180' : ''}" />
							<span class="min-w-0">
								<span class="block truncate font-semibold text-text-primary">{x.e.name} · {x.t.title}</span>
								<span class="block text-xs text-text-muted">Submitted {formatDateTime(a.at)} · {a.marks} of {a.total} marks · {Math.round(pctOf(a))}% · {a.passed ? 'would pass' : 'would not pass'}</span>
							</span>
						</button>
						<Button size="sm" variant="outline" onclick={() => (returning = { trainingId: x.t.id, employeeId: x.e.id, a, name: x.e.name })}>Return</Button>
						<Button size="sm" onclick={() => progressStore.verifyAttempt(x.t.id, x.e.id, a.at)}>Verify</Button>
					</div>
					{#if openKey === k && x.t.kind === 'elearning'}
						{@const course = x.t}
						<div class="space-y-5 border-t border-border-default px-4 py-4">
							{#each Object.keys(a.answers) as qid, i (qid)}
								{@const q = course.content.finalBank.find((b) => b.id === qid)}
								{#if q}<QuestionCard {q} n={i + 1} picked={a.picked?.[qid] ?? []} reveal />{/if}
							{/each}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if returning}
	{@const r = returning}
	<ReasonModal
		title="Return this result"
		subtitle="{r.name}: the attempt is voided and given back. They will see your reason."
		action="Return"
		onconfirm={(reason) => (progressStore.returnAttempt(r.trainingId, r.employeeId, r.a.at, reason), (returning = null))}
		onclose={() => (returning = null)}
	/>
{/if}
