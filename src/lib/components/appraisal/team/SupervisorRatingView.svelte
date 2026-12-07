<script lang="ts">
	import { AlertTriangle, Info, Send } from '@lucide/svelte';
	import { Button, Modal } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { presetLabel } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { commentRequired } from '$lib/appraisal/scoring';
	import RatingInput from '../RatingInput.svelte';
	import { textareaClass } from '../styles';

	interface Props {
		empId: string;
	}

	let { empId }: Props = $props();

	const GAP_THRESHOLD = 20;

	const a = $derived(store.appraisals[empId]);
	const sup = $derived(a.supervisor);
	const self = $derived(a.self);
	const editable = $derived(store.cycle.stage === 'supervisor-rating' && !sup.submitted);
	const beforeStage = $derived(!store.isAtOrAfter('supervisor-rating'));

	const rated = $derived(a.topics.filter((t) => sup.ratings[t.id] != null).length);
	const needsComment = (topicId: string) => commentRequired(sup.ratings[topicId]) && !sup.comments[topicId]?.trim();
	const missingComments = $derived(a.topics.filter((t) => needsComment(t.id)).length);
	const canSubmit = $derived(rated === a.topics.length && missingComments === 0);

	function gap(topicId: string): number | null {
		const s = self.submitted ? self.ratings[topicId] : undefined;
		const v = sup.ratings[topicId];
		if (s == null || v == null) return null;
		const g = Math.abs(v - s);
		return g >= GAP_THRESHOLD ? g : null;
	}

	const pct = (v: number | undefined) => (v == null ? '—' : `${v}%`);

	let confirmOpen = $state(false);
</script>

<div class="space-y-4">
	{#if beforeStage}
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-inset text-sm text-text-secondary">
			<Info class="w-4 h-4 mt-0.5 shrink-0 text-text-muted" />
			Supervisor rating opens on {store.cycle.stages[3].start}.
			{self.submitted ? 'The self-rating is already submitted.' : 'The self-rating is not submitted yet.'}
		</div>
	{:else if sup.submitted}
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-status-present-bg text-sm text-status-present-text">
			<Info class="w-4 h-4 mt-0.5 shrink-0" />
			You submitted this rating{sup.submittedAt ? ` on ${sup.submittedAt}` : ''}. It is locked.
		</div>
	{:else if !editable}
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-status-absent-bg text-sm text-status-absent-text">
			<Info class="w-4 h-4 mt-0.5 shrink-0" />
			The supervisor rating stage ended on {store.stageEnd('supervisor-rating')} without a rating. Its weight is shared across self and Corp scores.
		</div>
	{:else if !self.submitted}
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-status-late-bg text-sm text-status-late-text">
			<Info class="w-4 h-4 mt-0.5 shrink-0" />
			Self-rating not submitted. The deadline passed on {store.stageEnd('self-rating')}, so you can rate without it.
		</div>
	{/if}

	{#if !beforeStage}
		<div class="flex items-center justify-between text-xs">
			<span class="font-semibold text-text-primary">{rated} of {a.topics.length} rated</span>
			<span class="text-text-muted">Gaps of {GAP_THRESHOLD}+ points from the self-rating are highlighted</span>
		</div>

		<ul class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default">
			{#each a.topics as t (t.id)}
				{@const v = sup.ratings[t.id]}
				{@const g = gap(t.id)}
				{@const commentError = editable && needsComment(t.id)}
				<li class="bg-surface {g != null ? 'shadow-[inset_3px_0_0_var(--status-late)]' : ''}">
					<div class="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
						<!-- Employee side -->
						<div class="p-4 bg-surface-alt border-b lg:border-b-0 lg:border-r border-border-subtle space-y-2">
							<div class="flex items-center gap-2">
								<h3 class="text-sm font-semibold text-text-primary">{t.title}</h3>
								<span class="text-[11px] font-semibold text-text-muted px-1.5 py-0.5 rounded bg-inset">{t.weight}%</span>
							</div>
							<p class="text-xs text-text-muted">{t.description}</p>
							<div class="pt-1">
								<p class="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">Employee's rating</p>
								{#if self.submitted}
									<p class="text-sm font-bold text-text-primary">
										{pct(self.ratings[t.id])}{#if presetLabel(self.ratings[t.id])}<span class="text-xs font-medium text-text-muted"> · {presetLabel(self.ratings[t.id])}</span>{/if}
									</p>
									{#if self.comments[t.id]}
										<p class="mt-1 text-xs text-text-secondary">“{self.comments[t.id]}”</p>
									{/if}
								{:else}
									<p class="text-sm font-semibold text-text-muted">Not submitted</p>
								{/if}
							</div>
						</div>

						<!-- Supervisor side -->
						<div class="p-4 space-y-3">
							<div class="flex items-center justify-between gap-2">
								<p class="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">Your rating</p>
								{#if g != null}
									<span class="inline-flex items-center gap-1 text-xs font-semibold text-status-late-text">
										<AlertTriangle class="w-3.5 h-3.5" /> Gap {g} pts
									</span>
								{/if}
							</div>
							{#if editable}
								<RatingInput
									id="sup-custom-{empId}-{t.id}"
									label="Your rating for {t.title}"
									value={v}
									onchange={(val) => store.setSupervisorRating(empId, t.id, val)}
								/>
								<div>
									<label for="sup-comment-{empId}-{t.id}" class="block text-[13px] font-semibold text-text-primary mb-1.5">
										Comment
										{#if commentRequired(v)}<span class="text-status-absent ml-0.5">*</span>{:else}<span class="font-normal text-text-muted">(optional)</span>{/if}
									</label>
									<textarea
										id="sup-comment-{empId}-{t.id}"
										value={sup.comments[t.id] ?? ''}
										oninput={(e) => store.setSupervisorComment(empId, t.id, e.currentTarget.value)}
										aria-invalid={commentError}
										placeholder={g != null ? 'Explain the gap from the employee’s rating' : 'Feedback for the employee'}
										class={textareaClass(commentError)}
									></textarea>
									{#if commentError}
										<p class="mt-1 text-xs text-status-absent font-medium">A comment is required for a rating of {v}% (40% or below, or 90% or above).</p>
									{:else if g != null && !sup.comments[t.id]?.trim()}
										<p class="mt-1 text-xs text-status-late-text">Your rating differs by {g} points. Consider explaining why.</p>
									{/if}
								</div>
							{:else}
								<p class="text-sm font-bold text-text-primary">
									{pct(v)}{#if presetLabel(v)}<span class="text-xs font-medium text-text-muted"> · {presetLabel(v)}</span>{/if}
								</p>
								{#if sup.comments[t.id]}
									<p class="text-xs text-text-secondary bg-surface-alt rounded-lg p-3">{sup.comments[t.id]}</p>
								{/if}
							{/if}
						</div>
					</div>
				</li>
			{/each}
		</ul>

		<div>
			<label for="sup-remark-{empId}" class="block text-[13px] font-semibold text-text-primary mb-1.5">
				Overall remark <span class="font-normal text-text-muted">(optional)</span>
			</label>
			{#if editable}
				<textarea
					id="sup-remark-{empId}"
					value={sup.remark}
					oninput={(e) => store.setSupervisorRemark(empId, e.currentTarget.value)}
					placeholder="Summary of strengths and focus areas for next year"
					class={textareaClass()}
				></textarea>
			{:else}
				<p class="text-sm text-text-secondary">{sup.remark || '—'}</p>
			{/if}
		</div>

		{#if editable}
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
				<p class="text-xs text-text-muted">
					{#if rated < a.topics.length}
						Rate all {a.topics.length} topics to submit.
					{:else if missingComments > 0}
						Add the required comment{missingComments === 1 ? '' : 's'} to submit.
					{:else}
						Ready to submit. You can't edit ratings after submitting.
					{/if}
				</p>
				<GlowCta size="sm" disabled={!canSubmit} onclick={() => (confirmOpen = true)}>
					{#snippet leading()}<Send class="w-4 h-4" />{/snippet}
					Submit rating
				</GlowCta>
			</div>
		{/if}
	{/if}
</div>

<Modal bind:open={confirmOpen} title="Submit your rating?" subtitle="{store.employee(empId)?.name} · {a.topics.length} topics" maxWidth="sm">
	<p class="text-sm text-text-secondary">Your ratings will be locked and used in the final calculation.</p>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (confirmOpen = false)}>Cancel</Button>
		<Button
			size="sm"
			onclick={() => {
				store.submitSupervisor(empId);
				confirmOpen = false;
			}}>Submit</Button
		>
	{/snippet}
</Modal>
