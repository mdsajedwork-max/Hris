<!-- Course feedback in the player (FR-1.5; design D5): 1 to 5 stars and a comment -->
<script lang="ts">
	import { Star } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';

	let { trainingId, personId, required }: { trainingId: string; personId: string; required: boolean } = $props();

	const given = $derived(progressStore.get(trainingId, personId).feedback);
	let rating = $state(0);
	let comment = $state('');
	let editing = $state(false);
	let hover = $state(0);

	function start() {
		rating = given?.rating ?? 0;
		comment = given?.comment ?? '';
		editing = true;
	}
	function save() {
		progressStore.giveFeedback(trainingId, personId, rating, comment);
		editing = false;
	}
</script>

{#if given && !editing}
	<div class="space-y-2 rounded-lg border border-border-default p-4">
		<p class="text-sm font-semibold text-text-primary">Thanks for your feedback</p>
		<p class="flex gap-0.5" aria-label="{given.rating} of 5 stars">
			{#each [1, 2, 3, 4, 5] as s (s)}<Star class="h-5 w-5 {s <= given.rating ? 'fill-amber-400 text-amber-400' : 'text-text-muted'}" />{/each}
		</p>
		{#if given.comment}<p class="text-sm text-text-secondary">“{given.comment}”</p>{/if}
		<Button variant="outline" size="sm" onclick={start}>Change</Button>
	</div>
{:else}
	<div class="space-y-4">
		<p class="text-sm text-text-secondary">{required ? 'Rate this course to complete it.' : 'How was this course? Your rating helps others choose.'}</p>
		<div class="flex gap-1" role="radiogroup" aria-label="Rating">
			{#each [1, 2, 3, 4, 5] as s (s)}
				<button
					type="button"
					role="radio"
					aria-checked={rating === s}
					aria-label="{s} star{s === 1 ? '' : 's'}"
					class="rounded p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-primary/25"
					onmouseenter={() => (hover = s)}
					onmouseleave={() => (hover = 0)}
					onclick={() => (rating = s)}
				>
					<Star class="h-7 w-7 {s <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'text-text-muted'}" />
				</button>
			{/each}
		</div>
		<textarea class="{FIELD} h-auto w-full py-2" rows="3" placeholder="What worked, what could be better (optional)" aria-label="Comment" bind:value={comment}></textarea>
		<div class="flex gap-2">
			<Button size="sm" disabled={!rating} onclick={save}>Send feedback</Button>
			{#if editing}<Button variant="outline" size="sm" onclick={() => (editing = false)}>Cancel</Button>{/if}
		</div>
	</div>
{/if}
