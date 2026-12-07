<!-- Demand (ld-tna-cycle-mdp; on the TNA page's Collect stage, ld-tna-one-page): lines of submitted MDPs in the page's cycle, one folder at a time — Categories, a Category's
	 Subjects, a Subject's Types — then a Type's people. Folders are the cycle's offerings as published, plus "Additional (not in catalogue)".
	 The folder is in the address (?folder=cat/sub/type), so the browser's Back goes up a level. -->
<script lang="ts">
	import { ArrowLeft, ChevronRight, Search } from '@lucide/svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import TypeView from './TypeView.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { DEPARTMENTS } from '$lib/data/learning-development/employees';
	import { breakdown, typeRows, typesIn, uniquePeople, type Asker } from '$lib/data/learning-development/requests/needs';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import type { Cycle } from '$lib/data/learning-development/tna/types';
	import { formatDate } from '$lib/data/offboardingDates';

	let { cycle }: { cycle: Cycle } = $props();
	const STEP = 25;
	// The cycle is the page's (its cycle dropdown); this view has no select of its own
	const demand = $derived(cycleStore.demandFor(cycle.id));
	const tree = $derived(demand?.tree ?? []);
	let q = $state('');
	let term = $state('');
	let dept = $state('');
	let min = $state(0);
	let limit = $state(STEP);
	/** Levels gone down from here, so the back button can step back through history */
	let depth = 0;

	// Search waits for a pause in typing
	$effect(() => {
		const v = q;
		const t = setTimeout(() => (term = v), 150);
		return () => clearTimeout(t);
	});

	// The folder in the address; a part that no longer exists falls back to the nearest level above it
	const asked = $derived((page.url.searchParams.get('folder') ?? '').split('/').filter(Boolean));
	const cat = $derived(asked[0] ? tree.find((c) => c.id === asked[0]) : undefined);
	const sub = $derived(cat && asked[1] ? cat.subs.find((s) => s.id === asked[1]) : undefined);
	const node = $derived(sub && asked[2] ? sub.types.find((t) => t.id === asked[2]) : undefined);
	const level = $derived(node ? 3 : sub ? 2 : cat ? 1 : 0);
	const gone = $derived(asked.length > level);

	// A new folder, search or filter starts again at the first 25
	$effect(() => {
		asked.join('/');
		term;
		dept;
		min;
		limit = STEP;
	});

	interface Row {
		path: string;
		name: string;
		/** Under the name: what it holds, or where it is */
		note: string;
		people: Asker[];
		hidden?: boolean;
	}
	const filters = $derived({ q: '', dept, min });
	const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
	const earliest = (people: Asker[]) => formatDate(people.reduce((m, p) => (p.at < m ? p.at : m), people[0].at));

	/** The rows of this level, and the Type rows they stand for (for the summary); search at the top lists Types with their path */
	const view = $derived.by(() => {
		if (level === 0 && term.trim()) {
			const types = typeRows(tree.flatMap((c) => typesIn(c)), { ...filters, q: term });
			return { types, rows: types.map((t): Row => ({ path: `${t.catId}/${t.subId}/${t.id}`, name: t.name, note: `${t.catName} / ${t.subName}`, people: t.shown, hidden: !t.active })) };
		}
		if (level === 2) {
			const types = typeRows(sub!.types, filters);
			return { types, rows: types.map((t): Row => ({ path: `${t.catId}/${t.subId}/${t.id}`, name: t.name, note: `earliest submitted ${earliest(t.shown)}`, people: t.shown, hidden: !t.active })) };
		}
		const folders = level === 1 ? cat!.subs.map((s) => ({ path: `${cat!.id}/${s.id}`, name: s.name, types: typeRows(s.types, filters), child: 'type' })) : tree.map((c) => ({ path: c.id, name: c.name, types: typeRows(typesIn(c), filters), child: 'subject' }));
		const kept = folders.filter((f) => f.types.length);
		const rows = kept
			.map((f): Row => ({ path: f.path, name: f.name, note: plural(f.child === 'type' ? f.types.length : new Set(f.types.map((t) => t.subId)).size, f.child), people: uniquePeople(f.types) }))
			.sort((a, b) => b.people.length - a.people.length || a.name.localeCompare(b.name));
		return { types: kept.flatMap((f) => f.types), rows };
	});
	const people = $derived(uniquePeople(view.types).length);
	const lineCount = $derived(view.types.reduce((n, t) => n + t.shown.length, 0));

	function urlFor(path: string | null) {
		const u = new URL(page.url);
		u.searchParams.set('view', 'demand');
		u.searchParams.delete('show');
		if (path) u.searchParams.set('folder', path);
		else u.searchParams.delete('folder');
		return u;
	}
	function open(path: string) {
		depth++;
		goto(urlFor(path));
	}
	function back() {
		if (depth > 0) {
			depth--;
			history.back();
		} else goto(urlFor(asked.slice(0, level - 1).join('/') || null), { replaceState: true });
	}
	const clear = () => ((q = term = ''), (dept = ''), (min = 0));

	const SHADES = ['bg-primary', 'bg-primary/70', 'bg-primary/45', 'bg-primary/25'];
	/** Departments of a row's people: the top four, then the rest together */
	function depts(list: Asker[]) {
		const all = breakdown(list, (p) => p.e.department);
		const rest = all.slice(4).reduce((n, x) => n + x.count, 0);
		return [...all.slice(0, 4), ...(rest ? [{ key: 'Other', count: rest }] : [])];
	}
</script>

{#if node}
	<TypeView {node} onback={back} {demand} />
{:else}
	<div class="space-y-4">
		{#if level === 0}
			<p class="text-sm text-text-secondary">{demand ? `What employees asked for in their ${demand.cycle.period} MDPs, in the folders the cycle offered. Open a folder to go down a level.` : ''}</p>
		{:else}
			<div class="flex items-center gap-3">
				<button type="button" class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-colors hover:bg-inset hover:text-text-primary" aria-label="Up a level" title="Up a level" onclick={back}><ArrowLeft class="h-4 w-4" /></button>
				<p class="min-w-0 truncate text-base">
					{#if sub}<span class="text-text-muted">{cat?.name} /</span> <span class="font-bold text-text-primary">{sub.name}</span>{:else}<span class="font-bold text-text-primary">{cat?.name}</span>{/if}
				</p>
			</div>
		{/if}

		{#if gone}
			<p class="flex items-center gap-3 rounded-lg bg-status-late-bg px-3 py-2 text-xs font-medium text-status-late-text" role="status">
				<span class="flex-1">That folder has no demand in this cycle.</span>
				<button type="button" class="font-semibold hover:underline" onclick={() => goto(urlFor(asked.slice(0, level).join('/') || null), { replaceState: true })}>Dismiss</button>
			</p>
		{/if}

		<div class="flex flex-wrap items-center gap-3">
			{#if level === 0}
				<label class="relative min-w-0 flex-1 basis-64">
					<span class="sr-only">Search folders or people</span>
					<Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
					<input class="{FIELD} w-full pl-9" placeholder="Search folders or people" bind:value={q} />
				</label>
			{/if}
			<select class="{FIELD} w-44" aria-label="Department" bind:value={dept}>
				<option value="">All departments</option>
				{#each DEPARTMENTS as d (d)}<option value={d}>{d}</option>{/each}
			</select>
			<select class="{FIELD} w-52" aria-label="How many people asked" bind:value={min}>
				<option value={0}>Any number of people</option>
				<option value={5}>Asked by 5 or more</option>
				<option value={20}>Asked by 20 or more</option>
			</select>
		</div>

		{#if !demand}
			<p class="-mx-6 border-y border-border-default px-4 py-10 text-center text-sm text-text-muted">Demand appears once the cycle is published.</p>
		{:else if !tree.length}
			<p class="-mx-6 border-y border-border-default px-4 py-10 text-center text-sm text-text-muted">No MDP has been submitted in {demand.cycle.period} yet.</p>
		{:else if !view.rows.length}
			<p class="-mx-6 border-y border-border-default px-4 py-10 text-center text-sm text-text-muted">
				No demand matches. <button type="button" class="font-semibold text-primary hover:underline" onclick={clear}>Clear</button>
			</p>
		{:else}
			<p class="text-xs text-text-muted" role="status">{plural(view.types.length, 'type')} · {plural(people, 'person', 'people')} · {plural(lineCount, 'line')}</p>
			<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default">
				{#each view.rows.slice(0, limit) as r (r.path)}
					{@const bars = depts(r.people)}
					<li>
						<a href={urlFor(r.path).search} onclick={(e) => (e.preventDefault(), open(r.path))} class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 outline-none transition-colors hover:bg-inset/40 focus-visible:bg-inset/40">
							<span class="min-w-0 flex-1 basis-48">
								<span class="flex items-center gap-2 truncate text-sm font-semibold text-text-primary">
									{r.name}{#if r.hidden}<span class="rounded-md bg-inset px-1.5 py-0.5 text-[11px] font-semibold text-text-muted">Hidden</span>{/if}
								</span>
								<span class="block truncate text-xs text-text-muted">{r.note}</span>
							</span>
							<span class="flex h-1.5 w-32 shrink-0 overflow-hidden rounded-full bg-inset" title={bars.map((b) => `${b.key} ${b.count}`).join(' · ')} aria-hidden="true">
								{#each bars as b, i (b.key)}<span class={b.key === 'Other' ? 'bg-text-muted/30' : SHADES[i]} style="width: {(b.count / r.people.length) * 100}%"></span>{/each}
							</span>
							<span class="shrink-0 rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">{plural(r.people.length, 'person', 'people')}</span>
							<ChevronRight class="h-4 w-4 shrink-0 text-text-muted" />
						</a>
					</li>
				{/each}
			</ul>
			{#if view.rows.length > STEP}
				<div class="flex flex-wrap items-center justify-between gap-3">
					<p class="text-xs text-text-muted">Showing {Math.min(limit, view.rows.length).toLocaleString()} of {view.rows.length.toLocaleString()}</p>
					{#if limit < view.rows.length}
						<button type="button" class="rounded-lg border border-border-default px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft" onclick={() => (limit += STEP)}>Show {Math.min(STEP, view.rows.length - limit)} more</button>
					{/if}
				</div>
			{/if}
		{/if}
	</div>
{/if}
