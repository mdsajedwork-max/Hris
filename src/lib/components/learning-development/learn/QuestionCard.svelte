<!-- One question for a learner to answer (single, multi or true/false). With `reveal`, it shows what was right and wrong. -->
<script lang="ts">
	import { Check, X } from '@lucide/svelte';
	import type { Question } from '$lib/data/learning-development/training/types';

	interface Props {
		q: Question;
		n: number;
		picked?: string[];
		reveal?: boolean;
		disabled?: boolean;
		/** Called with the new picks (for callers that keep answers in a store rather than binding) */
		onpick?: (picked: string[]) => void;
	}
	let { q, n, picked = $bindable([]), reveal = false, disabled = false, onpick }: Props = $props();

	const multi = $derived(q.type === 'multi');
	function toggle(id: string) {
		if (disabled || reveal) return;
		picked = multi ? (picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]) : [id];
		onpick?.(picked);
	}
</script>

<fieldset class="space-y-2">
	<legend class="text-sm font-semibold text-text-primary">
		<span class="text-text-muted">{n}.</span>
		{q.text}
		<span class="ml-1 text-[11px] font-normal text-text-muted">{q.marks} mark{q.marks === 1 ? '' : 's'}{multi ? ' · choose every correct answer' : ''}</span>
	</legend>
	{#each q.options as o (o.id)}
		{@const on = picked.includes(o.id)}
		{@const right = q.correct.includes(o.id)}
		<label
			class="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors
				{reveal && right ? 'border-status-present-text bg-status-present-bg' : reveal && on ? 'border-status-absent-text bg-status-absent-bg' : on ? 'border-primary bg-primary-soft' : 'border-border-default hover:bg-inset'}
				{disabled || reveal ? 'cursor-default' : ''}"
		>
			<input type={multi ? 'checkbox' : 'radio'} name="q-{q.id}" class="accent-[var(--primary)]" checked={on} disabled={disabled || reveal} onchange={() => toggle(o.id)} />
			<span class="flex-1 text-text-primary">{o.text}</span>
			{#if reveal && right}<Check class="h-4 w-4 text-status-present-text" aria-label="Correct answer" />{:else if reveal && on}<X class="h-4 w-4 text-status-absent-text" aria-label="Your answer, wrong" />{/if}
		</label>
	{/each}
</fieldset>
