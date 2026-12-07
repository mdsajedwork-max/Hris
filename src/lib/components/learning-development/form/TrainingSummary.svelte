<!-- Left panel of the form, as the exit form's summary: live key figures of the training being built -->
<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { BookOpen01Icon, Clock01Icon, UserGroupIcon, UserIcon } from '@hugeicons/core-free-icons';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';

	let { form }: { form: TrainingForm } = $props();
	const d = $derived(form.draft);

	const rows = $derived.by(() => {
		const hours = d.kind === 'ilt' ? (d.sessionCount || 0) * (d.sessionHours || 0) : d.durationHours || 0;
		const enrolled = form.existing?.participants.length ?? 0;
		const people = form.mode === 'add' ? `${enrolled} in · ${form.people.length} new` : form.steps.includes('people') ? `${form.people.length}` : `${enrolled} enrolled`;
		return [
			{ icon: BookOpen01Icon, label: d.code || 'Code', value: d.kind ? KIND_LABEL[d.kind] : 'Choose the kind' },
			{ icon: Clock01Icon, label: 'Training hours', value: `${hours} h` },
			{ icon: UserIcon, label: 'Trainer', value: store.trainerInfo(d.trainer ?? undefined)?.name ?? 'Not chosen' },
			{ icon: UserGroupIcon, label: 'People', value: people }
		];
	});
</script>

<AmberPanel title={form.mode === 'add' ? 'Adding people' : form.existing ? 'Editing' : 'New training'} sub="Updates as you fill in the form." footer="A draft can be finished later. Publishing needs every step done.">
	{#each rows as row (row.label)}
		<div class="flex gap-3">
			<HugeiconsIcon icon={row.icon} size={18} class="mt-0.5 shrink-0 text-status-late-text" />
			<div>
				<p class="text-xs text-text-secondary">{row.label}</p>
				<p class="text-sm font-semibold text-text-primary">{row.value}</p>
			</div>
		</div>
	{/each}
</AmberPanel>
