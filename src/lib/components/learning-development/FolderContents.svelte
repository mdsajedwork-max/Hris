<script lang="ts" module>
	/** The folder open in the course lister's edit panel: a category, a subject or a type. `add` opens its add-a-child field */
	export interface Sel {
		cat?: string;
		sub?: string;
		type?: string;
		add?: boolean;
	}
</script>

<!-- The course lister's edit panel body: the selected folder's name and controls, and its courses
	 with Add courses, Move and Remove. A course lives in exactly one folder: a subject, or a type inside it.
	 Everything here reads and writes the catalogue draft (course-lister-review-publish). -->
<script lang="ts">
	import { Pencil, Plus, Trash2 } from '@lucide/svelte';
	import { Button, Checkbox, Modal, Toggle } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL, STATUS_LABEL, type CourseSource, type SeenBy, type Training, type TrainingKind } from '$lib/data/learning-development/training/types';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { isEveryone, pathOf, reach, removedIds, summary, whoOf } from '$lib/data/learning-development/training/seenBy';
	import MoveDialog from './lister/MoveDialog.svelte';
	import { kindCount } from '$lib/data/learning-development/training/catalogueDraft';

	let { sel = $bindable({}) }: { sel: Sel } = $props();

	const cat = $derived(store.folders.find((c) => c.id === sel.cat));
	const sub = $derived(cat?.subs.find((s) => s.id === sel.sub));
	const type = $derived(sub?.types.find((t) => t.id === sel.type));
	const level = $derived(type ? 'type' : sub ? 'sub' : cat ? 'cat' : 'root');
	const key = $derived(sel.type ?? sel.sub ?? sel.cat ?? 'root');
	const name = $derived(type?.name ?? sub?.name ?? cat?.name ?? '');
	const courses = (n: number) => `${n} course${n === 1 ? '' : 's'}`;

	// The course a Type places, and the other Types placing it (ld-tna-doc-master-data)
	const course = $derived(type ? store.courseOf(type.courseId) : undefined);
	const alsoIn = $derived(type ? store.folders.flatMap((c) => c.subs.flatMap((s) => s.types.filter((t) => t.courseId === type.courseId && t.id !== type.id).map(() => `${c.name} / ${s.name}`))) : []);
	const num = (v: string) => (v.trim() === '' ? undefined : Math.max(0, Number(v)));

	let err = $state('');
	let delErr = $state('');
	const levelName = $derived(level === 'cat' ? 'category' : level === 'sub' ? 'subject' : 'type');
	let adding = $state('');
	let addOpen = $state(false);
	let editing = $state(false);
	let draft = $state('');
	$effect(() => {
		key;
		err = '';
		delErr = '';
		adding = '';
		addOpen = !!sel.add;
		editing = false;
		clusterQ = '';
	});
	// Store messages are shared with Training Settings, which says "sub-category"; the lister says "subject"
	const run = (r: string | void) => ((err = (r ?? '').replace('sub-category', 'subject')), !r);

	const inHere = (t: Training) => {
		const p = store.placementOf(t);
		return type ? p.typeId === type.id : p.subCategoryId === sub?.id && !p.typeId;
	};
	const items = $derived(level === 'type' || level === 'sub' ? store.trainings.filter(inHere) : []);
	const where = (t: Training) => pathOf(store.folders, store.placementOf(t)).map((f) => f.name).join(' / ');

	// Add a child folder
	const addLabel = $derived(level === 'cat' ? 'subject' : 'type');
	function add() {
		const ok = level === 'cat' ? run(store.addSub(cat!.id, adding)) : run(store.addType(cat!.id, sub!.id, adding));
		if (ok) {
			adding = '';
			addOpen = false;
		}
	}

	function startRename() {
		draft = name;
		editing = true;
	}
	function saveRename() {
		const r = level === 'cat' ? store.renameCategory(cat!.id, draft) : level === 'sub' ? store.renameSub(cat!.id, sub!.id, draft) : store.renameType(cat!.id, sub!.id, type!.id, draft);
		if (run(r)) editing = false;
	}

	const active = $derived(level === 'cat' ? cat!.active : level === 'sub' ? sub!.active : type?.active ?? true);
	function toggle() {
		if (level === 'cat') store.toggleCategory(cat!.id);
		else if (level === 'sub') store.toggleSub(cat!.id, sub!.id);
		else store.toggleType(cat!.id, sub!.id, type!.id);
	}

	function remove() {
		const n = store.useOf(type?.id ?? sub?.id ?? cat!.id);
		if (n) return (delErr = `It holds ${kindCount(store.inFolder(type?.id ?? sub?.id ?? cat!.id))}. Move them out first.`);
		const inside = level === 'cat' ? cat!.subs.flatMap((s) => [s.name, ...s.types.map((t) => t.name)]) : level === 'sub' ? sub!.types.map((t) => t.name) : [];
		if (!confirm(`Delete "${name}"?${inside.length ? ` Its empty folders go too: ${inside.join(', ')}.` : ''}`)) return;
		if (level === 'cat') {
			if (run(store.deleteCategory(cat!.id))) sel = {};
		} else if (level === 'sub') {
			if (run(store.deleteSub(cat!.id, sub!.id))) sel = { cat: cat!.id };
		} else if (run(store.deleteType(cat!.id, sub!.id, type!.id))) sel = { cat: cat!.id, sub: sub!.id };
	}

	// Who can see (course-lister-folder-audience): the selected folder narrows the folders above it. The page loads groupStore before this tab shows.
	const path = $derived(pathOf(store.folders, { categoryId: sel.cat, subCategoryId: sel.sub, typeId: sel.type }));
	const here = $derived(path.at(-1));
	const parents = $derived(path.slice(0, -1));
	const people = $derived.by(() => {
		const l = groupStore.levelAssignment;
		const c = groupStore.clusterAssignment;
		return EMPLOYEES.map((e) => whoOf(e.id, l, c));
	});
	const reachOf = (s: SeenBy | undefined) => reach([...parents.map((p) => p.seenBy), s], people);
	const removed = $derived(removedIds(here?.seenBy, groupStore.levels, groupStore.clusters));
	const limitedAbove = $derived(parents.filter((p) => p.seenBy).map((p) => p.name));

	/** Current levels and clusters, then any the folder still lists that were deleted */
	const optionsOf = (kind: 'levels' | 'clusters') => {
		const list = kind === 'levels' ? groupStore.levels : groupStore.clusters;
		const gone = (here?.seenBy?.[kind] ?? []).filter((id) => !list.some((x) => x.id === id));
		return [...list.map((x) => ({ id: x.id, name: x.name, gone: false })), ...gone.map((id) => ({ id, name: kind === 'levels' ? 'Removed level' : 'Removed cluster', gone: true }))];
	};
	/** The folder above that rules this level or cluster out */
	const blockedBy = (kind: 'levels' | 'clusters', id: string) => parents.find((p) => p.seenBy?.[kind].length && !p.seenBy[kind].includes(id))?.name;
	const ticked = (kind: 'levels' | 'clusters') => here?.seenBy?.[kind] ?? [];
	/** Each tick saves to the draft at once (course-lister-inline-audience); nothing is live before Publish changes */
	function flip(kind: 'levels' | 'clusters', id: string) {
		const next: SeenBy = { levels: [...ticked('levels')], clusters: [...ticked('clusters')] };
		next[kind] = next[kind].includes(id) ? next[kind].filter((x) => x !== id) : [...next[kind], id];
		store.setSeenBy(cat!.id, sub?.id, type?.id, next);
	}
	let clusterQ = $state('');
	const clusterOptions = $derived(optionsOf('clusters').filter((o) => !clusterQ.trim() || o.name.toLowerCase().includes(clusterQ.trim().toLowerCase())));

	// Add courses picker
	let assigning = $state(false);
	let q = $state('');
	let picked = $state<string[]>([]);
	/** Courses (e-learning) and trainings (instructor-led) are picked on their own tabs; picks are kept across both */
	let kind = $state<TrainingKind>('elearning');
	const KINDS: { id: TrainingKind; label: string }[] = [
		{ id: 'elearning', label: 'Courses' },
		{ id: 'ilt', label: 'Trainings' }
	];
	const matches = $derived(store.trainings.filter((t) => !inHere(t) && (!q.trim() || `${t.title} ${t.code}`.toLowerCase().includes(q.trim().toLowerCase()))));
	const candidates = $derived(matches.filter((t) => t.kind === kind));
	const pickedOf = (k: TrainingKind) => picked.filter((id) => store.byId(id)?.kind === k).length;
	const pickedText = $derived(
		[pickedOf('elearning') && courses(pickedOf('elearning')), pickedOf('ilt') && `${pickedOf('ilt')} training${pickedOf('ilt') === 1 ? '' : 's'}`].filter(Boolean).join(' and ')
	);
	function openAssign() {
		q = '';
		picked = [];
		kind = 'elearning';
		assigning = true;
	}
	function assign() {
		if (type && picked.length) store.assignTo(picked, cat!.id, sub!.id, type.id);
		assigning = false;
	}

	// Move: a dialog shared with the courses-in-no-folder list
	let moving = $state<Training | null>(null);
</script>

<div class="min-w-0 space-y-5">
	{#if level !== 'root'}
		{#key key}
			<div class="flex flex-wrap items-center gap-3">
				<div class="min-w-0 flex-1">
					{#if level !== 'cat'}<p class="truncate text-xs text-text-muted">{[cat?.name, level === 'type' ? sub?.name : ''].filter(Boolean).join(' / ')}</p>{/if}
					{#if editing}
						<form class="mt-1 flex flex-wrap items-center gap-2" onsubmit={(e) => (e.preventDefault(), saveRename())}>
							<input class="{FIELD} w-64 font-semibold" aria-label="Folder name" bind:value={draft} onkeydown={(e) => e.key === 'Escape' && ((editing = false), (err = ''))} {@attach (el) => el.focus()} />
							<Button type="submit" size="sm" class="h-10">Save</Button>
							<Button variant="outline" size="sm" class="h-10" onclick={() => ((editing = false), (err = ''))}>Cancel</Button>
						</form>
					{:else}
						<div class="flex min-w-0 items-center gap-1">
							<h2 class="truncate text-lg font-bold text-text-primary">{name}</h2>
							<button type="button" class="shrink-0 rounded-lg p-1.5 text-text-muted transition-colors hover:bg-inset hover:text-primary" title="Rename" aria-label="Rename {name}" onclick={startRename}><Pencil class="h-4 w-4" /></button>
						</div>
					{/if}
				</div>
			</div>
		{/key}
		<div class="rounded-xl border border-border-default px-4 py-3">
			<Toggle bind:checked={() => active, toggle} label="Show in catalogue" helperText="When off, learners don't see the courses in this {levelName}." />
		</div>
		{#if course}
			<!-- The course record this Type places; its details are shared by every place it sits -->
			<section class="overflow-hidden rounded-xl border border-border-default" aria-label="Course">
				<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border-default bg-surface-alt px-4 py-2">
					<p class="text-xs font-semibold text-text-muted">Course</p>
					<span class="rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-semibold text-primary">{course.competency}</span>
				</div>
				<div class="grid gap-3 px-4 py-3 sm:grid-cols-3">
					<label class="block space-y-1">
						<span class="text-xs font-semibold text-text-muted">Delivered</span>
						<select class="{FIELD} w-full" value={course.defaultType} onchange={(e) => store.updateCourse(course.id, { defaultType: e.currentTarget.value as CourseSource })}>
							<option value="In-house">In-house</option>
							<option value="External">External</option>
						</select>
					</label>
					<label class="block space-y-1">
						<span class="text-xs font-semibold text-text-muted">Duration (hours)</span>
						<input type="number" min="0" step="0.5" class="{FIELD} w-full" placeholder="Not set" value={course.durationHours ?? ''} onchange={(e) => store.updateCourse(course.id, { durationHours: num(e.currentTarget.value) })} />
					</label>
					<label class="block space-y-1">
						<span class="text-xs font-semibold text-text-muted">Cost per head</span>
						<input type="number" min="0" step="1" class="{FIELD} w-full" placeholder="Not set" value={course.costPerHead ?? ''} onchange={(e) => store.updateCourse(course.id, { costPerHead: num(e.currentTarget.value) })} />
					</label>
				</div>
				<p class="border-t border-border-default px-4 py-2 text-xs text-text-muted">
					{#if alsoIn.length}Also placed in {alsoIn.join(' · ')}. Renaming changes it in every place.{:else}Only placed here.{/if}
				</p>
			</section>
		{/if}
		<!-- Who can see: the site's checkbox, as in the Library audience; each tick saves to the draft -->
		<div class="space-y-3" role="group" aria-label="Who can see">
			<div class="flex items-start justify-between gap-3">
				<div class="min-w-0">
					<p class="text-sm font-bold text-text-primary">Who can see</p>
					<p class="text-xs text-text-secondary">{summary(here?.seenBy, groupStore.levels, groupStore.clusters)}{limitedAbove.length ? ` · within ${limitedAbove.join(' and ')}` : ''}</p>
				</div>
				<p class="shrink-0 rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-primary" role="status">{reachOf(here?.seenBy)} of {people.length} people</p>
			</div>

			{@render picker('levels', 'Levels', optionsOf('levels'))}
			{@render picker('clusters', 'Clusters', clusterOptions)}

			{#if removed.length}<p class="text-xs font-medium text-status-late-text" role="status">This folder still lists a removed level or cluster, which nobody matches. Untick it to clear it.</p>{/if}

			<div class="flex flex-wrap items-center gap-3">
				<p class="flex-1 text-xs text-text-muted">Nothing picked means everyone.</p>
				{#if !isEveryone(here?.seenBy)}
					<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => store.setSeenBy(cat!.id, sub?.id, type?.id, { levels: [], clusters: [] })}>Clear: everyone</button>
				{/if}
			</div>
		</div>
	{/if}

	{#if err}<p class="text-xs font-medium text-status-absent" role="alert">{err}</p>{/if}

	{#if level === 'cat'}<p class="text-sm text-text-muted">Courses and trainings sit in types, inside subjects. Open a subject on the map, or add one.</p>{/if}

	{#if level === 'cat' || level === 'sub'}
		{#if addOpen}
			<form class="flex flex-wrap items-center gap-2" onsubmit={(e) => (e.preventDefault(), add())}>
				<input class="{FIELD} w-64" placeholder="New {addLabel} name" aria-label="New {addLabel} name" bind:value={adding} onkeydown={(e) => e.key === 'Escape' && ((addOpen = false), (adding = ''), (err = ''))} {@attach (el) => el.focus()} />
				<Button type="submit" size="sm" class="h-10">Add</Button>
				<Button variant="outline" size="sm" class="h-10" onclick={() => ((addOpen = false), (adding = ''), (err = ''))}>Cancel</Button>
			</form>
		{:else}
			<Button variant="outline" size="sm" onclick={() => (addOpen = true)}>
				{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
				Add {addLabel}
			</Button>
		{/if}
	{/if}

	{#snippet row(t: Training)}
		<li class="flex flex-wrap items-center gap-3 py-2">
			<div class="min-w-0 flex-1">
				<p class="truncate text-sm font-semibold text-text-primary">{t.title}</p>
				<p class="truncate text-xs text-text-muted"><span class="tabular-nums">{t.code}</span> · {KIND_LABEL[t.kind]} · {STATUS_LABEL[t.status]}</p>
			</div>
			<Button variant="outline" size="sm" onclick={() => (moving = t)}>Move</Button>
		</li>
	{/snippet}

	{#if level === 'type'}
		<div>
			<div class="flex items-center justify-between gap-3">
				<p class="text-xs font-semibold text-text-muted">In {name} · {kindCount(items)}</p>
				<Button size="sm" onclick={openAssign}>Add courses or trainings</Button>
			</div>
			<ul class="mt-1 divide-y divide-border-subtle">
				{#each items as t (t.id)}
					{@render row(t)}
				{:else}
					<li class="py-6 text-center text-sm text-text-muted">Nothing here yet. <button type="button" class="font-semibold text-primary hover:underline" onclick={openAssign}>+ Add courses or trainings</button></li>
				{/each}
			</ul>
		</div>
	{:else if level === 'sub' && items.length}
		<!-- Courses sitting directly in a subject: they belong in a type, and block publishing until moved (course-lister-type-required) -->
		<div class="rounded-xl border border-status-late-text/30 bg-status-late-bg/40 px-4 py-3">
			<p class="text-xs font-semibold text-status-late-text">Not in a type · {kindCount(items)}</p>
			<p class="text-xs text-text-muted">Move each one into a type of this subject before publishing.</p>
			<ul class="mt-1 divide-y divide-border-subtle">
				{#each items as t (t.id)}
					{@render row(t)}
				{/each}
			</ul>
		</div>
	{/if}

	{#if level !== 'root'}
		<div class="flex flex-wrap items-center gap-3 border-t border-border-default pt-4">
			<p class="min-w-0 flex-1 text-xs text-text-muted">{delErr || `Only an empty ${levelName} can be deleted.`}</p>
			<button type="button" class="flex items-center gap-1.5 rounded-lg border border-status-absent-text/40 px-3 py-1.5 text-xs font-semibold text-status-absent-text transition-colors hover:bg-status-absent-bg" onclick={remove}><Trash2 class="h-3.5 w-3.5" />Delete {levelName}</button>
		</div>
	{/if}
</div>

<Modal bind:open={assigning} title="Add to {name}" subtitle="Pick courses and trainings. Each sits in one folder, so picked ones move here." maxWidth="lg" reveal="dots">
	<div class="mb-3 flex gap-1 border-b border-border-default pb-3" role="tablist" aria-label="Kind">
		{#each KINDS as k (k.id)}
			<button
				type="button"
				role="tab"
				aria-selected={kind === k.id}
				onclick={() => (kind = k.id)}
				class="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {kind === k.id ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}"
			>
				{k.label} <span class="text-text-muted">{matches.filter((t) => t.kind === k.id).length}</span>{#if pickedOf(k.id)}<span class="ml-1 rounded bg-primary px-1.5 text-[11px] text-white">{pickedOf(k.id)} picked</span>{/if}
			</button>
		{/each}
	</div>
	<input class="{FIELD} w-full" placeholder="Search {kind === 'ilt' ? 'trainings' : 'courses'} by title or code" aria-label="Search {kind === 'ilt' ? 'trainings' : 'courses'}" bind:value={q} />
	<ul class="mt-3 max-h-[50vh] divide-y divide-border-subtle overflow-y-auto">
		{#each candidates as t (t.id)}
			<li>
				<label class="flex cursor-pointer items-center gap-3 py-2 text-sm">
					<input type="checkbox" class="h-4 w-4 accent-[var(--primary)]" checked={picked.includes(t.id)} onchange={() => (picked = picked.includes(t.id) ? picked.filter((x) => x !== t.id) : [...picked, t.id])} />
					<span class="min-w-0 flex-1">
						<span class="block truncate font-semibold text-text-primary">{t.title}</span>
						<span class="block truncate text-xs text-text-muted">{t.code} · now in {where(t) || 'no folder'}</span>
					</span>
				</label>
			</li>
		{:else}
			<li class="py-6 text-center text-sm text-text-muted">{q.trim() ? 'No matches.' : `No ${kind === 'ilt' ? 'trainings' : 'courses'} to add.`}</li>
		{/each}
	</ul>
	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button variant="outline" size="sm" onclick={() => (assigning = false)}>Cancel</Button>
			<Button size="sm" disabled={!picked.length} onclick={assign}>{picked.length ? `Add ${pickedText}` : 'Add'}</Button>
		</div>
	{/snippet}
</Modal>

{#snippet picker(kind: 'levels' | 'clusters', label: string, options: { id: string; name: string; gone: boolean }[])}
	{@const members = kind === 'levels' ? groupStore.levelAssignment.byGroup : groupStore.clusterAssignment.byGroup}
	<section class="overflow-hidden rounded-xl border border-border-default" aria-label={label}>
		<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border-default bg-surface-alt px-4 py-2">
			<p class="text-xs font-semibold text-text-muted">{label}{#if ticked(kind).length}<span class="font-normal"> · {ticked(kind).length} picked</span>{/if}</p>
			{#if kind === 'clusters' && optionsOf('clusters').length > 12}
				<input class="h-8 w-full rounded-lg border border-border-default bg-surface px-3 text-xs text-text-primary outline-none transition-colors focus:border-primary focus:ring-3 focus:ring-primary/15 sm:w-56" placeholder="Search clusters" aria-label="Search clusters" bind:value={clusterQ} />
			{/if}
		</div>
		<ul class="max-h-72 divide-y divide-border-default overflow-y-auto">
			{#each options as o (o.id)}
				{@const on = ticked(kind).includes(o.id)}
				{@const by = o.gone ? undefined : blockedBy(kind, o.id)}
				{@const n = members.get(o.id)?.length ?? 0}
				<li class="flex items-start gap-3 px-4 py-2.5 transition-colors {on ? 'bg-primary-soft/40' : 'hover:bg-inset/50'}">
					<Checkbox class="min-w-0 flex-1" disabled={!!by && !on} helperText={by ? `Not allowed by ${by}` : o.gone ? 'Removed. Untick to clear it' : undefined} bind:checked={() => on, () => flip(kind, o.id)}>
						<span class={o.gone ? 'text-status-late-text' : ''}>{o.name}</span>
					</Checkbox>
					{#if !o.gone}<span class="mt-0.5 shrink-0 text-xs tabular-nums text-text-muted">{n} {n === 1 ? 'person' : 'people'}</span>{/if}
				</li>
			{:else}
				<li class="px-4 py-3 text-xs text-text-muted">No {label.toLowerCase()} match.</li>
			{/each}
		</ul>
	</section>
{/snippet}

<MoveDialog course={moving} onclose={() => (moving = null)} />
