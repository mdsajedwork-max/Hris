<!-- Step 1: every course field on one page, in plain sections -->
<script lang="ts">
	import { needsAssessment } from '$lib/data/learning-development/training/draft';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import CourseBasics from './CourseBasics.svelte';
	import CourseDetails from './CourseDetails.svelte';
	import CourseRules from './CourseRules.svelte';
	import CourseSessions from './CourseSessions.svelte';

	let { form }: { form: TrainingForm } = $props();
	const d = $derived(form.draft);
	const H = 'mb-4 text-sm font-bold text-text-primary';
</script>

<div class="space-y-10">
	<section><CourseBasics {form} /></section>

	{#if d.kind}
		<section class="border-t border-border-default pt-8">
			<h3 class={H}>{d.kind === 'ilt' ? 'The training' : 'The course'}</h3>
			<CourseDetails {form} />
		</section>

		{#if d.kind === 'ilt'}
			<section class="border-t border-border-default pt-8">
				<h3 class={H}>Sessions</h3>
				<CourseSessions {form} />
			</section>
		{:else if needsAssessment(d)}
			<section class="border-t border-border-default pt-8">
				<h3 class={H}>Assessment rules</h3>
				<CourseRules {form} />
			</section>
		{/if}
	{/if}
</div>
