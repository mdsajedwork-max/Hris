<script lang="ts">
	import { Button, Textarea } from '$lib/components/ui';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { STAGES } from '$lib/data/self-exit/stages';
	import { ago } from '$lib/data/self-exit/format';

	let { index }: { index: number } = $props();

	let draft = $state('');
	const thread = $derived(x.current?.comments.filter((c) => c.stage === index) ?? []);

	function send() {
		x.addComment(draft, index);
		draft = '';
	}
</script>

<div>
	<h3 class="text-sm font-bold text-text-primary">Comments on {STAGES[index].label}</h3>
	{#if thread.length}
		<ul class="mt-3 space-y-3">
			{#each thread as c (c.id)}
				<li class="border-l-2 py-0.5 pl-4 {c.mine ? 'border-primary' : 'border-border-default'}">
					<p class="text-xs text-text-muted">{c.by} · {ago(c.at)}</p>
					<p class="mt-0.5 text-sm text-text-primary">{c.text}</p>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-1 text-xs text-text-muted">No comments on this stage yet.</p>
	{/if}

	{#if !x.current?.closed}
		<div class="mt-4 space-y-2">
			<Textarea rows={2} placeholder="Write a reply or a question" aria-label="Comment" bind:value={draft} />
			<Button size="sm" variant="outline" disabled={!draft.trim()} onclick={send}>Send</Button>
		</div>
	{/if}
</div>
