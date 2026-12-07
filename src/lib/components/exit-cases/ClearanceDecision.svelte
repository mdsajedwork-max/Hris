<!-- Release a clearance: Cleared, Cleared with dues, or Rejected. A comment is required unless Cleared.
	 Reused by every role that clears (supervisor now, departments later). -->
<script lang="ts">
	import { Input, Textarea } from '$lib/components/ui';
	import DecisionBar from './DecisionBar.svelte';
	import { validateClearance } from '$lib/data/self-exit/clearance';
	import type { ClearanceResult } from '$lib/data/self-exit/lifecycle/exitTasks';

	interface Props {
		label: string;
		onrelease: (result: ClearanceResult) => void;
		disabled?: boolean;
		/** The caller supplies the dues amount (IT damage, Accounts lines), so the box does not ask for it */
		hideAmount?: boolean;
		/** Why Cleared is not possible yet, e.g. "2 items are still open" (clearance-checklist-templates) */
		blocker?: string;
	}
	let { label, onrelease, disabled = false, hideAmount = false, blocker = '' }: Props = $props();

	type Choice = 'cleared' | 'dues' | 'rejected';
	const CHOICES: { id: Choice; text: string }[] = [
		{ id: 'cleared', text: 'Cleared' },
		{ id: 'dues', text: 'Cleared with dues' },
		{ id: 'rejected', text: 'Rejected' }
	];

	let choice = $state<Choice>('cleared');
	let comment = $state('');
	let amount = $state<string | number>('');
	let errors = $state<{ comment?: string; amount?: string; blocker?: string }>({});

	function release() {
		// Cleared needs every checklist item ticked; dues and rejected carry a comment instead
		if (choice === 'cleared' && blocker) return (errors = { blocker: `${blocker}. Tick them, or choose Cleared with dues or Rejected.` });
		errors = validateClearance({ status: choice, comment, amount: hideAmount ? 1 : Number(amount) });
		if (errors.comment || errors.amount) return;
		onrelease(choice === 'cleared' ? { status: 'cleared' } : choice === 'dues' ? { status: 'dues', amount: hideAmount ? 0 : Number(amount), comment: comment.trim() } : { status: 'rejected', comment: comment.trim() });
		comment = '';
		amount = '';
	}
</script>

<div class="space-y-4">
	<div class="grid gap-px overflow-hidden border border-border-default bg-border-default sm:grid-cols-3" role="radiogroup" aria-label="{label} decision">
		{#each CHOICES as c (c.id)}
			<button
				type="button"
				role="radio"
				aria-checked={choice === c.id}
				{disabled}
				onclick={() => ((choice = c.id), (errors = {}))}
				class="px-4 py-3 text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25
					{choice === c.id ? (c.id === 'rejected' ? 'bg-status-absent-bg text-status-absent-text' : c.id === 'dues' ? 'bg-status-late-bg text-status-late-text' : 'bg-status-present-bg text-status-present-text') : 'bg-surface text-text-secondary hover:bg-inset'}"
			>
				{c.text}
			</button>
		{/each}
	</div>

	{#if choice === 'dues' && !hideAmount}
		<Input label="Dues amount (৳)" type="number" min="1" required bind:value={amount} error={errors.amount} />
	{/if}
	{#if choice !== 'cleared'}
		<Textarea label={choice === 'rejected' ? 'Why is it rejected?' : 'Comment on the dues'} required rows={3} bind:value={comment} error={errors.comment} />
	{/if}

	{#if errors.blocker}<p class="text-xs font-medium text-status-absent" role="alert">{errors.blocker}</p>{/if}
	<!-- Releasing as Rejected asks in place first (P7) -->
	<DecisionBar actions={[{ label: `Release ${label}`, run: release, disabled, danger: choice === 'rejected', confirm: choice === 'rejected' ? `Release ${label} as rejected?` : undefined }]} />
</div>
