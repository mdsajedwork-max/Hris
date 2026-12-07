<!-- Course section: kind, title, code, category, mandatory or optional -->
<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { BookOpen01Icon, UserGroupIcon } from '@hugeicons/core-free-icons';
	import { Input, RadioGroup, Select } from '$lib/components/ui';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	let { form }: { form: TrainingForm } = $props();
	const d = $derived(form.draft);
	const e = $derived(form.errors);

	const KINDS = [
		{ id: 'elearning', icon: BookOpen01Icon, title: 'E-learning course', text: 'Self-paced online course, with optional assessments and a certificate.' },
		{ id: 'ilt', icon: UserGroupIcon, title: 'Instructor-led training', text: 'In-person sessions with a facilitator, on planned dates.' }
	] as const;

	// Inactive categories are not offered, except the one already chosen
	const categories = $derived(store.categories.filter((c) => c.active || c.id === d.categoryId).map((c) => ({ value: c.id, label: c.active ? c.name : `${c.name} (inactive)` })));
	const subs = $derived(
		(store.categories.find((c) => c.id === d.categoryId)?.subs ?? []).filter((s) => s.active || s.id === d.subCategoryId).map((s) => ({ value: s.id, label: s.active ? s.name : `${s.name} (inactive)` }))
	);
	// Courses and trainings live in a type of the sub-category (course-lister-type-required); live folders only
	const sub = $derived(store.categories.find((c) => c.id === d.categoryId)?.subs.find((s) => s.id === d.subCategoryId));
	const types = $derived((sub?.types ?? []).filter((t) => t.active || t.id === d.typeId).map((t) => ({ value: t.id, label: t.active ? t.name : `${t.name} (inactive)` })));
</script>

<div class="space-y-6">
	<div>
		<div class="grid gap-3 md:grid-cols-2" role="radiogroup" aria-label="Kind of training">
			{#each KINDS as k (k.id)}
				<button
					type="button"
					role="radio"
					aria-checked={d.kind === k.id}
					disabled={!!form.existing && d.kind !== k.id}
					onclick={() => form.setKind(k.id)}
					class="flex gap-3 rounded-xl border p-4 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 disabled:opacity-40 {d.kind === k.id ? 'border-primary bg-primary-soft' : 'border-border-default hover:bg-inset'}"
				>
					<HugeiconsIcon icon={k.icon} size={22} class="mt-0.5 shrink-0 {d.kind === k.id ? 'text-primary' : 'text-text-muted'}" />
					<span>
						<span class="block text-sm font-bold text-text-primary">{k.title}</span>
						<span class="mt-0.5 block text-xs text-text-secondary">{k.text}</span>
					</span>
				</button>
			{/each}
		</div>
		{#if e.kind}<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{e.kind}</p>{/if}
	</div>

	<div class="grid gap-4 md:grid-cols-[1fr_220px]">
		<Input label={d.kind === 'ilt' ? 'Training name' : 'Course title'} required bind:value={d.title} error={e.title} />
		<Input label="Code" required bind:value={d.code} error={e.code} helperText="Generated, you can change it" />
	</div>

	<div class="grid gap-4 md:grid-cols-3">
		<Select label="Category" required options={categories} bind:value={() => d.categoryId, (v) => form.setCategory(String(v))} error={e.categoryId} />
		<Select label="Sub-category" required options={subs} disabled={!d.categoryId} bind:value={() => d.subCategoryId, (v) => form.setSub(String(v))} error={e.subCategoryId} />
		<Select
			label="Type"
			required
			options={types}
			disabled={!types.length}
			bind:value={d.typeId}
			error={e.typeId}
			helperText={sub && !types.length ? 'Add a type to this sub-category in the Course & training lister first' : undefined}
		/>
	</div>

	<RadioGroup
		label="Assignment"
		options={[
			{ value: 'mandatory', label: 'Mandatory', description: 'Everyone it is assigned to must complete it.' },
			{ value: 'optional', label: 'Optional', description: 'Employees may take it if they wish.' }
		]}
		bind:value={() => (d.mandatory ? 'mandatory' : 'optional'), (v) => (d.mandatory = v === 'mandatory')}
	/>
</div>
