<script lang="ts">
	import { Send } from '@lucide/svelte';
	import { Badge, Button, Modal } from '$lib/components/ui';
	import type { DisputeDecision, EmployeeAppraisal } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { finalScore, isValidRating } from '$lib/appraisal/scoring';
	import RatingInput from '../RatingInput.svelte';
	import { textareaClass } from '../styles';

	interface Props {
		empId: string;
	}

	let { empId }: Props = $props();

	const a = $derived(store.appraisals[empId]);
	const dispute = $derived(a.dispute!);
	const canRespond = $derived(dispute.status === 'open' && store.cycle.stage === 'dispute-window');
	const topicsById = $derived(Object.fromEntries(a.topics.map((t) => [t.id, t])));

	// Draft response per disputed topic
	let drafts = $state<Record<string, { action?: 'update' | 'keep'; newRating?: number; note: string }>>({});

	$effect.pre(() => {
		for (const id of dispute.topicIds) drafts[id] ??= { note: '' };
	});

	const valid = (id: string) => {
		const d = drafts[id];
		if (!d?.action || !d.note.trim()) return false;
		return d.action === 'keep' || isValidRating(d.newRating);
	};
	const allValid = $derived(dispute.topicIds.every(valid));

	// Preview of the recalculated score with the drafted changes
	const preview = $derived.by(() => {
		const current = finalScore(a, store.cycle.weights).final;
		const ratings = { ...a.supervisor.ratings };
		for (const id of dispute.topicIds) {
			const d = drafts[id];
			if (d?.action === 'update' && isValidRating(d.newRating)) ratings[id] = d.newRating;
		}
		const next = finalScore({ ...a, supervisor: { ...a.supervisor, ratings } } as EmployeeAppraisal, store.cycle.weights).final;
		return { current, next };
	});

	let confirmOpen = $state(false);

	function submit() {
		const decisions: DisputeDecision[] = dispute.topicIds.map((id) => ({
			topicId: id,
			action: drafts[id].action!,
			newRating: drafts[id].action === 'update' ? drafts[id].newRating : undefined,
			note: drafts[id].note.trim()
		}));
		store.resolveDispute(empId, decisions);
		confirmOpen = false;
	}

	const pct = (v: number | undefined) => (v == null ? '—' : `${v}%`);
	const segment = (on: boolean) =>
		`h-9 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-primary/25 ${
			on ? 'bg-primary-soft border-primary-soft-border text-primary' : 'bg-surface border-border-default text-text-secondary hover:bg-surface-alt'
		}`;
</script>

<div class="space-y-4">
	<div class="border-l-2 border-status-absent pl-4 py-1 space-y-1">
		<div class="flex items-center justify-between gap-2">
			<p class="text-sm font-semibold text-text-primary">Concern raised on {dispute.raisedAt}</p>
			<Badge status={dispute.status === 'open' ? 'Absent' : 'Present'} label={dispute.status === 'open' ? 'Awaiting your response' : 'Resolved'} dot />
		</div>
		<p class="text-xs text-text-secondary"><span class="font-semibold text-text-primary">Employee's reason:</span> {dispute.reason}</p>
	</div>

	<ul class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default">
		{#each dispute.topicIds as id (id)}
			{@const t = topicsById[id]}
			{@const d = drafts[id]}
			{@const decided = dispute.decisions?.find((x) => x.topicId === id)}
			<li class="bg-surface p-4 space-y-3">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<h3 class="text-sm font-semibold text-text-primary">{t?.title}</h3>
					<p class="text-xs text-text-muted">
						Self <strong class="text-text-primary">{pct(a.self.submitted ? a.self.ratings[id] : undefined)}</strong>
						<span class="mx-1">·</span>
						Your rating <strong class="text-text-primary">{pct(decided?.previousRating ?? a.supervisor.ratings[id])}</strong>
					</p>
				</div>

				{#if canRespond && d}
					<div class="flex gap-2" role="radiogroup" aria-label="Response for {t?.title}">
						<button type="button" role="radio" aria-checked={d.action === 'update'} class={segment(d.action === 'update')} onclick={() => (d.action = 'update')}>Update my rating</button>
						<button type="button" role="radio" aria-checked={d.action === 'keep'} class={segment(d.action === 'keep')} onclick={() => (d.action = 'keep')}>Keep my rating</button>
					</div>
					{#if d.action === 'update'}
						<RatingInput id="dispute-custom-{empId}-{id}" label="New rating for {t?.title}" value={d.newRating} onchange={(v) => (d.newRating = v)} />
					{/if}
					{#if d.action}
						<div>
							<label for="dispute-note-{empId}-{id}" class="block text-[13px] font-semibold text-text-primary mb-1.5">
								{d.action === 'update' ? 'Reason for the change' : 'Explanation'}<span class="text-status-absent ml-0.5">*</span>
							</label>
							<textarea
								id="dispute-note-{empId}-{id}"
								bind:value={d.note}
								placeholder={d.action === 'update' ? 'What changed your assessment?' : 'Why does the rating stand?'}
								class={textareaClass()}
							></textarea>
						</div>
					{/if}
				{:else if decided}
					<p class="text-xs text-text-secondary">
						<span class="font-semibold text-text-primary">
							{decided.action === 'update' ? `Updated ${pct(decided.previousRating)} → ${pct(decided.newRating)}` : 'Kept'}:
						</span>
						{decided.note}
					</p>
				{/if}
			</li>
		{/each}
	</ul>

	{#if canRespond}
		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
			<p class="text-xs text-text-muted">
				Score <strong class="text-text-primary">{preview.current.toFixed(2)}</strong>
				{#if preview.next !== preview.current}→ <strong class="text-primary">{preview.next.toFixed(2)}</strong>{/if}
				/ 5. Only your ratings can change.
			</p>
			<Button size="sm" disabled={!allValid} onclick={() => (confirmOpen = true)}>
				{#snippet leadingIcon()}<Send class="w-4 h-4" />{/snippet}
				Submit response
			</Button>
		</div>
	{:else if dispute.status === 'resolved' && dispute.previousFinal != null}
		<p class="text-xs text-text-muted">
			Resolved on {dispute.resolvedAt}. Score {dispute.previousFinal.toFixed(2)} → <strong class="text-text-primary">{finalScore(a, store.cycle.weights).final.toFixed(2)}</strong> / 5.
		</p>
	{/if}
</div>

<Modal bind:open={confirmOpen} title="Submit your response?" subtitle="{store.employee(empId)?.name} · one concern round" maxWidth="sm">
	<p class="text-sm text-text-secondary">
		The concern will be resolved and the score recalculated ({preview.current.toFixed(2)} → {preview.next.toFixed(2)}). The employee will see both scores.
	</p>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (confirmOpen = false)}>Cancel</Button>
		<Button size="sm" onclick={submit}>Submit</Button>
	{/snippet}
</Modal>
