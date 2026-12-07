<!-- Import Master Sheet (ld-tna-master-import; doc §12): the sheet's three tabs as CSV files, a preview of everything that would
	 change and everything unmapped, then Apply for a draft cycle. Published and closed cycles keep their offerings. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { EMPLOYEES } from '$lib/data/learning-development/employees';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { applySheet, diffSheet, parseTab, sampleSheet, TAB_LABEL, TEMPLATES, type ParsedTab, type Sheet, type Tab } from '$lib/data/learning-development/tna/masterSheet';
	import { todayIso } from '$lib/data/offboardingDates';

	let { sample = false, onclose }: { sample?: boolean; onclose: () => void } = $props();
	const TABS: Tab[] = ['designations', 'common', 'functional'];

	let sheet = $state<Sheet>({});
	let refused = $state<string[]>([]);
	let target = $state('');
	let confirming = $state(false);
	let note = $state('');

	function take(name: string, text: string) {
		const r = parseTab(text, groupStore.levels, groupStore.clusters);
		if ('error' in r) refused = [...refused, `${name}: ${r.error}`];
		else sheet = { ...sheet, [r.tab]: r };
	}
	async function pick(e: Event & { currentTarget: HTMLInputElement }) {
		refused = [];
		for (const f of [...(e.currentTarget.files ?? [])]) take(f.name, await f.text());
		e.currentTarget.value = '';
	}
	// The guide opens the panel with the sample sheet loaded
	if (untrack(() => sample)) {
		const s = sampleSheet(trainingStore.categories, groupStore.designations, groupStore.levels);
		take('Designations', s.designations);
		take('Common Training', s.common);
	}

	const loaded = $derived(TABS.filter((t) => sheet[t]));
	const diff = $derived(loaded.length ? diffSheet(sheet, trainingStore.categories, trainingStore.courses, groupStore.designations, groupStore.levels, groupStore.clusters, EMPLOYEES) : null);
	const drafts = $derived(cycleStore.cycles.filter((c) => c.status === 'draft'));
	const levelName = (id: string | null | undefined) => groupStore.levels.find((l) => l.id === id)?.name ?? '—';
	const levelsText = (ids: string[]) => ids.map(levelName).join(', ');

	function download(t: Tab) {
		const href = URL.createObjectURL(new Blob(['﻿' + TEMPLATES[t]], { type: 'text/csv;charset=utf-8' }));
		Object.assign(document.createElement('a'), { href, download: `Master-Sheet-${TAB_LABEL[t].replace(/\s+/g, '-')}.csv` }).click();
		URL.revokeObjectURL(href);
	}
	function apply() {
		if (!diff) return;
		const cycleId = target === 'new' ? cycleStore.createCycle(todayIso()) : target;
		const period = cycleStore.byId(cycleId)?.period ?? '';
		const r = applySheet(diff, trainingStore.categories, trainingStore.courses, groupStore.designations, groupStore.levels, groupStore.clusters);
		const counts = `${diff.added.length} new, ${diff.changed.length} changed, ${diff.removed.length} switched off, ${diff.designations.length} designations`;
		trainingStore.applyCatalogue(r.categories, r.courses, `Imported for ${period}: ${counts}`);
		groupStore.setDesignations(r.designations);
		note = `Applied for ${period}: ${counts}. ${period} offers the new catalogue when published; earlier cycles keep theirs.`;
		sheet = {};
		confirming = false;
	}
	const head = 'flex items-center gap-2 border-b border-border-default bg-surface-alt px-3 py-1.5 text-[11px] font-semibold text-text-muted';
	const pillTone = { added: 'bg-status-present-bg text-status-present-text', changed: 'bg-primary-soft text-primary', removed: 'bg-status-absent-bg text-status-absent-text' } as const;
</script>

<section class="space-y-4 rounded-xl border border-border-default p-4" data-guide="master-import" aria-label="Import Master Sheet">
	<div class="flex items-center gap-3">
		<p class="flex-1 text-sm font-bold text-text-primary">Import Master Sheet</p>
		<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={onclose}>Close</button>
	</div>
	{#if note}<p class="rounded-lg bg-primary-soft px-3 py-2 text-xs font-medium text-primary" role="status">{note}</p>{/if}

	<div class="flex flex-wrap items-center gap-3">
		<label class="cursor-pointer rounded-lg border border-dashed border-border-default px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-soft">
			Choose CSV files
			<input type="file" accept=".csv,text/csv" multiple class="sr-only" onchange={pick} />
		</label>
		<span class="text-xs text-text-muted">One file per tab, recognised by its header. Templates:</span>
		{#each TABS as t (t)}<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => download(t)}>{TAB_LABEL[t]}</button>{/each}
	</div>
	{#if refused.length}<ul class="space-y-1 text-xs font-medium text-status-absent" role="alert">{#each refused as r (r)}<li>{r}</li>{/each}</ul>{/if}

	{#if diff}
		<p class="text-xs text-text-secondary">Loaded: {loaded.map((t) => TAB_LABEL[t]).join(', ')}. {TABS.filter((t) => !sheet[t]).map((t) => TAB_LABEL[t]).join(', ') || 'Nothing'} left unchanged.{diff.duplicates ? ` ${diff.duplicates} duplicate row${diff.duplicates === 1 ? '' : 's'} dropped.` : ''}</p>
		<div class="grid gap-3 lg:grid-cols-2">
			<div class="overflow-hidden rounded-lg border border-border-default">
				<p class={head}>Offerings <span class="ml-auto font-normal">{diff.added.length} new · {diff.changed.length} changed · {diff.removed.length} removed</span></p>
				<ul class="max-h-64 divide-y divide-border-default overflow-y-auto text-xs">
					{#each [...diff.added.map((x) => ['added', x] as const), ...diff.changed.map((x) => ['changed', x] as const), ...diff.removed.map((x) => ['removed', x] as const)] as [kind, x], i (i)}
						<li class="flex items-center gap-2 px-3 py-1.5">
							<span class="rounded-md px-1.5 py-0.5 text-[10px] font-semibold {pillTone[kind]}">{kind === 'added' ? 'New' : kind === 'changed' ? 'Changed' : 'Removed'}</span>
							<span class="min-w-0 flex-1 truncate"><span class="font-semibold text-text-primary">{x.title}</span> <span class="text-text-muted">· {x.subName}</span></span>
							<span class="shrink-0 text-text-muted">{kind === 'changed' ? `${levelsText(x.was ?? [])} → ${levelsText(x.levels)}` : levelsText(x.levels)}</span>
						</li>
					{:else}
						<li class="px-3 py-1.5 text-text-muted">No offering changes.</li>
					{/each}
				</ul>
			</div>
			<div class="space-y-3">
				<div class="overflow-hidden rounded-lg border border-border-default">
					<p class={head}>Designations <span class="ml-auto font-normal">{diff.designations.length} new or changed</span></p>
					<ul class="max-h-28 divide-y divide-border-default overflow-y-auto text-xs">
						{#each diff.designations as x (x.name)}<li class="px-3 py-1.5"><span class="font-semibold text-text-primary">{x.name}</span> <span class="text-text-muted">· {x.was === undefined ? 'new' : levelName(x.was)} → {levelName(x.level)}</span></li>{:else}<li class="px-3 py-1.5 text-text-muted">None.</li>{/each}
					</ul>
				</div>
				<div class="overflow-hidden rounded-lg border border-border-default">
					<p class={head}>Unmapped designations <span class="ml-auto font-normal">people with no level</span></p>
					<ul class="max-h-24 divide-y divide-border-default overflow-y-auto text-xs">
						{#each diff.unmapped as x (x.name)}<li class="px-3 py-1.5 text-status-late-text">{x.name} · {x.count} {x.count === 1 ? 'person' : 'people'}</li>{:else}<li class="px-3 py-1.5 text-text-muted">Every designation in the employee master has a level.</li>{/each}
					</ul>
				</div>
				<div class="overflow-hidden rounded-lg border border-border-default">
					<p class={head}>Departments no cluster covers</p>
					<ul class="max-h-24 divide-y divide-border-default overflow-y-auto text-xs">
						{#each diff.uncovered as x (x.department)}<li class="px-3 py-1.5 text-status-late-text">{x.department} · {x.count} {x.count === 1 ? 'person' : 'people'}</li>{:else}<li class="px-3 py-1.5 text-text-muted">Every department is in a cluster.</li>{/each}
					</ul>
				</div>
			</div>
		</div>
		{#if diff.problems.length}
			<div class="overflow-hidden rounded-lg border border-status-absent/30">
				<p class={head}>Problems: skipped rows</p>
				<ul class="max-h-28 divide-y divide-border-default overflow-y-auto text-xs">{#each diff.problems as x, i (i)}<li class="px-3 py-1.5"><span class="text-text-muted">{TAB_LABEL[x.tab]} row {x.row}:</span> {x.reason}</li>{/each}</ul>
			</div>
		{/if}

		<div class="flex flex-wrap items-center gap-3 border-t border-border-default pt-3">
			<label class="flex items-center gap-2 text-xs text-text-secondary">For the cycle
				<select class="{FIELD} w-48" bind:value={target}>
					<option value="">Choose…</option>
					{#each drafts as c (c.id)}<option value={c.id}>{c.period} · Draft</option>{/each}
					<option value="new">New draft cycle</option>
				</select>
			</label>
			{#if trainingStore.draft}<span class="text-xs text-status-late-text">You have unpublished catalogue changes; applying the sheet discards them.</span>{/if}
			<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => ((sheet = {}), (refused = []), (confirming = false))}>Cancel</button>
			<span class="ml-auto flex items-center gap-2">
				{#if confirming}
					<span class="text-xs text-text-secondary">Apply to the catalogue{target === 'new' ? ' for a new draft cycle' : ` for ${cycleStore.byId(target)?.period}`}?</span>
					<Button size="sm" onclick={apply}>Yes, apply</Button>
					<Button size="sm" variant="outline" onclick={() => (confirming = false)}>Not yet</Button>
				{:else}
					<Button size="sm" disabled={!target} onclick={() => (confirming = true)}>Apply</Button>
				{/if}
			</span>
		</div>
	{/if}
</section>
