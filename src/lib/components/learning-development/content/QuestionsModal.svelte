<!-- Edit a list of questions: a module quiz (with pass mark) or the course's final assessment bank -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Plus } from '@lucide/svelte';
	import { Button, Input, Modal } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { blankQuestion, questionErrors } from '$lib/data/learning-development/training/content';
	import type { Question } from '$lib/data/learning-development/training/types';
	import QuestionEditor from './QuestionEditor.svelte';

	interface Props {
		title: string;
		subtitle?: string;
		questions: Question[];
		/** Module quiz only */
		passPct?: number;
		/** Final bank: how many the course rule asks for */
		required?: number;
		onsave: (questions: Question[], passPct?: number) => void;
		onclose: () => void;
	}
	let { title, subtitle, questions, passPct, required = 0, onsave, onclose }: Props = $props();

	// The modal works on a copy taken when it opens
	let list = $state<Question[]>(untrack(() => JSON.parse(JSON.stringify(questions))));
	let pass = $state(untrack(() => passPct ?? 60));
	let errors = $state<Record<string, Record<string, string>>>({});
	let passError = $state('');
	let open = $state(true);

	function move(i: number, d: -1 | 1) {
		const j = i + d;
		[list[i], list[j]] = [list[j], list[i]];
	}

	function save() {
		errors = Object.fromEntries(list.map((q) => [q.id, questionErrors(q)]).filter(([, e]) => Object.keys(e).length));
		passError = passPct !== undefined && !(pass >= 1 && pass <= 100) ? 'Between 1 and 100' : '';
		if (Object.keys(errors).length || passError) return;
		onsave($state.snapshot(list) as Question[], passPct !== undefined ? pass : undefined);
		open = false;
	}

	const bad = $derived(Object.keys(errors).length);
</script>

<!-- Builds itself from dots; the parent unmounts it only after the dissolve (onclosed) -->
<Modal bind:open {title} {subtitle} maxWidth="xl" closeOnClickOutside={false} reveal="dots" onclosed={onclose}>
	<div class="space-y-4">
		<div class="flex flex-wrap items-end justify-between gap-3">
			<p class="text-sm text-text-secondary">
				<span class="text-lg font-bold text-text-primary">{list.length}</span>
				{#if required}of {required} questions the course rule asks for{:else}question{list.length === 1 ? '' : 's'}{/if}
			</p>
			{#if passPct !== undefined}
				<div class="w-32"><Input label="Pass mark (%)" type="number" min="1" max="100" bind:value={pass} error={passError} /></div>
			{/if}
		</div>

		{#if list.length}
			<CellGrid cols="grid-cols-1">
				{#each list as q, i (q.id)}
					<QuestionEditor bind:q={list[i]} n={i + 1} errors={errors[q.id]} first={i === 0} last={i === list.length - 1} onmove={(d) => move(i, d)} ondelete={() => (list = list.filter((x) => x.id !== q.id))} />
				{/each}
			</CellGrid>
		{:else}
			<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No questions yet.</p>
		{/if}

		<Button variant="soft" size="sm" onclick={() => (list = [...list, blankQuestion()])}>
			{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
			Add question
		</Button>
		{#if bad}<p class="text-xs font-medium text-status-absent" role="alert">{bad} question{bad === 1 ? '' : 's'} need fixing.</p>{/if}
	</div>

	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button variant="outline" size="sm" onclick={() => (open = false)}>Cancel</Button>
			<Button size="sm" onclick={save}>Save questions</Button>
		</div>
	{/snippet}
</Modal>
