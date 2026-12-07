<!-- Editor step: the course's content (ld-course-editor), the former Course Builder module editor. Saves as it changes. -->
<script lang="ts">
	import { CheckCircle2, AlertTriangle } from '@lucide/svelte';
	import ModuleList from '../content/ModuleList.svelte';
	import { contentErrors } from '$lib/data/learning-development/training/content';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import type { ElearningCourse } from '$lib/data/learning-development/training/types';

	let { id }: { id: string } = $props();

	// Read live from the store: module edits save straight away
	const course = $derived(store.byId(id) as ElearningCourse | undefined);
	const missing = $derived(course ? contentErrors(course).filter((m) => !/question/i.test(m)) : []);
</script>

{#if course}
	<div class="space-y-4">
		{#if missing.length}
			<ul class="space-y-1 rounded-lg bg-status-late-bg px-4 py-3 text-sm text-status-late-text">
				{#each missing as m (m)}<li class="flex items-center gap-2"><AlertTriangle class="h-4 w-4 shrink-0" />{m}</li>{/each}
			</ul>
		{:else}
			<p class="flex items-center gap-2 rounded-lg bg-status-present-bg px-4 py-3 text-sm text-status-present-text"><CheckCircle2 class="h-4 w-4" />The modules and lessons are ready. Learners see them in this order.</p>
		{/if}
		<ModuleList {course} />
	</div>
{/if}
