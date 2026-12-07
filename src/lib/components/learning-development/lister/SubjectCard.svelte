<!-- One subject on the course lister's map: its types as plain lines and, in the Folders + courses view, every course by title (course-lister-review-publish) -->
<script lang="ts">
	import { Users } from '@lucide/svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import type { Category, CourseType, SubCategory, Training } from '$lib/data/learning-development/training/types';
	import type { Sel } from '../FolderContents.svelte';
	import { kindCount } from '$lib/data/learning-development/training/catalogueDraft';

	let {
		cat,
		sub,
		withCourses,
		coursesIn,
		showType,
		keep,
		empty,
		onopen
	}: {
		cat: Category;
		sub: SubCategory;
		withCourses: boolean;
		/** Courses right in a subject (no type), or in a type */
		coursesIn: (id: string) => Training[];
		showType: (t: CourseType) => boolean;
		keep: (t: Training) => boolean;
		empty: Set<string>;
		onopen: (s: Sel) => void;
	} = $props();

	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
	const live = (t: Training) => t.status === 'published';
	const types = $derived(sub.types.filter(showType));
	const n = $derived(store.useOf(sub.id));
	const tag = 'rounded-md px-1.5 py-0.5 text-[11px] font-semibold';
</script>

{#snippet marks(f: { id: string; active: boolean; seenBy?: unknown })}
	{#if f.seenBy}<Users class="h-3.5 w-3.5 shrink-0 text-text-muted" role="img" aria-label="Limited who can see" />{/if}
	{#if !f.active}<span class="{tag} bg-inset text-text-muted">Hidden</span>{/if}
	{#if empty.has(f.id)}<span class="{tag} bg-status-late-bg text-status-late-text">Empty</span>{/if}
{/snippet}

{#snippet list(items: Training[], loose = false)}
	{#if withCourses && items.some(keep)}
		<ul class="space-y-1 py-1 pl-3">
			{#each items.filter(keep) as t (t.id)}
				<li class="flex items-center gap-2 text-xs text-text-secondary">
					<span class="h-1.5 w-1.5 shrink-0 rounded-full {live(t) ? 'bg-status-present' : 'bg-status-late'}" aria-hidden="true"></span>
					<span class="min-w-0 flex-1 truncate">{t.title}</span>
					{#if loose}<span class="shrink-0 text-[11px] font-semibold text-status-absent-text">Not in a type</span>{:else if !live(t)}<span class="shrink-0 text-[11px] text-status-late-text">Not published</span>{/if}
				</li>
			{/each}
		</ul>
	{/if}
{/snippet}

<div class="flex flex-col rounded-xl border border-border-default bg-surface transition-colors hover:border-primary/40 {sub.active ? '' : 'opacity-70'}">
	<button type="button" class="flex items-start gap-3 rounded-xl px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => onopen({ cat: cat.id, sub: sub.id })}>
		<span class="min-w-0 flex-1">
			<span class="flex items-center gap-1.5">
				<span class="truncate text-sm font-semibold text-text-primary">{sub.name}</span>
				{@render marks(sub)}
			</span>
			<span class="block text-xs text-text-muted">{sub.types.length ? plural(sub.types.length, 'type') : 'No types'}</span>
		</span>
		<span class="shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums {n ? 'bg-primary-soft text-primary' : 'bg-inset text-text-muted'}" title={kindCount(store.inFolder(sub.id))}>{n}</span>
	</button>

	{#if types.length || (withCourses && coursesIn(sub.id).some(keep))}
		<div class="border-t border-border-subtle px-2 py-2">
			<div class="px-2">{@render list(coursesIn(sub.id), true)}</div>
			{#each types as t (t.id)}
				<button type="button" class="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-text-secondary outline-none hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25 {t.active ? '' : 'opacity-70'}" onclick={() => onopen({ cat: cat.id, sub: sub.id, type: t.id })}>
					<span class="h-1 w-1 shrink-0 rounded-full bg-text-muted/60" aria-hidden="true"></span>
					<span class="min-w-0 flex-1 truncate">{t.name}</span>
					{@render marks(t)}
					<span class="text-xs tabular-nums text-text-muted" title={kindCount(store.inFolder(t.id))}>{store.useOf(t.id)}</span>
				</button>
				<div class="pl-3">{@render list(coursesIn(t.id))}</div>
			{/each}
		</div>
	{/if}
</div>
