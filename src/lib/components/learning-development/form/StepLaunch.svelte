<!-- Step 4: one summary card before saving -->
<script lang="ts">
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';

	let { form }: { form: TrainingForm } = $props();
	const d = $derived(form.draft);
	const trainer = $derived(store.trainerInfo(d.trainer ?? undefined));
	const n = $derived(form.people.length);
	const live = $derived(!form.steps.includes('people'));
	const errorCount = $derived(Object.keys(form.errors).length);
	const plural = (k: number) => `${k} ${k === 1 ? 'person' : 'people'}`;

	const peopleLine = $derived(
		form.mode === 'add'
			? `${plural(n)} will be added and get the enrollment email`
			: live
				? `${plural(form.existing?.participants.length ?? 0)} enrolled · use Add people for more`
				: n
					? `${plural(n)} will get the enrollment email`
					: d.mandatory
						? 'Nobody picked yet; a mandatory training needs people to publish'
						: 'Nobody picked; people can ask to enroll themselves'
	);
</script>

<div class="max-w-3xl space-y-4">
	{#if form.errors.content}
		<!-- An e-learning course needs its content before it goes live -->
		<div class="rounded-lg bg-status-absent-bg px-4 py-3 text-sm text-status-absent-text" role="alert">
			<p class="font-medium">{form.errors.content}.</p>
			{#if form.existing}
				<a href="/learning-development/create-plan-training/create?edit={form.existing.id}&step=content" class="mt-1 inline-block font-semibold underline">Edit content</a>
			{:else}
				<p class="mt-1">Save it as a draft; the editor then opens on Content to add the modules and lessons.</p>
			{/if}
		</div>
	{:else if errorCount}
		<p class="rounded-lg bg-status-absent-bg px-4 py-3 text-sm font-medium text-status-absent-text" role="alert">{errorCount} field{errorCount === 1 ? '' : 's'} still need attention.</p>
	{/if}

	<div class="rounded-xl border border-border-default p-6">
		<p class="text-[11px] text-text-muted">{d.code} · {d.kind ? KIND_LABEL[d.kind] : '—'} · {d.mandatory ? 'Mandatory' : 'Optional'}{d.audience.startDate && d.audience.endDate ? ` · ${formatDate(d.audience.startDate)} to ${formatDate(d.audience.endDate)}` : ''}</p>
		<p class="mt-1 text-lg font-bold text-text-primary">{d.title || 'Untitled'}</p>
		<CellGrid as="dl" cols="sm:grid-cols-2" class="mt-5">
			<div class="bg-surface p-4">
				<dt class="text-xs text-text-muted">Trainer</dt>
				<dd class="mt-0.5 text-sm font-semibold text-text-primary">{trainer?.name ?? 'Not chosen'}</dd>
				{#if trainer}<dd class="text-[11px] text-text-muted">{trainer.sub}</dd>{/if}
			</div>
			<div class="bg-surface p-4">
				<dt class="text-xs text-text-muted">People</dt>
				<dd class="mt-0.5 text-sm font-semibold text-text-primary">{peopleLine}</dd>
			</div>
		</CellGrid>
	</div>
</div>
