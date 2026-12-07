<!-- What publishing the course lister's draft will change, with the checks; a course in no folder blocks it (course-lister-review-publish) -->
<script lang="ts">
	import { Button, Modal } from '$lib/components/ui';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import type { Checks } from '$lib/data/learning-development/training/catalogueDraft';

	let { open = $bindable(false), list, found }: { open: boolean; list: string[]; found: Checks } = $props();

	let err = $state('');
	const titles = (ids: string[]) => ids.map((id) => store.byId(id)?.title ?? id);
	/** Courses in no folder, or not in a type, block publishing (course-lister-type-required) */
	const blocking = $derived([...found.noFolder, ...found.noType]);
	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
	const warnings = $derived(
		[
			found.empty.length && `${plural(found.empty.length, 'subject or type', 'subjects or types')} with no courses`,
			found.unpublished.length && `${plural(found.unpublished.length, 'course')} not published yet, so learners won't see them`,
			found.hiddenBy.length && `${plural(found.hiddenBy.length, 'course')} hidden by a folder that is off`
		].filter((w): w is string => !!w)
	);

	function publish() {
		err = store.publishCatalogue() ?? '';
		if (!err) open = false;
	}
</script>

<Modal bind:open title="Publish {plural(list.length, 'change')}" subtitle="Learners and every other screen see the catalogue as it is here once you publish." maxWidth="xl" reveal="dots" onclose={() => (err = '')}>
	<div class="max-h-[55vh] space-y-5 overflow-y-auto">
		{#if blocking.length}
			<div class="rounded-lg bg-status-absent-bg px-3 py-2" role="alert">
				<p class="text-sm font-semibold text-status-absent-text">Place these in a type first</p>
				<ul class="mt-1 max-h-40 list-disc overflow-y-auto pl-5 text-sm text-text-primary">
					{#each titles(blocking) as t, i (i)}<li>{t}</li>{/each}
				</ul>
			</div>
		{/if}
		<div>
			<p class="text-xs font-semibold text-text-muted">Changes</p>
			<ul class="mt-1 divide-y divide-border-subtle text-sm text-text-primary">
				{#each list as c (c)}<li class="py-1.5">{c}</li>{/each}
			</ul>
		</div>
		{#if warnings.length}
			<div>
				<p class="text-xs font-semibold text-text-muted">Worth a look (does not stop publishing)</p>
				<ul class="mt-1 list-disc pl-5 text-sm text-status-late">
					{#each warnings as w (w)}<li>{w}</li>{/each}
				</ul>
			</div>
		{/if}
		{#if err}<p class="text-xs font-medium text-status-absent" role="alert">{err}</p>{/if}
	</div>
	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button variant="outline" size="sm" onclick={() => (open = false)}>Cancel</Button>
			<Button size="sm" disabled={!!blocking.length} onclick={publish}>Publish changes</Button>
		</div>
	{/snippet}
</Modal>
