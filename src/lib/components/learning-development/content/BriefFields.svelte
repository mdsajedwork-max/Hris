<!-- An assignment's brief in the lesson editor (ld-lesson-types-followups): instructions, how to answer, marks and pass marks -->
<script lang="ts">
	import { Input, RadioGroup, Textarea } from '$lib/components/ui';
	import type { Brief } from '$lib/data/learning-development/training/types';

	let { brief = $bindable(), error = '' }: { brief: Brief; error?: string } = $props();
</script>

<div class="space-y-3">
	<Textarea label="Instructions" rows={4} bind:value={brief.instructions} {error} helperText="What the learner has to do and hand in" />
	<RadioGroup
		label="The learner answers with"
		options={[
			{ value: 'file', label: 'A file' },
			{ value: 'text', label: 'Text' },
			{ value: 'both', label: 'Text and/or files' }
		]}
		bind:value={() => brief.answer, (v) => (brief.answer = v as Brief['answer'])}
	/>
	<div class="grid gap-3 sm:grid-cols-2">
		<Input label="Total marks" type="number" min="1" bind:value={() => brief.marks, (v) => (brief.marks = Math.max(1, Number(v) || 1))} />
		<Input label="Pass marks" type="number" min="0" bind:value={() => brief.passMarks, (v) => (brief.passMarks = Math.max(0, Number(v) || 0))} />
	</div>
</div>
