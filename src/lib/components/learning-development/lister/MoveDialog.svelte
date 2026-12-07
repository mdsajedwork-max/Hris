<!-- Move one course or training to another type of the course lister's draft, searchable by path (course-lister-review-publish; types only since course-lister-type-required) -->
<script lang="ts">
	import { Modal } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import type { Training } from '$lib/data/learning-development/training/types';

	let { course, onclose }: { course: Training | null; onclose: () => void } = $props();

	let q = $state('');
	const targets = $derived(
		store.folders.flatMap((c) => c.subs.flatMap((s) => s.types.map((t) => ({ cat: c.id, sub: s.id, type: t.id, label: `${c.name} / ${s.name} / ${t.name}` }))))
	);
	const shown = $derived(targets.filter((f) => !q.trim() || f.label.toLowerCase().includes(q.trim().toLowerCase())));
	const at = $derived(course && store.placementOf(course));

	function move(f: (typeof targets)[number]) {
		if (course) store.assignTo([course.id], f.cat, f.sub, f.type);
		onclose();
	}
</script>

<Modal bind:open={() => !!course, (v) => !v && ((q = ''), onclose())} title="Move {course?.title ?? 'course'}" subtitle="Pick the type it should sit in." maxWidth="lg" reveal="dots">
	<input class="{FIELD} w-full" placeholder="Search folders" aria-label="Search folders" bind:value={q} />
	<ul class="mt-3 max-h-[50vh] divide-y divide-border-subtle overflow-y-auto">
		{#each shown as f (f.type)}
			{@const here = at?.typeId === f.type}
			<li>
				<button type="button" class="flex w-full items-center gap-2 py-2 text-left text-sm hover:text-primary disabled:cursor-default disabled:hover:text-text-muted" disabled={here} onclick={() => move(f)}>
					<span class="min-w-0 flex-1 truncate {here ? 'text-text-muted' : 'text-text-primary'}">{f.label}</span>
					{#if here}<span class="text-xs text-text-muted">Now here</span>{/if}
				</button>
			</li>
		{:else}
			<li class="py-6 text-center text-sm text-text-muted">{targets.length ? 'No matches.' : 'No types yet. Add a type to a subject first.'}</li>
		{/each}
	</ul>
</Modal>
