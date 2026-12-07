<script lang="ts">
	import { Check, PencilLine, Info } from '@lucide/svelte';
	import { Badge, Button } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { inputClass, textareaClass } from './styles';

	const a = $derived(store.myAppraisal);
	const review = $derived(a.topicReview);
	const editable = $derived(store.cycle.stage === 'topic-review' && review.status === 'pending');

	// Unsent request drafts, keyed by topic id
	let reasons = $state<Record<string, string>>({});
	let suggestions = $state<Record<string, string>>({});
	let attempted = $state(false);

	const changeIds = $derived(a.topics.filter((t) => review.decisions[t.id] === 'change').map((t) => t.id));
	const okCount = $derived(a.topics.filter((t) => review.decisions[t.id] === 'ok').length);
	const missingReason = $derived(changeIds.filter((id) => !reasons[id]?.trim()));

	function submitRequests() {
		attempted = true;
		if (missingReason.length > 0) return;
		store.requestTopicChanges(
			changeIds.map((topicId) => ({
				topicId,
				reason: reasons[topicId].trim(),
				suggestion: suggestions[topicId]?.trim() || undefined
			}))
		);
	}

	function requestFor(topicId: string) {
		return review.requests.find((r) => r.topicId === topicId);
	}

	const requestTone = { pending: 'Late', approved: 'Present', rejected: 'Absent' } as const;
</script>

<div class="space-y-4">
	{#if !editable}
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-inset text-sm text-text-secondary">
			<Info class="w-4 h-4 mt-0.5 shrink-0 text-text-muted" />
			{#if review.status === 'submitted'}
				Your change requests were sent to HR. Topics lock when Topic Review ends on {store.stageEnd('topic-review')}.
			{:else}
				Your topics are confirmed and locked for this cycle.
			{/if}
		</div>
	{:else}
		<p class="text-sm text-text-secondary">
			Mark each topic <strong class="text-text-primary">Okay</strong> or <strong class="text-text-primary">Request change</strong>. Topics you don't mark count as Okay.
		</p>
	{/if}

	<ul class="divide-y divide-border-subtle border border-border-default rounded-xl">
		{#each a.topics as t (t.id)}
			{@const decision = review.decisions[t.id]}
			{@const req = requestFor(t.id)}
			<li class="p-4 space-y-3">
				<div class="flex flex-col sm:flex-row sm:items-start gap-3">
					<div class="min-w-0 flex-1">
						<div class="flex items-center gap-2">
							<h3 class="text-sm font-semibold text-text-primary">{t.title}</h3>
							<span class="text-[11px] font-semibold text-text-muted px-1.5 py-0.5 rounded bg-inset">{t.weight}%</span>
						</div>
						<p class="text-xs text-text-muted mt-1">{t.description}</p>
					</div>

					{#if editable}
						<div class="flex items-center gap-1.5 shrink-0" role="group" aria-label="Decision for {t.title}">
							<Button
								size="sm"
								variant={decision === 'ok' ? 'soft' : 'outline'}
								aria-pressed={decision === 'ok'}
								onclick={() => store.setTopicDecision(t.id, 'ok')}
							>
								{#snippet leadingIcon()}<Check class="w-3.5 h-3.5" />{/snippet}
								Okay
							</Button>
							<Button
								size="sm"
								variant={decision === 'change' ? 'soft' : 'outline'}
								aria-pressed={decision === 'change'}
								onclick={() => store.setTopicDecision(t.id, 'change')}
							>
								{#snippet leadingIcon()}<PencilLine class="w-3.5 h-3.5" />{/snippet}
								Request change
							</Button>
						</div>
					{:else if req}
						<Badge status={requestTone[req.status]} label={req.status === 'pending' ? 'Change requested' : `Change ${req.status}`} dot class="shrink-0" />
					{/if}
				</div>

				{#if editable && decision === 'change'}
					{@const reasonError = attempted && !reasons[t.id]?.trim()}
					<div class="grid gap-3 sm:grid-cols-2 pl-0 sm:pl-3 sm:border-l-2 sm:border-primary-soft-border">
						<div>
							<label for="reason-{t.id}" class="block text-[13px] font-semibold text-text-primary mb-1.5">
								Reason<span class="text-status-absent ml-0.5">*</span>
							</label>
							<textarea
								id="reason-{t.id}"
								bind:value={reasons[t.id]}
								aria-invalid={reasonError}
								placeholder="Why should this topic change?"
								class={textareaClass(reasonError)}
							></textarea>
							{#if reasonError}
								<p class="mt-1 text-xs text-status-absent font-medium">A reason is required to request a change.</p>
							{/if}
						</div>
						<div>
							<label for="suggest-{t.id}" class="block text-[13px] font-semibold text-text-primary mb-1.5">Suggested wording</label>
							<input
								id="suggest-{t.id}"
								bind:value={suggestions[t.id]}
								placeholder="Optional"
								class={inputClass()}
							/>
						</div>
					</div>
				{/if}

				{#if !editable && req}
					<div class="text-xs text-text-secondary bg-surface-alt rounded-lg p-3 space-y-1">
						<p><span class="font-semibold text-text-primary">Your reason:</span> {req.reason}</p>
						{#if req.suggestion}<p><span class="font-semibold text-text-primary">Suggested:</span> {req.suggestion}</p>{/if}
						{#if req.note}<p><span class="font-semibold text-text-primary">HR note:</span> {req.note}</p>{/if}
					</div>
				{/if}
			</li>
		{/each}
	</ul>

	{#if editable}
		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
			<p class="text-xs text-text-muted">
				{okCount} okay · {changeIds.length} change{changeIds.length === 1 ? '' : 's'} requested · {a.topics.length - okCount - changeIds.length} not marked
			</p>
			<div class="flex items-center gap-2">
				{#if changeIds.length > 0}
					<Button size="sm" onclick={submitRequests}>Submit {changeIds.length} request{changeIds.length === 1 ? '' : 's'}</Button>
				{:else}
					<Button size="sm" onclick={() => store.confirmTopics()}>
						{#snippet leadingIcon()}<Check class="w-4 h-4" />{/snippet}
						Confirm all topics
					</Button>
				{/if}
			</div>
		</div>
	{/if}
</div>
