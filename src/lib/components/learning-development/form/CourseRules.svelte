<!-- Course section (e-learning): assessment rules, shown only when a pre- or final assessment is required (FR-4.1) -->
<script lang="ts">
	import { Input, Select, Toggle } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';

	let { form }: { form: TrainingForm } = $props();
	const a = $derived(form.draft.assessment);
	const e = $derived(form.errors);
</script>

	<div class="space-y-6">
		<div class="grid gap-4 md:grid-cols-3">
			<Select
				label="Assessment type"
				options={[
					{ value: 'all-lessons', label: 'On completion of all lessons' },
					{ value: 'per-module', label: 'After each module' }
				]}
				bind:value={a.type}
			/>
			<Input label="Number of questions" type="number" min="1" step="1" required bind:value={a.questions} error={e['assessment.questions']} />
			<Input label="Full mark" type="number" min="1" required bind:value={a.fullMark} error={e['assessment.fullMark']} />
			<Input label="Pass mark (%)" type="number" min="1" max="100" required bind:value={a.passPct} error={e['assessment.passPct']} />
			<Input label="Time limit (minutes)" type="number" min="1" required bind:value={a.minutes} error={e['assessment.minutes']} />
			<Input label="Maximum attempts" type="number" min="1" step="1" required bind:value={a.maxAttempts} error={e['assessment.maxAttempts']} />
		</div>
		<CellGrid cols="md:grid-cols-2">
			<Toggle label="Extra attempts on request" helperText="Learners may ask for more attempts after the last one." bind:checked={a.extraAttempts} class="bg-surface px-5 py-4" />
			<Toggle label="Show correct answers" helperText="After the learner submits." bind:checked={a.showAnswers} class="bg-surface px-5 py-4" />
			<Toggle label="Verify results before release" helperText="Final scores wait for an L&D check; certificate and points follow it." bind:checked={() => !!a.verifyResults, (v) => (a.verifyResults = v)} class="bg-surface px-5 py-4" />
		</CellGrid>
	</div>
