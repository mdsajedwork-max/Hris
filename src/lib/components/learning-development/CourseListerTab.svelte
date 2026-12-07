<!-- Course lister (Training Needs tab, course-lister-review-publish): the whole catalogue as a map of categories and subject cards,
	 with search, checks and a draft that goes live only on Publish changes. Clicking a folder opens it in a side panel.
	 One toolbar row: search, view, collapse, an Import / Export menu (the Master Sheet too, via `onimport`) and + Category. -->
<script lang="ts">
	import { ChevronDown, ChevronsDownUp, ChevronsUpDown, Download, FileSpreadsheet, FolderOpen, Plus, Search, Upload, Users, X } from '@lucide/svelte';
	import { fly } from 'svelte/transition';
	import { Button } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import FolderContents, { type Sel } from './FolderContents.svelte';
	import SubjectCard from './lister/SubjectCard.svelte';
	import CheckBar from './lister/CheckBar.svelte';
	import DraftBanner from './lister/DraftBanner.svelte';
	import PublishDialog from './lister/PublishDialog.svelte';
	import MoveDialog from './lister/MoveDialog.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { catalogueCsv, changes, checks, kindCount, parseCatalogueCsv, type Checks, type CsvProblem } from '$lib/data/learning-development/training/catalogueDraft';
	import { pathOf, summary } from '$lib/data/learning-development/training/seenBy';
	import type { CourseType, SubCategory, Training } from '$lib/data/learning-development/training/types';

	/** Opens Import Master Sheet (the page owns it) */
	let { onimport }: { onimport?: () => void } = $props();

	let sel = $state<Sel>({});
	let menu = $state(false);
	let menuEl = $state<HTMLDivElement>();
	let q = $state('');
	let withCourses = $state(false);
	let filter = $state<keyof Checks | null>(null);
	let reviewing = $state(false);
	/** Categories only, without their subjects; a search or check opens them again so matches show */
	let collapsed = $state(false);
	let moving = $state<Training | null>(null);
	let adding = $state(false);
	let name = $state('');
	let err = $state('');
	let file = $state<HTMLInputElement>();
	let imported = $state<{ folders: number; moved: number } | null>(null);
	let problems = $state<CsvProblem[]>([]);

	const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

	const found = $derived(checks(store.folders, store.trainings, store.placementOf));
	const list = $derived(changes(store.categories, store.draft, store.trainings, store.courses));
	const empty = $derived(new Set(found.empty));

	/** Courses by the folder they sit in right now: a type, or a subject when they have no type */
	const byFolder = $derived.by(() => {
		const m = new Map<string, Training[]>();
		for (const t of store.trainings) {
			const p = store.placementOf(t);
			const id = p.typeId ?? p.subCategoryId;
			m.set(id, [...(m.get(id) ?? []), t]);
		}
		return m;
	});
	const coursesIn = (id: string) => byFolder.get(id) ?? [];

	// Search and check filters: a folder shows when it matches or holds a match, together with the folders above it
	const term = $derived(q.trim().toLowerCase());
	const hit = (s: string) => s.toLowerCase().includes(term);
	const filtering = $derived(!!term || !!filter);
	const picked = $derived(filter && filter !== 'empty' ? new Set(found[filter]) : null);
	const keep = (t: Training) => (!picked || picked.has(t.id)) && (!term || hit(`${t.title} ${t.code}`));
	const nameHit = (n: string) => !!term && !filter && hit(n);
	const own = (id: string, n: string) => (filter === 'empty' ? empty.has(id) && (!term || hit(n)) : coursesIn(id).some(keep) || nameHit(n));
	const showType = (t: CourseType) => !filtering || own(t.id, t.name);
	const showSub = (s: SubCategory) => !filtering || own(s.id, s.name) || s.types.some(showType);
	const cats = $derived(store.folders.filter((c) => !filtering || nameHit(c.name) || c.subs.some(showSub)));
	/** Inside a folder whose own name matched, everything shows */
	const whole = (n: string) => nameHit(n);

	function open(s: Sel) {
		sel = s;
	}
	function close() {
		sel = {};
	}
	function onkey(e: KeyboardEvent) {
		if (e.key === 'Escape' && menu) return void (menu = false);
		// A dialog on top closes itself; Escape in a field cancels that field
		if (e.key !== 'Escape' || !sel.cat || document.querySelector('[aria-modal="true"]')) return;
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
		close();
	}

	function addCategory() {
		err = store.addCategory(name) ?? '';
		if (err) return;
		// addCategory always pushes, so the new category is the last one
		open({ cat: store.folders.at(-1)!.id, add: true });
		name = '';
		adding = false;
	}
	/** The catalogue as the lister shows it, draft included; the byte order mark makes Excel read it as UTF-8 */
	function exportCsv() {
		const url = URL.createObjectURL(new Blob(['\uFEFF' + catalogueCsv(store.folders, store.trainings, store.placementOf)], { type: 'text/csv;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = 'course-catalogue.csv';
		a.click();
		URL.revokeObjectURL(url);
	}

	/** Good rows go into the draft, so they are reviewed before publishing; bad rows are listed, not applied */
	async function importCsv(f: File) {
		const { rows, problems: bad } = parseCatalogueCsv(await f.text(), store.trainings);
		imported = store.importCatalogue(rows);
		problems = bad;
	}

	function clear() {
		q = '';
		filter = null;
	}
</script>

<svelte:window onkeydown={onkey} onpointerdown={(e) => menu && menuEl && !menuEl.contains(e.target as Node) && (menu = false)} />

<div class="space-y-4">
	<div class="flex flex-wrap items-center gap-2">
		<label class="relative min-w-0 flex-1 basis-64">
			<span class="sr-only">Search folders and courses</span>
			<Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
			<input class="{FIELD} w-full pl-9" placeholder="Search folders and courses" bind:value={q} />
		</label>
		<div class="inline-flex rounded-lg bg-inset p-0.5" role="group" aria-label="View">
			{#each [false, true] as v (v)}
				<button type="button" aria-pressed={withCourses === v} onclick={() => (withCourses = v)} class="rounded-md px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {withCourses === v ? 'bg-surface text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}">{v ? 'With courses' : 'Folders'}</button>
			{/each}
		</div>
		<button type="button" class="flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-text-secondary outline-none transition-colors hover:bg-inset hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/25" aria-pressed={collapsed} onclick={() => (collapsed = !collapsed)}>
			{#if collapsed}<ChevronsUpDown class="h-3.5 w-3.5" />Expand all{:else}<ChevronsDownUp class="h-3.5 w-3.5" />Collapse all{/if}
		</button>
		<div class="relative ml-auto" bind:this={menuEl}>
			<Button variant="outline" size="sm" class="h-10" aria-haspopup="menu" aria-expanded={menu} onclick={() => (menu = !menu)}>
				Import / Export<ChevronDown class="h-3.5 w-3.5 transition-transform {menu ? 'rotate-180' : ''}" />
			</Button>
			{#if menu}
				<div class="absolute right-0 top-full z-30 mt-1 w-56 rounded-xl border border-border-default bg-surface p-1 shadow-lg" role="menu" transition:fly={{ y: -4, duration: reduced ? 0 : 120 }}>
					{#if onimport}<button type="button" role="menuitem" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-text-primary transition-colors hover:bg-inset" onclick={() => ((menu = false), onimport())}><FileSpreadsheet class="h-4 w-4 text-text-muted" />Import Master Sheet</button>{/if}
					<button type="button" role="menuitem" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-text-primary transition-colors hover:bg-inset" onclick={() => ((menu = false), file?.click())}><Upload class="h-4 w-4 text-text-muted" />Import CSV</button>
					<button type="button" role="menuitem" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-text-primary transition-colors hover:bg-inset" onclick={() => ((menu = false), exportCsv())}><Download class="h-4 w-4 text-text-muted" />Export CSV</button>
				</div>
			{/if}
		</div>
		{#if !adding}<Button size="sm" class="h-10" onclick={() => (adding = true)}><Plus class="h-4 w-4" />Category</Button>{/if}
		<input
			bind:this={file}
			type="file"
			accept=".csv,text/csv"
			class="hidden"
			onchange={(e) => {
				const f = e.currentTarget.files?.[0];
				if (f) importCsv(f);
				e.currentTarget.value = '';
			}}
		/>
	</div>
	{#if adding}
		<form class="flex flex-wrap items-center gap-2" onsubmit={(e) => (e.preventDefault(), addCategory())}>
			<input class="{FIELD} w-72 max-w-full" placeholder="New category name" aria-label="New category name" bind:value={name} oninput={() => (err = '')} onkeydown={(e) => e.key === 'Escape' && ((adding = false), (name = ''), (err = ''))} {@attach (el) => el.focus()} />
			<Button type="submit" size="sm" class="h-10">Add category</Button>
			<Button variant="outline" size="sm" class="h-10" onclick={() => ((adding = false), (name = ''), (err = ''))}>Cancel</Button>
		</form>
	{/if}
	{#if imported}
		<div class="rounded-xl border border-border-default px-4 py-3 text-sm" role="status">
			<div class="flex flex-wrap items-center gap-3">
				<p class="flex-1 text-text-primary">
					<span class="font-semibold">Imported:</span>
					{imported.folders} {imported.folders === 1 ? 'folder' : 'folders'} added, {imported.moved} moved{imported.folders || imported.moved ? '. Review the draft, then publish.' : '. Nothing changed.'}
				</p>
				<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => ((imported = null), (problems = []))}>Dismiss</button>
			</div>
			{#if problems.length}
				<ul class="mt-2 space-y-1 text-xs" aria-label="Rows not imported">
					{#each problems as p (p.line)}<li class="text-status-late-text">Line {p.line}: {p.reason}</li>{/each}
				</ul>
			{/if}
		</div>
	{/if}
	{#if err}<p class="text-xs font-medium text-status-absent" role="alert">{err}</p>{/if}

	{#if store.draft}<DraftBanner count={list.length} onreview={() => (reviewing = true)} />{/if}
	<CheckBar {found} bind:filter />

	{#if filter === 'noFolder' || filter === 'noType'}
		{@const ids = found[filter]}
		<!-- Courses to place before publishing: their folder was deleted, or they sit in a subject with no type -->
		<section class="rounded-xl border border-status-absent-text/30 p-4" aria-label={filter === 'noFolder' ? 'Courses in no folder' : 'Not in a type'}>
			<p class="text-sm font-semibold text-text-primary">{filter === 'noFolder' ? 'Courses in no folder' : 'Not in a type'}</p>
			<p class="text-xs text-text-muted">{filter === 'noFolder' ? 'Their folder was deleted in this draft.' : 'They sit directly in a subject.'} Move each one into a type before publishing.</p>
			<ul class="mt-2 divide-y divide-border-subtle">
				{#each store.trainings.filter((t) => ids.includes(t.id) && keep(t)) as t (t.id)}
					<li class="flex items-center gap-3 py-2">
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm font-semibold text-text-primary">{t.title}</span>
							{#if filter === 'noType'}<span class="block truncate text-xs text-text-muted">{t.code} · in {pathOf(store.folders, store.placementOf(t)).map((f) => f.name).join(' / ')}</span>{/if}
						</span>
						<Button variant="outline" size="sm" onclick={() => (moving = t)}>Move</Button>
					</li>
				{/each}
			</ul>
		</section>
	{:else if !store.folders.length}
		<p class="py-10 text-center text-sm text-text-muted">No categories yet. Add one with + Category.</p>
	{:else if !cats.length}
		<p class="py-10 text-center text-sm text-text-muted">No folders or courses match. <button type="button" class="font-semibold text-primary hover:underline" onclick={clear}>Clear</button></p>
	{:else}
		<div class="space-y-4">
			{#each cats as c (c.id)}
				{@const all = whole(c.name)}
				{@const n = store.useOf(c.id)}
				{@const shut = collapsed && !filtering}
				<section class="rounded-xl border border-border-default {c.active ? '' : 'opacity-70'}" aria-label={c.name}>
					<div class="sticky top-0 z-10 flex flex-wrap items-center gap-3 bg-surface px-4 py-3 {shut ? 'rounded-xl' : 'rounded-t-xl border-b border-border-default'}">
						<span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><FolderOpen class="h-4 w-4" /></span>
						<button type="button" class="min-w-40 flex-1 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => open({ cat: c.id })}>
							<span class="flex items-center gap-1.5">
								<span class="text-sm font-semibold text-text-primary hover:text-primary">{c.name}</span>
								{#if c.seenBy}<Users class="h-3.5 w-3.5 text-text-muted" role="img" aria-label="Limited who can see" />{/if}
								{#if !c.active}<span class="rounded-md bg-inset px-1.5 py-0.5 text-[11px] font-semibold text-text-muted">Hidden</span>{/if}
							</span>
							<span class="block text-xs text-text-muted">{plural(c.subs.length, 'subject')} · {summary(c.seenBy, groupStore.levels, groupStore.clusters)}</span>
						</button>
						<span class="rounded-lg px-2.5 py-1 text-xs font-semibold {n ? 'bg-primary-soft text-primary' : 'bg-inset text-text-muted'}">{kindCount(store.inFolder(c.id))}</span>
						<Button variant="outline" size="sm" onclick={() => open({ cat: c.id })}>Manage</Button>
					</div>
					{#if !shut}
					<div class="rounded-b-xl bg-surface-alt/60 p-3">
						{#if c.subs.length}
							<div class="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))]">
								{#each c.subs.filter((s) => all || showSub(s)) as s (s.id)}
									{@const sAll = all || whole(s.name)}
									<SubjectCard cat={c} sub={s} {withCourses} {coursesIn} {empty} onopen={open} showType={(t) => sAll || showType(t)} keep={(t) => sAll || keep(t)} />
								{/each}
							</div>
						{:else}
							<p class="px-1 py-2 text-sm text-text-muted">No subjects yet. <button type="button" class="font-semibold text-primary hover:underline" onclick={() => open({ cat: c.id, add: true })}>Add one</button></p>
						{/if}
					</div>
					{/if}
				</section>
			{/each}
		</div>
	{/if}
</div>

{#if sel.cat}
	<div class="fixed inset-0 z-40 flex justify-end bg-black/30" role="presentation" onclick={(e) => e.target === e.currentTarget && close()}>
		<div class="h-full w-full max-w-2xl overflow-y-auto bg-surface p-6 shadow-xl outline-none" role="dialog" aria-label="Edit folder" tabindex="-1" transition:fly={{ x: 40, duration: reduced ? 0 : 160 }} {@attach (el) => el.focus()}>
			<div class="mb-4 flex items-center justify-between">
				<p class="text-xs font-semibold text-text-muted">Edit folder{store.draft ? ' · changes stay in the draft until published' : ''}</p>
				<button type="button" class="rounded-lg p-1.5 text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Close panel" onclick={close}><X class="h-4 w-4" /></button>
			</div>
			<FolderContents bind:sel />
		</div>
	</div>
{/if}

<PublishDialog bind:open={reviewing} {list} {found} />
<MoveDialog course={moving} onclose={() => (moving = null)} />
