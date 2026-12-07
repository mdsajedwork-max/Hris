<!-- One question: type, text, options with the correct answer(s) marked, and marks -->
<script lang="ts">
	import { ArrowDown, ArrowUp, Plus, Trash2, X } from '@lucide/svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { retype, uid } from '$lib/data/learning-development/training/content';
	import type { Question, QuestionType } from '$lib/data/learning-development/training/types';

	interface Props {
		q: Question;
		n: number;
		errors?: Record<string, string>;
		onmove: (d: -1 | 1) => void;
		ondelete: () => void;
		first: boolean;
		last: boolean;
	}
	let { q = $bindable(), n, errors = {}, onmove, ondelete, first, last }: Props = $props();

	const TYPES: { id: QuestionType; label: string }[] = [
		{ id: 'single', label: 'Single choice' },
		{ id: 'multi', label: 'Multiple choice' },
		{ id: 'truefalse', label: 'True / false' }
	];
	const icon = 'flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-text-primary disabled:opacity-30';

	function mark(id: string, on: boolean) {
		q.correct = q.type === 'multi' ? (on ? [...q.correct, id] : q.correct.filter((c) => c !== id)) : on ? [id] : [];
	}

	function removeOption(id: string) {
		q.options = q.options.filter((o) => o.id !== id);
		q.correct = q.correct.filter((c) => c !== id);
	}
</script>

<div class="space-y-3 bg-surface px-5 py-4">
	<div class="flex flex-wrap items-center gap-2">
		<span class="text-sm font-bold text-text-muted">{n}</span>
		<select class="{FIELD} h-9" value={q.type} onchange={(e) => (q = retype(q, e.currentTarget.value as QuestionType))} aria-label="Question type">
			{#each TYPES as t (t.id)}<option value={t.id}>{t.label}</option>{/each}
		</select>
		<label class="flex items-center gap-1.5 text-xs text-text-secondary">
			Marks <input class="{FIELD} h-9 w-16 text-right" type="number" min="1" step="1" bind:value={q.marks} />
		</label>
		<div class="ml-auto flex gap-1">
			<button type="button" class={icon} disabled={first} onclick={() => onmove(-1)} aria-label="Move question up"><ArrowUp class="h-4 w-4" /></button>
			<button type="button" class={icon} disabled={last} onclick={() => onmove(1)} aria-label="Move question down"><ArrowDown class="h-4 w-4" /></button>
			<button type="button" class="{icon} hover:text-status-absent" onclick={ondelete} aria-label="Delete question"><Trash2 class="h-4 w-4" /></button>
		</div>
	</div>
	{#if errors.marks}<p class="text-xs font-medium text-status-absent">{errors.marks}</p>{/if}

	<textarea class="{FIELD} h-auto w-full py-2" rows="2" placeholder="Question" aria-label="Question {n}" bind:value={q.text}></textarea>
	{#if errors.text}<p class="text-xs font-medium text-status-absent">{errors.text}</p>{/if}

	<ul class="space-y-2" aria-label="Options">
		{#each q.options as o, i (o.id)}
			<li class="flex items-center gap-2">
				<input
					type={q.type === 'multi' ? 'checkbox' : 'radio'}
					name="correct-{q.id}"
					class="h-4 w-4 accent-primary"
					checked={q.correct.includes(o.id)}
					onchange={(e) => mark(o.id, e.currentTarget.checked)}
					aria-label="Option {i + 1} is correct"
				/>
				{#if q.type === 'truefalse'}
					<span class="text-sm text-text-primary">{o.text}</span>
				{:else}
					<input class="{FIELD} h-9 flex-1" placeholder="Option {i + 1}" bind:value={o.text} />
					<button type="button" class={icon} disabled={q.options.length <= 2} onclick={() => removeOption(o.id)} aria-label="Remove option {i + 1}"><X class="h-4 w-4" /></button>
				{/if}
			</li>
		{/each}
	</ul>
	{#if q.type !== 'truefalse' && q.options.length < 6}
		<button type="button" class="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline" onclick={() => (q.options = [...q.options, { id: uid('o'), text: '' }])}><Plus class="h-3.5 w-3.5" /> Add option</button>
	{/if}
	<p class="text-[11px] text-text-muted">{q.type === 'multi' ? 'Tick every correct answer.' : 'Select the correct answer.'}</p>
	{#if errors.options}<p class="text-xs font-medium text-status-absent">{errors.options}</p>{/if}
	{#if errors.correct}<p class="text-xs font-medium text-status-absent">{errors.correct}</p>{/if}
</div>
