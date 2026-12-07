<script lang="ts">
	import { CloudCheck, Info, Send } from '@lucide/svelte';
	import { Button, Modal } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { presetLabel } from '$lib/data/appraisalMockData';
	import { commentRequired } from '$lib/appraisal/scoring';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import RatingInput from './RatingInput.svelte';
	import { textareaClass } from './styles';

	const a = $derived(store.myAppraisal);
	const self = $derived(a.self);
	const editable = $derived(store.cycle.stage === 'self-rating' && !self.submitted);
	const missed = $derived(!self.submitted && store.isAtOrAfter('supervisor-rating'));

	const rated = $derived(a.topics.filter((t) => self.ratings[t.id] != null).length);
	const progress = $derived(a.topics.length ? Math.round((rated / a.topics.length) * 100) : 0);

	// Ratings of 40% or below / 90% or above need a justification
	function needsComment(topicId: string) {
		const r = self.ratings[topicId];
		return commentRequired(r) && !self.comments[topicId]?.trim();
	}
	const missingComments = $derived(a.topics.filter((t) => needsComment(t.id)).length);
	const canSubmit = $derived(rated === a.topics.length && missingComments === 0);

	let confirmOpen = $state(false);

	function submit() {
		store.submitSelf();
		confirmOpen = false;
	}
</script>

<div class="space-y-4">
	{#if missed}
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-status-absent-bg text-sm text-status-absent-text">
			<Info class="w-4 h-4 mt-0.5 shrink-0" />
			Not submitted. The self-rating deadline passed on {store.stageEnd('self-rating')}, so its weight is shared across the supervisor and Corp scores.
		</div>
	{:else if self.submitted}
		<div class="flex items-start gap-2.5 p-3 rounded-lg bg-status-present-bg text-sm text-status-present-text">
			<Info class="w-4 h-4 mt-0.5 shrink-0" />
			Submitted on {self.submittedAt}. Your ratings are locked.
		</div>
	{/if}

	{#if !missed}
		<!-- A21 progress bar -->
		<div>
			<div class="flex items-center justify-between text-xs mb-1.5">
				<span class="font-semibold text-text-primary">{rated} of {a.topics.length} rated</span>
				{#if editable}
					<span class="inline-flex items-center gap-1 text-text-muted"><CloudCheck class="w-3.5 h-3.5" /> Draft saved automatically</span>
				{/if}
			</div>
			<div class="h-1.5 w-full rounded-full bg-border-default overflow-hidden">
				<div class="h-full rounded-full bg-status-present transition-[width] duration-300" style="width: {progress}%"></div>
			</div>
		</div>

		<ul class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default">
			{#each a.topics as t (t.id)}
				{@const value = self.ratings[t.id]}
				{@const commentError = editable && needsComment(t.id)}
				<li class="bg-surface p-4 space-y-3">
					<div class="flex items-start justify-between gap-3">
						<div class="min-w-0">
							<div class="flex items-center gap-2">
								<h3 class="text-sm font-semibold text-text-primary">{t.title}</h3>
								<span class="text-[11px] font-semibold text-text-muted px-1.5 py-0.5 rounded bg-inset">{t.weight}%</span>
							</div>
							<p class="text-xs text-text-muted mt-1">{t.description}</p>
						</div>
						{#if !editable && value != null}
							<span class="shrink-0 text-sm font-bold text-text-primary">{value}%{#if presetLabel(value)}<span class="text-xs font-medium text-text-muted"> · {presetLabel(value)}</span>{/if}</span>
						{/if}
					</div>

					{#if editable}
						<RatingInput id="self-custom-{t.id}" label="Rating for {t.title}" {value} onchange={(v) => store.setSelfRating(t.id, v)} />
						<div>
							<label for="self-comment-{t.id}" class="block text-[13px] font-semibold text-text-primary mb-1.5">
								Comment
								{#if commentRequired(value)}
									<span class="text-status-absent ml-0.5">*</span>
								{:else}
									<span class="font-normal text-text-muted">(optional)</span>
								{/if}
							</label>
							<textarea
								id="self-comment-{t.id}"
								value={self.comments[t.id] ?? ''}
								oninput={(e) => store.setSelfComment(t.id, e.currentTarget.value)}
								aria-invalid={commentError}
								placeholder="Examples or evidence for your rating"
								class={textareaClass(commentError)}
							></textarea>
							{#if commentError}
								<p class="mt-1 text-xs text-status-absent font-medium">A comment is required for a rating of {value}% (40% or below, or 90% or above).</p>
							{/if}
						</div>
					{:else if self.comments[t.id]}
						<p class="text-xs text-text-secondary bg-surface-alt rounded-lg p-3">{self.comments[t.id]}</p>
					{/if}
				</li>
			{/each}
		</ul>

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
					Submit self-rating
				</GlowCta>
			</div>
		{/if}
	{/if}
</div>

<Modal bind:open={confirmOpen} title="Submit your self-rating?" subtitle="{store.cycle.name} · {a.topics.length} topics" maxWidth="sm">
	<p class="text-sm text-text-secondary">
		Your ratings will be locked and shared with your supervisor. You can't change them after submitting.
	</p>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (confirmOpen = false)}>Cancel</Button>
		<Button size="sm" onclick={submit}>Submit</Button>
	{/snippet}
</Modal>
