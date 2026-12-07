<script lang="ts">
	import { Plus, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import type { Topic } from '$lib/data/appraisalMockData';
	import { newTopicId, weightTotal } from '$lib/appraisal/topics';
	import { inputClass, textareaClass } from '../styles';

	interface Props {
		topics: Topic[];
		idPrefix: string;
		/** Show errors after the first save attempt */
		showErrors?: boolean;
	}

	let { topics = $bindable(), idPrefix, showErrors = false }: Props = $props();

	const total = $derived(weightTotal(topics));
	const badWeight = (w: number) => !Number.isInteger(w) || w < 0 || w > 100;

	function add() {
		topics.push({ id: newTopicId(), title: '', description: '', weight: Math.max(0, 100 - total) });
	}

	function remove(id: string) {
		topics = topics.filter((t) => t.id !== id);
	}
</script>

<div class="space-y-3">
	<ul class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default">
		{#each topics as t, i (t.id)}
			{@const titleErr = showErrors && !t.title.trim()}
			{@const weightErr = badWeight(t.weight)}
			<li class="bg-surface p-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_110px_36px] items-start">
				<div class="space-y-2 min-w-0">
					<input
						id="{idPrefix}-title-{t.id}"
						bind:value={t.title}
						aria-label="Topic {i + 1} title"
						aria-invalid={titleErr}
						placeholder="Topic title"
						class="{inputClass(titleErr)} h-9 font-semibold"
					/>
					<textarea
						bind:value={t.description}
						aria-label="Topic {i + 1} description"
						placeholder="What is measured"
						class="{textareaClass()} min-h-[60px] text-xs"
					></textarea>
				</div>
				<div>
					<div class="relative flex items-center">
						<input
							type="number"
							min="0"
							max="100"
							step="1"
							bind:value={t.weight}
							aria-label="Topic {i + 1} weight"
							aria-invalid={weightErr}
							class="{inputClass(weightErr)} h-9 pr-8"
						/>
						<span class="absolute right-3 text-sm text-text-muted pointer-events-none">%</span>
					</div>
					{#if weightErr}<p class="mt-1 text-[11px] text-status-absent font-medium">0–100, whole</p>{/if}
				</div>
				<button
					type="button"
					onclick={() => remove(t.id)}
					aria-label="Remove topic {i + 1}"
					class="w-9 h-9 rounded-lg flex items-center justify-center text-status-absent hover:bg-status-absent-bg transition-colors cursor-pointer"
				>
					<Trash2 class="w-4 h-4" />
				</button>
			</li>
		{/each}
	</ul>

	<div class="flex items-center justify-between gap-3">
		<Button size="sm" variant="outline" onclick={add}>
			{#snippet leadingIcon()}<Plus class="w-4 h-4" />{/snippet}
			Add topic
		</Button>
		<p class="text-sm font-semibold {total === 100 ? 'text-status-present-text' : 'text-status-absent-text'}" aria-live="polite">
			Weights: {total}% of 100%
		</p>
	</div>
	{#if showErrors && topics.length === 0}
		<p class="text-xs text-status-absent font-medium">Add at least one topic.</p>
	{/if}
</div>
