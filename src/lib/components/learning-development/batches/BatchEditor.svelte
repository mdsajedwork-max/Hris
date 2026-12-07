<!-- Add or change a batch (ld-tna-batches): audience by level, cluster, location and business, dates within the training period,
	 delivery, capacity and its expense lines (ld-tna-period-budget), with a live preview of who it would take and the budget
	 warnings it raises. Changing the audience of a short batch is the merge. An optional batch budget sits behind a disclosure. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { Button, Checkbox } from '$lib/components/ui';
	import { FIELD, NUMBER_FIELD } from '$lib/components/exit-settings/fieldClass';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { peopleFor } from '$lib/data/learning-development/role.svelte';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { dateError, fill, linesOfCourse } from '$lib/data/learning-development/tna/batches';
	import { courseFeeLine, warnings, warningText } from '$lib/data/learning-development/tna/budget';
	import { trainingOf } from '$lib/data/learning-development/tna/cycle';
	import ExpenseTable from './ExpenseTable.svelte';
	import { prefill } from '$lib/data/learning-development/guide/actions';
	import { EXPENSE_HEADS, type Batch, type Cycle, type ExpenseHead, type ExpenseLine } from '$lib/data/learning-development/tna/types';
	import { addCalendarDays, todayIso } from '$lib/data/offboardingDates';

	let { cycle, courseKey, title, batch, start, onclose }: { cycle: Cycle; courseKey: string; title: string; batch?: Batch; start?: string; onclose: () => void } = $props();

	const copy = (lines: ExpenseLine[]) => structuredClone($state.snapshot(lines)) as ExpenseLine[];
	// The form starts from the batch, or from the training period's first open day and the course's cost per head as a Course fee
	let f = $state(
		untrack(() => {
			if (batch) return { audience: structuredClone($state.snapshot(batch.audience)), startDate: batch.startDate, endDate: batch.endDate, delivery: batch.delivery, capacity: batch.capacity, expenses: copy(batch.expenses), trainer: batch.trainer ? `${batch.trainer.source}:${batch.trainer.id}` : '', venue: batch.venue ?? '' };
			// ponytail: the guide's add-batch task (ld-demo-guide-practice) starts the form from its values; a general prefill if more forms need one
			const g = prefill.batch?.courseKey === courseKey ? prefill.batch.fields : undefined;
			if (g) return { audience: structuredClone(g.audience), startDate: g.startDate, endDate: g.endDate, delivery: g.delivery as Batch['delivery'], capacity: g.capacity, expenses: copy(g.expenses), trainer: g.trainer ? `${g.trainer.source}:${g.trainer.id}` : '', venue: g.venue };
			const from = trainingOf(cycle).from;
			const today = todayIso();
			const earliest = today > from ? addCalendarDays(today, 14) : from;
			// A month picked on the calendar starts on its 1st, or the earliest allowed day once that has passed
			const firstDay = start && start > earliest ? start : earliest;
			const cost = trainingStore.courses.find((c) => c.id === courseKey)?.costPerHead ?? 0;
			return { audience: { levels: [] as string[], clusters: [] as string[], locations: [] as string[], businesses: [] as string[] }, startDate: firstDay, endDate: addCalendarDays(firstDay, 1), delivery: 'in-person' as Batch['delivery'], capacity: 25, expenses: [courseFeeLine(`exp-new-${courseKey}`, cost)], trainer: '', venue: '' };
		})
	);
	let err = $state('');

	// Who could be in it: the course's unplaced approved lines, plus this batch's own people when editing
	const candidates = $derived(linesOfCourse(cycle, cycleStore.visibleMdps, courseKey).filter((p) => p.line.status === 'HR Approved' || batch?.placed.includes(p.ref)));
	const waits = $derived(cycleStore.batches.filter((b) => b.cycleId === cycle.id && b.courseKey === courseKey && b.id !== batch?.id).flatMap((b) => b.waitlist));
	const preview = $derived(fill(f.audience, Math.max(1, Math.floor(f.capacity) || 1), candidates, batch ? [...batch.placed, ...batch.waitlist, ...waits] : waits));
	const dErr = $derived(dateError(cycle, f.startDate, f.endDate));
	// Budget warnings only; saving stays allowed (ld-tna-period-budget)
	const people = $derived(preview.placed.length || Math.max(1, Math.floor(f.capacity) || 1));
	const warns = $derived(warnings(cycle, cycleStore.mdps, cycleStore.batches, { id: batch?.id, courseKey, startDate: f.startDate, placed: preview.placed, capacity: Math.max(1, Math.floor(f.capacity) || 1), expenses: f.expenses }));

	// This batch's own budget, optional, split by head
	let ownOpen = $state(untrack(() => !!(batch && cycle.budget?.byBatch?.[batch.id])));
	let own = $state(untrack(() => {
		const a = batch ? cycle.budget?.byBatch?.[batch.id] : undefined;
		return { amount: a ? String(a.amount) : '', heads: Object.fromEntries(EXPENSE_HEADS.map((h) => [h, a?.heads?.[h] !== undefined ? String(a.heads[h]) : ''])) as Record<ExpenseHead, string> };
	}));
	function saveOwn(id: string): string {
		if (!cycle.budget) return '';
		const byBatch = { ...(cycle.budget.byBatch ?? {}) };
		if (!ownOpen || own.amount === '') delete byBatch[id];
		else {
			const heads = Object.fromEntries(EXPENSE_HEADS.filter((h) => own.heads[h] !== '').map((h) => [h, Number(own.heads[h])]));
			byBatch[id] = { amount: Number(own.amount), ...(Object.keys(heads).length ? { heads } : {}) };
		}
		return cycleStore.setBudget(cycle.id, { ...$state.snapshot(cycle.budget), byBatch }) ?? '';
	}

	const opts = $derived({
		levels: [...new Map(candidates.map((p) => [p.snapshot.levelId, p.snapshot.levelName])).entries()].filter(([k]) => k),
		clusters: [...new Map(candidates.map((p) => [p.snapshot.clusterId ?? '', p.snapshot.clusterName])).entries()].filter(([k]) => k),
		locations: [...new Set(candidates.map((p) => p.snapshot.location))].map((v) => [v, v] as [string, string]),
		businesses: [...new Set(candidates.map((p) => p.snapshot.business))].map((v) => [v, v] as [string, string])
	});
	const toggle = (k: keyof Batch['audience'], v: string) => (f.audience[k] = f.audience[k].includes(v) ? f.audience[k].filter((x) => x !== v) : [...f.audience[k], v]);

	const internals = peopleFor('trainer').map((id) => employeeById(id)).filter((e) => e !== undefined);
	const externals = trainingStore.facilitators.filter((x) => x.active);

	function save() {
		const [source, id] = f.trainer.split(':') as ['internal' | 'external', string];
		const fields = { ...f, capacity: Math.floor(Number(f.capacity)), expenses: copy(f.expenses), trainer: f.trainer ? { source, id } : undefined, venue: f.venue };
		const r = batch ? cycleStore.updateBatch(batch.id, fields) : cycleStore.addBatch(cycle.id, courseKey, { ...fields, title });
		err = typeof r === 'string' && batch ? r : typeof r === 'object' && r ? r.error : '';
		if (!err) err = saveOwn(batch?.id ?? (r as string));
		if (!err) onclose();
	}
	const label = 'text-[11px] font-semibold text-text-muted';
	const GROUPS: [keyof Batch['audience'], string][] = [['levels', 'Levels'], ['clusters', 'Clusters'], ['locations', 'Locations'], ['businesses', 'Businesses']];
</script>

<div class="space-y-4 rounded-xl border border-border-default p-4">
	<p class="text-sm font-bold text-text-primary">{batch ? 'Change batch' : 'New batch'} · {title}</p>
	<div class="grid gap-3 md:grid-cols-4">
		{#each GROUPS as [k, name] (k)}
			<section class="overflow-hidden rounded-lg border border-border-default" aria-label={name}>
				<p class="border-b border-border-default bg-surface-alt px-3 py-1.5 text-[11px] font-semibold text-text-muted">{name}{f.audience[k].length ? ` · ${f.audience[k].length}` : ' · all'}</p>
				<ul class="max-h-40 divide-y divide-border-default overflow-y-auto">
					{#each opts[k] as [v, text] (v)}
						<li class="px-3 py-1.5"><Checkbox bind:checked={() => f.audience[k].includes(v), () => toggle(k, v)}><span class="text-xs">{text}</span></Checkbox></li>
					{:else}
						<li class="px-3 py-1.5 text-xs text-text-muted">—</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
	<div class="flex flex-wrap items-end gap-3">
		<label class="space-y-1"><span class="block {label}">Starts</span><input type="date" class="{FIELD} w-40" bind:value={f.startDate} /></label>
		<label class="space-y-1"><span class="block {label}">Ends</span><input type="date" class="{FIELD} w-40" bind:value={f.endDate} /></label>
		<label class="space-y-1"><span class="block {label}">Delivery</span><select class="{FIELD} w-36" bind:value={f.delivery}><option value="in-person">In person</option><option value="online">Online</option></select></label>
		<label class="space-y-1"><span class="block {label}">Capacity</span><input type="number" min="1" class={NUMBER_FIELD} bind:value={f.capacity} /></label>
		<!-- Who teaches it and where (ld-tna-admin-notices; doc §6 T5) -->
		<label class="space-y-1" data-guide="batch-trainer"><span class="block {label}">Trainer</span><select class="{FIELD} w-56" bind:value={f.trainer}><option value="">Not set yet</option><optgroup label="Internal trainers">{#each internals as e (e.id)}<option value="internal:{e.id}">{e.name}</option>{/each}</optgroup><optgroup label="Outside trainers">{#each externals as x (x.id)}<option value="external:{x.id}">{x.name} · {x.organization}</option>{/each}</optgroup></select></label>
		{#if f.delivery === 'in-person'}<label class="space-y-1"><span class="block {label}">Venue</span><input class="{FIELD} w-48" placeholder="e.g. Training Room 2" bind:value={f.venue} /></label>{/if}
	</div>
	<div class="space-y-2">
		<p class="{label}">Expenses</p>
		<ExpenseTable bind:lines={f.expenses} {people} mode="plan" />
	</div>
	{#if cycle.budget}
		<div class="space-y-2">
			<button type="button" class="text-xs font-semibold text-primary hover:underline" aria-expanded={ownOpen} onclick={() => (ownOpen = !ownOpen)}>{ownOpen ? '− Batch budget' : '+ Batch budget (optional)'}</button>
			{#if ownOpen}
				<div class="flex flex-wrap items-end gap-3 rounded-lg border border-border-default p-3">
					<label class="space-y-1"><span class="block {label}">Amount</span><input type="number" min="0" step="1" class={NUMBER_FIELD} bind:value={own.amount} /></label>
					{#each EXPENSE_HEADS as h (h)}<label class="space-y-1"><span class="block {label}">{h}</span><input type="number" min="0" step="1" class={NUMBER_FIELD} placeholder="—" bind:value={own.heads[h]} /></label>{/each}
				</div>
			{/if}
		</div>
	{/if}
	<p class="text-xs text-text-secondary" role="status">Takes {preview.placed.length}{preview.waitlist.length ? `, ${preview.waitlist.length} on the waitlist` : ''}{f.delivery === 'in-person' && preview.placed.length < (cycle.minBatch ?? 10) ? ` · below the minimum of ${cycle.minBatch ?? 10}` : ''}</p>
	{#each warns as w (w.kind + w.label)}<p class="text-xs font-medium text-status-late-text">{warningText(w)}</p>{/each}
	{#if dErr || err}<p class="text-xs font-medium text-status-absent" role="alert">{err || dErr}</p>{/if}
	<div class="flex justify-end gap-2">
		<Button size="sm" variant="outline" onclick={onclose}>Cancel</Button>
		<Button size="sm" disabled={!!dErr} onclick={save}>{batch ? 'Save batch' : 'Add batch'}</Button>
	</div>
</div>
