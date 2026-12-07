<!-- Editor step: the final-test question bank (ld-course-editor), used for the pre-test and the final test. Saves on Save in the pop-up. -->
<script lang="ts">
	import { FileQuestion } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import QuestionsModal from '../content/QuestionsModal.svelte';
	import { requiredQuestions } from '$lib/data/learning-development/training/content';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import type { ElearningCourse } from '$lib/data/learning-development/training/types';

	let { id }: { id: string } = $props();

	const course = $derived(store.byId(id) as ElearningCourse | undefined);
	const need = $derived(course ? requiredQuestions(course) : 0);
	let open = $state(false);
</script>

{#if course}
	<div class="flex flex-wrap items-center gap-4 rounded-xl border border-border-default p-5">
		<span class="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-soft text-primary"><FileQuestion class="h-5 w-5" /></span>
		<div class="min-w-0 flex-1">
			<p class="text-sm font-semibold {need && course.content.finalBank.length < need ? 'text-status-late-text' : 'text-text-primary'}">
				{course.content.finalBank.length}{need ? ` of ${need}` : ''} questions
			</p>
			<p class="text-xs text-text-muted">{need ? `The course rules ask for ${need} questions; each attempt draws from this bank.` : 'No assessment is turned on in the course rules; questions here are used once one is.'}</p>
		</div>
		<Button variant="outline" size="sm" onclick={() => (open = true)}>Edit questions</Button>
	</div>
	{#if open}
		<QuestionsModal
			title="Final test · {course.title}"
			subtitle={need ? `The course rules ask for ${need} questions.` : 'Used when an assessment is turned on.'}
			questions={course.content.finalBank}
			required={need}
			onsave={(qs) => store.editContent(course.id, (c) => (c.finalBank = qs), `final assessment (${qs.length} questions)`)}
			onclose={() => (open = false)}
		/>
	{/if}
{/if}
