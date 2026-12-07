<script lang="ts">
	import { Check, Clock, Info, MessageSquareWarning, ThumbsUp } from '@lucide/svelte';
	import { Badge, Button, Modal, Table } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { finalScore, gradeFor } from '$lib/appraisal/scoring';
	import { textareaClass } from './styles';

	const a = $derived(store.myAppraisal);
	const published = $derived(store.isAtOrAfter('result-published'));
	const score = $derived(finalScore(a, store.cycle.weights));
	const grade = $derived(gradeFor(score.final, store.cycle.gradeScale));
	const inWindow = $derived(store.cycle.stage === 'dispute-window');
	const closed = $derived(store.cycle.stage === 'closed');
	const topicsById = $derived(Object.fromEntries(a.topics.map((t) => [t.id, t])));

	const parts = $derived([
		{ key: 'self', label: 'Self', avg: score.selfAvg, base: store.cycle.weights.self },
		{ key: 'supervisor', label: 'Supervisor', avg: score.supervisorAvg, base: store.cycle.weights.supervisor },
		{ key: 'corp', label: 'Corp', avg: score.corp, base: store.cycle.weights.corp }
	] as const);

	const rows = $derived(
		a.topics.map((t) => ({
			id: t.id,
			title: t.title,
			weight: t.weight,
			self: a.self.submitted ? a.self.ratings[t.id] : undefined,
			supervisor: a.supervisor.ratings[t.id],
			comment: a.supervisor.comments[t.id] ?? ''
		}))
	);

	const columns = [
		{ key: 'title', label: 'Topic' },
		{ key: 'weight', label: 'Weight', align: 'center' as const, width: '80px' },
		{ key: 'self', label: 'Self', align: 'center' as const, width: '70px' },
		{ key: 'supervisor', label: 'Supervisor', align: 'center' as const, width: '100px' },
		{ key: 'comment', label: 'Supervisor comment' }
	];

	// Accept
	let acceptOpen = $state(false);

	// Raise concern (one round per cycle)
	let disputeOpen = $state(false);
	let disputeTopics = $state<string[]>([]);
	let disputeReason = $state('');
	const canSendDispute = $derived(disputeTopics.length > 0 && disputeReason.trim().length > 0);

	function openDispute() {
		disputeTopics = [];
		disputeReason = '';
		disputeOpen = true;
	}

	function sendDispute() {
		store.raiseDispute(disputeTopics, disputeReason.trim());
		disputeOpen = false;
	}

	const pct = (n: number | null | undefined) => (n == null ? '—' : `${Math.round(n * 10) / 10}%`);
</script>

{#if !published}
	<div class="flex items-start gap-2.5 p-3 rounded-lg bg-inset text-sm text-text-secondary">
		<Clock class="w-4 h-4 mt-0.5 shrink-0 text-text-muted" />
		Results are pending. They will be published on {store.cycle.stages[5].start}.
	</div>
{:else}
	<div class="space-y-5">
		<!-- Score headline + breakdown -->
		<div class="grid gap-4 lg:grid-cols-[220px_1fr]">
			<div class="p-5 rounded-xl bg-primary-soft border border-primary-soft-border flex flex-col justify-center">
				<p class="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">Final score</p>
				<p class="mt-1 text-[30px] leading-9 font-extrabold text-primary">
					{score.final.toFixed(2)}<span class="text-base font-bold text-text-muted"> / 5</span>
				</p>
				<div class="mt-2 flex items-center gap-2">
					<span class="inline-flex items-center h-6 px-3 rounded-full text-xs font-bold bg-primary text-white">Grade {grade.grade}</span>
					<span class="text-xs font-semibold text-text-secondary">{grade.label}</span>
				</div>
				<p class="mt-2 text-xs text-text-muted">Weighted {pct(score.finalPercent)} ÷ 20</p>
			</div>

			<div class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default sm:grid-cols-3">
				{#each parts as p (p.key)}
					{@const effective = score.weights[p.key]}
					<div class="bg-surface p-4">
						<div class="flex items-center justify-between">
							<p class="text-[13px] font-medium text-text-secondary">{p.label}</p>
							<span class="text-[11px] font-semibold text-text-muted">{effective.toFixed(0)}%</span>
						</div>
						{#if p.avg == null}
							<p class="mt-1 text-[22px] font-extrabold text-text-muted leading-7">—</p>
							<p class="text-xs text-status-absent-text">Not submitted</p>
						{:else}
							<p class="mt-1 text-[22px] font-extrabold text-text-primary leading-7">{pct(p.avg)}</p>
							<p class="text-xs text-text-muted">adds <strong class="text-text-secondary">+{score.contributions[p.key].toFixed(2)}</strong> pts</p>
						{/if}
						{#if effective.toFixed(0) !== String(p.base)}
							<p class="mt-1 text-[11px] text-text-muted">Base weight {p.base}%</p>
						{/if}
					</div>
				{/each}
			</div>
		</div>

		<!-- Per-topic scores -->
		<Table {columns} {rows} hoverable={false}>
			{#snippet cell({ row, column })}
				{#if column.key === 'title'}
					<span class="font-semibold">{row.title}</span>
				{:else if column.key === 'weight'}
					<span class="text-text-muted">{row.weight}%</span>
				{:else if column.key === 'self' || column.key === 'supervisor'}
					{@const v = row[column.key]}
					<span class="font-semibold {v == null ? 'text-text-muted' : ''}">{pct(v)}</span>
				{:else}
					<span class="text-xs text-text-secondary">{row.comment || '—'}</span>
				{/if}
			{/snippet}
		</Table>

		{#if a.supervisor.remark}
			<div class="border-l-2 border-border-default pl-4 py-1">
				<p class="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">Supervisor remark</p>
				<p class="mt-1 text-sm text-text-secondary">{a.supervisor.remark}</p>
			</div>
		{/if}

		<!-- Accept / Raise concern -->
		{#if a.resultStatus === 'accepted'}
			<div class="flex items-center gap-2 text-sm text-status-present-text">
				<Check class="w-4 h-4" /> You accepted this result.
			</div>
		{:else if a.resultStatus === 'disputed' && a.dispute}
			<div class="border-l-2 border-status-late pl-4 py-1 space-y-2">
				<div class="flex items-center justify-between gap-2">
					<p class="text-sm font-semibold text-text-primary">Concern raised on {a.dispute.raisedAt}</p>
					<Badge status={a.dispute.status === 'open' ? 'Late' : 'Present'} label={a.dispute.status === 'open' ? 'Under review' : 'Resolved'} dot />
				</div>
				<p class="text-xs text-text-secondary">
					<span class="font-semibold text-text-primary">Topics:</span>
					{a.dispute.topicIds.map((id) => topicsById[id]?.title).join(', ')}
				</p>
				<p class="text-xs text-text-secondary"><span class="font-semibold text-text-primary">Reason:</span> {a.dispute.reason}</p>
				{#if a.dispute.status === 'resolved'}
					{#if a.dispute.previousFinal != null}
						<p class="text-sm text-text-primary">
							Score updated: <span class="text-text-muted line-through">{a.dispute.previousFinal.toFixed(2)}</span>
							→ <strong class="text-primary">{score.final.toFixed(2)}</strong> / 5
						</p>
					{/if}
					{#each a.dispute.decisions ?? [] as d (d.topicId)}
						<p class="text-xs text-text-secondary">
							<span class="font-semibold text-text-primary">
								{topicsById[d.topicId]?.title}: {d.action === 'update' ? `${pct(d.previousRating)} → ${pct(d.newRating)}` : 'rating kept'}.
							</span>
							{d.note}
						</p>
					{/each}
				{/if}
			</div>
		{:else if closed}
			<div class="flex items-center gap-2 text-sm text-text-muted">
				<Info class="w-4 h-4" /> The cycle is closed and this result is final.
			</div>
		{:else}
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-border-subtle">
				<p class="text-xs text-text-muted pt-3 sm:pt-4">
					{#if inWindow}
						You can raise one concern until {store.stageEnd('dispute-window')}.
					{:else}
						Raising a concern opens on {store.cycle.stages[6].start}.
					{/if}
				</p>
				<div class="flex items-center gap-2 sm:pt-4">
					<Button variant="outline" size="sm" disabled={!inWindow} onclick={openDispute}>
						{#snippet leadingIcon()}<MessageSquareWarning class="w-4 h-4" />{/snippet}
						Raise concern
					</Button>
					<Button size="sm" onclick={() => (acceptOpen = true)}>
						{#snippet leadingIcon()}<ThumbsUp class="w-4 h-4" />{/snippet}
						Accept result
					</Button>
				</div>
			</div>
		{/if}
	</div>
{/if}

<Modal bind:open={acceptOpen} title="Accept your result?" subtitle="{store.cycle.name} · {score.final.toFixed(2)} / 5 · Grade {grade.grade}" maxWidth="sm">
	<p class="text-sm text-text-secondary">Once accepted, you can't raise a concern about this result.</p>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (acceptOpen = false)}>Cancel</Button>
		<Button
			size="sm"
			onclick={() => {
				store.acceptResult();
				acceptOpen = false;
			}}>Accept</Button
		>
	{/snippet}
</Modal>

<Modal bind:open={disputeOpen} title="Raise a concern" subtitle="One concern per cycle. Your supervisor will review it." maxWidth="lg">
	<div class="space-y-4">
		<fieldset>
			<legend class="block text-[13px] font-semibold text-text-primary mb-2">
				Topics you disagree with<span class="text-status-absent ml-0.5">*</span>
			</legend>
			<div class="space-y-1.5">
				{#each a.topics as t (t.id)}
					<label class="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border-default hover:bg-surface-alt cursor-pointer">
						<span class="flex items-center gap-2.5 text-sm text-text-secondary">
							<input type="checkbox" value={t.id} bind:group={disputeTopics} class="w-4 h-4 accent-[var(--primary)]" />
							{t.title}
						</span>
						<span class="text-xs text-text-muted">Supervisor: <strong class="text-text-primary">{pct(a.supervisor.ratings[t.id])}</strong></span>
					</label>
				{/each}
			</div>
		</fieldset>
		<div>
			<label for="dispute-reason" class="block text-[13px] font-semibold text-text-primary mb-1.5">
				Reason<span class="text-status-absent ml-0.5">*</span>
			</label>
			<textarea id="dispute-reason" bind:value={disputeReason} placeholder="Explain why the rating should be reviewed" class={textareaClass()}></textarea>
		</div>
		<p class="text-xs text-text-muted">Only the supervisor's ratings can change. Self and Corp scores stay as they are.</p>
	</div>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (disputeOpen = false)}>Cancel</Button>
		<Button size="sm" disabled={!canSendDispute} onclick={sendDispute}>Submit concern</Button>
	{/snippet}
</Modal>
