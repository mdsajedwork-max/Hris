<!-- One Type in Demand (ld-tna-cycle-mdp): who chose it on a submitted MDP, as breakdowns that filter, then a searchable, sortable
	 list a page at a time. Department, level, cluster, business and location are as recorded on each MDP. -->
<script lang="ts">
	import { ArrowLeft, Search, X } from '@lucide/svelte';
	import Avatar from '../enrolled/Avatar.svelte';
	import Breakdown from './Breakdown.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { breakdown, facetOf, filterPeople, NONE, pageNumbers, pageOf, sortPeople, type Facet, type PeopleSort, type TypeNode } from '$lib/data/learning-development/requests/needs';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { formatDate } from '$lib/data/offboardingDates';

	/** `demand`: the cycle's demand the Type comes from (its MDP records) */
	let { node, onback, demand }: { node: TypeNode; onback: () => void; demand: ReturnType<typeof cycleStore.demandFor> } = $props();

	let q = $state('');
	let term = $state('');
	const EMPTY: Record<Facet, string> = { dept: '', level: '', cluster: '', business: '', location: '', month: '' };
	let picks = $state<Record<Facet, string>>({ ...EMPTY });
	let sort = $state<PeopleSort>('date');
	let page = $state(1);

	// Search waits for a pause in typing
	$effect(() => {
		const v = q;
		const t = setTimeout(() => (term = v), 150);
		return () => clearTimeout(t);
	});
	// Any change of search, filter or sort starts again at page 1
	$effect(() => {
		term;
		picks.dept;
		picks.level;
		picks.cluster;
		picks.business;
		picks.location;
		picks.month;
		sort;
		page = 1;
	});

	// Level and cluster as each MDP recorded them when submitted
	const snap = $derived(demand);
	const who = (id: string) => snap?.who.get(id) ?? { level: null, cluster: null };

	const filter = $derived({ q: term, ...picks });
	const matching = $derived(filterPeople(node.people, filter, who));
	const pg = $derived(pageOf(sortPeople(matching, sort), page));
	const facet = (k: Facet, order: 'count' | 'key' = 'count') => breakdown(filterPeople(node.people, filter, who, k), (p) => facetOf(p, k, who), order);

	const levelName = (key: string) => (key === NONE ? 'No level' : (snap?.levelNames.get(key) ?? key));
	const clusterName = (key: string) => (key === NONE ? 'No cluster' : (snap?.clusterNames.get(key) ?? key));
	const monthName = (key: string) => new Date(`${key}-01T00:00:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
	const LABEL: Record<Facet, { title: string; name: (k: string) => string }> = {
		dept: { title: 'Department', name: (k) => k },
		level: { title: 'Level', name: levelName },
		cluster: { title: 'Cluster', name: clusterName },
		business: { title: 'Business', name: (k) => k },
		location: { title: 'Location', name: (k) => k },
		month: { title: 'Month submitted', name: monthName }
	};
	const active = $derived((Object.keys(picks) as Facet[]).filter((k) => picks[k]));
	const options = (k: Facet) => [...new Set(node.people.map((p) => facetOf(p, k, who)))].sort((a, b) => LABEL[k].name(a).localeCompare(LABEL[k].name(b)));

	function clearAll() {
		q = term = '';
		picks = { ...EMPTY };
	}

	const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
	const earliest = $derived(node.people.reduce((m, p) => (p.at < m ? p.at : m), node.people[0]?.at ?? ''));
	const tab = (on: boolean) => `rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}`;
</script>

<div class="space-y-5">
	<div class="flex items-center gap-3">
		<button type="button" class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-colors hover:bg-inset hover:text-text-primary" aria-label="Back to {node.subName}" title="Back to {node.subName}" onclick={onback}><ArrowLeft class="h-4 w-4" /></button>
		<div class="min-w-0 flex-1">
			<h2 class="flex items-center gap-2 truncate text-base font-bold text-text-primary">
				{node.name}{#if !node.active}<span class="rounded-md bg-inset px-1.5 py-0.5 text-[11px] font-semibold text-text-muted">Hidden</span>{/if}
			</h2>
			<p class="truncate text-xs text-text-muted">{node.catName} / {node.subName} · {plural(node.people.length, 'person', 'people')} · earliest submitted {formatDate(earliest)}</p>
		</div>
	</div>

	<section class="grid gap-5 rounded-xl border border-border-default p-4 md:grid-cols-3" aria-label="Who asked">
		<Breakdown title="department" items={facet('dept')} label={LABEL.dept.name} selected={picks.dept} onpick={(k) => (picks.dept = k)} />
		<Breakdown title="level" items={facet('level')} label={levelName} selected={picks.level} onpick={(k) => (picks.level = k)} />
		<Breakdown title="business" items={facet('business')} label={LABEL.business.name} selected={picks.business} onpick={(k) => (picks.business = k)} />
		<Breakdown title="location" items={facet('location')} label={LABEL.location.name} selected={picks.location} onpick={(k) => (picks.location = k)} />
		<Breakdown title="month submitted" items={facet('month', 'key')} label={monthName} selected={picks.month} onpick={(k) => (picks.month = k)} />
	</section>

	<div class="space-y-3">
		<div class="flex flex-wrap items-center gap-2">
			<label class="relative min-w-0 flex-1 basis-56">
				<span class="sr-only">Search name or ID</span>
				<Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
				<input class="{FIELD} w-full pl-9" placeholder="Search name or ID" bind:value={q} />
			</label>
			{#each ['dept', 'level', 'cluster', 'business', 'location'] as const as k (k)}
				<select class="{FIELD} w-40" aria-label={LABEL[k].title} bind:value={picks[k]}>
					<option value="">All {LABEL[k].title === 'Business' ? 'businesses' : `${LABEL[k].title.toLowerCase()}s`}</option>
					{#each options(k) as o (o)}<option value={o}>{LABEL[k].name(o)}</option>{/each}
				</select>
			{/each}
			<select class="{FIELD} w-48" aria-label="Sort by" bind:value={sort}>
				<option value="date">Sort by: Date submitted</option>
				<option value="name">Sort by: Name</option>
				<option value="dept">Sort by: Department</option>
			</select>
		</div>

		{#if active.length || term}
			<div class="flex flex-wrap items-center gap-1.5" aria-label="Filters">
				{#each active as k (k)}
					<button type="button" class="flex items-center gap-1 rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary hover:opacity-80" onclick={() => (picks[k] = '')} aria-label="Remove {LABEL[k].title} filter">
						{LABEL[k].title}: {LABEL[k].name(picks[k])}<X class="h-3 w-3" />
					</button>
				{/each}
				<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={clearAll}>Clear all</button>
				<span class="ml-auto text-xs text-text-muted">{plural(matching.length, 'person', 'people')} of {node.people.length.toLocaleString()}</span>
			</div>
		{/if}

		{#if !matching.length}
			<p class="-mx-6 border-y border-border-default px-4 py-10 text-center text-sm text-text-muted">
				Nobody matches. <button type="button" class="font-semibold text-primary hover:underline" onclick={clearAll}>Clear</button>
			</p>
		{:else}
			<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default">
				{#each pg.items as p (p.e.id)}
					<li class="flex items-start gap-3 px-4 py-2.5">
						<Avatar name={p.e.name} size="sm" />
						<div class="min-w-0 flex-1">
							<p class="flex flex-wrap items-baseline gap-x-2 text-sm">
								<span class="font-semibold text-text-primary">{p.e.name}</span>
								<span class="text-xs tabular-nums text-text-muted">{p.e.id}</span>
							</p>
							<p class="text-xs text-text-secondary">{p.e.department} · {p.e.designation}</p>
							{#if p.note}<p class="mt-0.5 text-xs text-text-muted">“{p.note}”</p>{/if}
						</div>
						<span class="shrink-0 text-xs text-text-muted">submitted {formatDate(p.at)}</span>
					</li>
				{/each}
			</ul>

			<div class="flex flex-wrap items-center justify-between gap-3">
				<p class="text-xs text-text-muted">Showing {pg.from.toLocaleString()}–{pg.to.toLocaleString()} of {pg.total.toLocaleString()}</p>
				{#if pg.pages > 1}
					<nav class="flex items-center gap-1" aria-label="Pages">
						<button type="button" class={tab(false)} disabled={pg.page === 1} onclick={() => (page = pg.page - 1)}>Previous</button>
						{#each pageNumbers(pg.page, pg.pages) as n, i (i)}
							{#if n === '…'}<span class="px-1 text-xs text-text-muted">…</span>{:else}<button type="button" class="{tab(n === pg.page)} tabular-nums" aria-current={n === pg.page ? 'page' : undefined} onclick={() => (page = n)}>{n}</button>{/if}
						{/each}
						<button type="button" class={tab(false)} disabled={pg.page === pg.pages} onclick={() => (page = pg.page + 1)}>Next</button>
					</nav>
				{/if}
			</div>
		{/if}
	</div>
</div>
