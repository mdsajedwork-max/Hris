<!-- One TNA cycle (ld-tna-cycle-mdp): status line, basics, category rules, eligibility, pre-check and offerings.
	 A Draft is edited and published here; a Published cycle is read-only except its close date, supervisor deadline and budget
	 total. Basics hold the MDP window, the training period and the budget total (ld-tna-period-budget). Destructive actions sit apart. -->
<script lang="ts">
	import { ArrowLeft } from '@lucide/svelte';
	import { Button, Checkbox } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import SettingRow from '$lib/components/exit-settings/SettingRow.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { BUSINESSES, EMPLOYEES } from '$lib/data/learning-development/employees';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { slaDays } from '$lib/data/learning-development/tna/approvals';
	import { isOpen, trainingOf, type Errors } from '$lib/data/learning-development/tna/cycle';
	import { TNA_CATEGORIES, type CategoryRule, type Cycle, type TnaCategory } from '$lib/data/learning-development/tna/types';
	import { diffDays, formatDate, todayIso } from '$lib/data/offboardingDates';

	let { cycle, onback, ondeleted }: { cycle: Cycle; onback: () => void; ondeleted: () => void } = $props();

	const today = todayIso();
	const draft = $derived(cycle.status === 'draft');
	// The form works on a copy; Save writes it to the store
	const copy = () => ({ period: cycle.period, opens: cycle.opens, closes: cycle.closes, training: { ...trainingOf(cycle) }, budgetTotal: cycle.budget ? String(cycle.budget.total) : '', rules: structuredClone($state.snapshot(cycle.rules)) as Record<TnaCategory, CategoryRule>, businesses: [...cycle.businesses], levels: [...cycle.levels], sla: { ...slaDays(cycle) } });
	let f = $state(copy());
	let errors = $state<Errors>({});
	let note = $state('');
	let confirming = $state<'publish' | 'delete' | 'close' | null>(null);
	const closed = $derived(cycle.status === 'closed');
	const mine = $derived(cycleStore.mdps.filter((m) => m.cycleId === cycle.id));
	const left = (st: string) => mine.filter((m) => m.status === st).length;
	const dirty = $derived(JSON.stringify(f) !== JSON.stringify(copy()));

	const check = $derived(cycleStore.checkOf({ ...cycle, rules: f.rules, businesses: f.businesses, levels: f.levels }));
	const counts = $derived(TNA_CATEGORIES.filter((k) => k !== 'Additional').map((k) => ({ k, n: check.offerings.filter((o) => o.category === k).length })));
	const levelCount = (id: string) => groupStore.levelAssignment.byGroup.get(id)?.length ?? 0;
	const businessCount = (b: string) => EMPLOYEES.filter((e) => e.business === b).length;
	const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

	function save(): boolean {
		note = '';
		const sla = { reminder: Number(f.sla.reminder), escalation: Number(f.sla.escalation) };
		const { budgetTotal: bt, ...fields } = f;
		const budgetTotal = bt === '' ? undefined : Number(bt);
		const r = cycleStore.updateCycle(cycle.id, draft ? { ...fields, sla, budgetTotal } : { closes: f.closes, sla, budgetTotal }, today);
		errors = r ?? {};
		if (!r) note = 'Saved';
		return !r;
	}
	// Why Publish did not go through, shown beside the button (the top note is out of sight down here)
	let publishErr = $state('');
	function publish() {
		confirming = null;
		publishErr = '';
		// Saving first also marks the fields that block publishing
		if (!save()) return void (publishErr = 'Fix the marked fields above, then publish.');
		const r = cycleStore.publish(cycle.id);
		if (r) return void ((publishErr = r === 'Fix the cycle first' ? 'Fix the marked fields above, then publish.' : r.endsWith('is still published') ? `${r}. Close it first, then publish this one.` : `${r}.`), (note = ''));
		note = 'Published. Employees can now fill their MDP.';
		f = copy();
	}
	function remove() {
		if (!cycleStore.deleteCycle(cycle.id)) ondeleted();
	}
	const daysLeft = $derived(cycle.status === 'published' && isOpen(cycle, today) ? diffDays(today, cycle.closes) : null);
	function close() {
		confirming = null;
		const r = cycleStore.closeCycle(cycle.id, today);
		note = r ?? 'Closed. HR decides what is left in HR review.';
	}
</script>

<div class="space-y-8">
	<div class="flex items-center gap-3">
		<button type="button" class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-colors hover:bg-inset hover:text-text-primary" aria-label="All cycles" title="All cycles" onclick={onback}><ArrowLeft class="h-4 w-4" /></button>
		<div class="min-w-0 flex-1">
			<h2 class="flex items-center gap-2 text-base font-bold text-text-primary">
				{cycle.period}
				<span class="rounded-md px-1.5 py-0.5 text-[11px] font-semibold {draft || closed ? 'bg-inset text-text-muted' : 'bg-primary-soft text-primary'}">{draft ? 'Draft' : closed ? 'Closed' : 'Published'}</span>
			</h2>
			<p class="truncate text-xs text-text-muted">
				Opens {formatDate(cycle.opens)} · closes {formatDate(cycle.closes)}{#if daysLeft !== null} · {daysLeft} day{daysLeft === 1 ? '' : 's'} left{:else if closed} · closed {formatDate(cycle.closedAt)}{:else if !draft && today < cycle.opens} · not open yet{:else if !draft} · close date passed{/if}
			</p>
		</div>
	</div>

	{#if note}<p class="rounded-lg bg-primary-soft px-3 py-2 text-xs font-medium text-primary" role="status">{note}</p>{/if}

	<section data-guide="cycle-dates">
		<h3 class="mb-3 text-sm font-bold text-text-primary">Basics</h3>
		<div class="-mx-6 overflow-hidden border-y border-border-default">
			<SettingRow label="Appraisal period" hint="For example 2026-2027" error={errors.period}>
				<input class="{FIELD} w-40" aria-label="Appraisal period" bind:value={f.period} disabled={!draft} />
			</SettingRow>
			<SettingRow label="Opens" error={errors.opens}>
				<input type="date" class="{FIELD} w-44" aria-label="Opens" bind:value={f.opens} disabled={!draft} />
			</SettingRow>
			<SettingRow label="Closes" hint={draft ? 'Employees can submit until the end of this day' : 'Can be moved later, not earlier than today'} error={errors.closes}>
				<input type="date" class="{FIELD} w-44" aria-label="Closes" bind:value={f.closes} min={draft ? f.opens : today} disabled={closed} />
			</SettingRow>
			<!-- When the trainings run and the budget applies (ld-tna-period-budget) -->
			<SettingRow label="Training period" hint={draft ? 'When the trainings run and the budget applies: after the MDP window, up to 12 months' : 'Set while the cycle was Draft'} error={errors.training}>
				<div class="flex flex-wrap items-center gap-2 text-xs text-text-muted">
					<input type="date" class="{FIELD} w-44" aria-label="Training from" bind:value={f.training.from} min={f.closes} disabled={!draft} />
					to
					<input type="date" class="{FIELD} w-44" aria-label="Training to" bind:value={f.training.to} min={f.training.from} disabled={!draft} />
				</div>
			</SettingRow>
			<SettingRow label="Budget total" hint={draft ? 'Needed before publishing; allocations are made later on the Calendar tab' : 'Can be raised or lowered any time'} error={errors.budget}>
				<input type="number" min="0" step="1" class="{FIELD} w-44 text-right" aria-label="Budget total" placeholder="Not set" bind:value={f.budgetTotal} disabled={closed} />
			</SettingRow>
			<!-- The supervisor deadline (ld-tna-admin-notices; doc §7 cycle.sup_sla_days) -->
			<SettingRow label="Supervisor deadline" hint="Working days after submit: a reminder first, then the MDP goes to the head of department" error={errors.sla}>
				<div class="flex items-center gap-2 text-xs text-text-muted">
					<label class="flex items-center gap-1.5">Reminder <input type="number" min="1" max="30" class="{FIELD} w-20 text-right" aria-label="Reminder after working days" bind:value={f.sla.reminder} disabled={closed} /></label>
					<label class="flex items-center gap-1.5">Escalate <input type="number" min="1" max="30" class="{FIELD} w-20 text-right" aria-label="Escalate after working days" bind:value={f.sla.escalation} disabled={closed} /></label>
				</div>
			</SettingRow>
		</div>
	</section>

	<section>
		<h3 class="mb-1 text-sm font-bold text-text-primary">Category rules</h3>
		<p class="mb-3 text-xs text-text-muted">How many trainings each employee picks in each category.</p>
		<div class="-mx-6 overflow-hidden border-y border-border-default">
			{#each TNA_CATEGORIES as k (k)}
				<SettingRow label={k} hint={k === 'Additional' ? 'Trainings not in the catalogue' : undefined} error={errors[`rule.${k}`]}>
					<div class="flex items-center gap-2 text-xs text-text-muted">
						<label class="flex items-center gap-1.5">Min <input type="number" min="0" max="10" class="{FIELD} w-20 text-right" aria-label="{k} minimum" bind:value={f.rules[k].min} disabled={!draft} /></label>
						<label class="flex items-center gap-1.5">Max <input type="number" min="0" max="10" class="{FIELD} w-20 text-right" aria-label="{k} maximum" bind:value={f.rules[k].max} disabled={!draft} /></label>
					</div>
				</SettingRow>
			{/each}
		</div>
	</section>

	<section>
		<h3 class="mb-1 text-sm font-bold text-text-primary">Who takes part</h3>
		<p class="mb-3 text-xs text-text-muted">Nothing ticked means everyone.</p>
		<div class="grid gap-4 md:grid-cols-2">
			{#each [{ label: 'Businesses', items: BUSINESSES.map((b) => ({ id: b, name: b, n: businessCount(b) })), key: 'businesses' as const }, { label: 'Levels', items: groupStore.levels.map((l) => ({ id: l.id, name: l.name, n: levelCount(l.id) })), key: 'levels' as const }] as group (group.key)}
				<section class="overflow-hidden rounded-xl border border-border-default" aria-label={group.label}>
					<p class="border-b border-border-default bg-surface-alt px-4 py-2 text-xs font-semibold text-text-muted">{group.label}{#if f[group.key].length}<span class="font-normal"> · {f[group.key].length} picked</span>{/if}</p>
					<ul class="divide-y divide-border-default">
						{#each group.items as it (it.id)}
							<li class="flex items-center gap-3 px-4 py-2.5">
								<Checkbox class="min-w-0 flex-1" disabled={!draft} bind:checked={() => f[group.key].includes(it.id), () => (f[group.key] = toggle(f[group.key], it.id))}>{it.name}</Checkbox>
								<span class="shrink-0 text-xs tabular-nums text-text-muted">{it.n} {it.n === 1 ? 'person' : 'people'}</span>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	</section>

	<section data-guide="tna-precheck">
		<h3 class="mb-1 text-sm font-bold text-text-primary">Pre-check</h3>
		<p class="mb-3 text-xs text-text-muted">For the people this cycle covers. It informs; it doesn't stop publishing.</p>
		<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default text-sm">
			{#each check.unmapped as r (r.key)}
				<li class="flex flex-wrap items-center gap-3 px-4 py-2.5"><span class="flex-1">"{r.name}" has no level: {r.count} {r.count === 1 ? 'person' : 'people'} can't fill an MDP</span><a href="/learning-development/tna?view=level" class="text-xs font-semibold text-primary hover:underline">Open Levels</a></li>
			{/each}
			{#if check.noSupervisor.length}<li class="px-4 py-2.5">{check.noSupervisor.length} {check.noSupervisor.length === 1 ? 'person has' : 'people have'} no supervisor in the employee master; they will enter one by hand: {check.noSupervisor.map((e) => e.name).join(', ')}</li>{/if}
			{#if check.noCluster.length}<li class="flex flex-wrap items-center gap-3 px-4 py-2.5"><span class="flex-1">{check.noCluster.length} {check.noCluster.length === 1 ? 'person has' : 'people have'} no cluster and will see Common Training only</span><a href="/learning-development/tna?view=cluster" class="text-xs font-semibold text-primary hover:underline">Open Clusters</a></li>{/if}
			{#if check.draftPending}<li class="px-4 py-2.5">The course lister has changes not published; they won't be part of this cycle until published.</li>{/if}
			{#each check.functionalOpen as p (p)}<li class="px-4 py-2.5">{p} has no cluster limit, so it is offered to every cluster.</li>{/each}
			{#each check.commonLimited as p (p)}<li class="px-4 py-2.5">{p} has a cluster limit, which a cycle ignores: Common Training is offered by level.</li>{/each}
			{#each check.shortfalls as s (s)}<li class="px-4 py-2.5 text-status-late-text">{s}.</li>{/each}
			{#if !check.unmapped.length && !check.noSupervisor.length && !check.noCluster.length && !check.draftPending && !check.functionalOpen.length && !check.commonLimited.length && !check.shortfalls.length}
				<li class="px-4 py-2.5 text-text-muted">Nothing to look at.</li>
			{/if}
		</ul>
	</section>

	<section>
		<h3 class="mb-1 text-sm font-bold text-text-primary">Offerings</h3>
		<p class="mb-3 text-xs text-text-muted">{draft ? 'What publishing now would offer, from the published catalogue.' : `Fixed when the cycle was published on ${formatDate(cycle.publishedAt)}.`}</p>
		<div class="flex flex-wrap gap-2">
			{#each counts as c (c.k)}<span class="rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">{c.k} · {c.n}</span>{/each}
		</div>
	</section>

	<div class="flex flex-wrap items-center gap-3 border-t border-border-default pt-5" data-guide="cycle-close">
		{#if cycle.status === 'published'}
			{#if confirming === 'close'}
				<span class="text-xs text-text-secondary">Close {cycle.period}? {left('pending-supervisor')} with supervisors and {left('pending-hr')} with HR are decided by HR afterwards; {left('draft')} drafts never count.</span>
				<Button variant="danger" size="sm" onclick={close}>Yes, close</Button>
				<Button variant="outline" size="sm" onclick={() => (confirming = null)}>Keep open</Button>
			{:else if today >= cycle.closes}
				<button type="button" class="text-xs font-semibold text-status-absent hover:underline" onclick={() => (confirming = 'close')}>Close cycle</button>
			{:else}
				<span class="text-xs text-text-muted">Can be closed from {formatDate(cycle.closes)}.</span>
			{/if}
		{/if}
		{#if draft}
			{#if confirming === 'delete'}
				<span class="text-xs text-text-secondary">Delete this draft cycle?</span>
				<Button variant="danger" size="sm" onclick={remove}>Yes, delete</Button>
				<Button variant="outline" size="sm" onclick={() => (confirming = null)}>Keep it</Button>
			{:else}
				<button type="button" class="text-xs font-semibold text-status-absent hover:underline" onclick={() => (confirming = 'delete')}>Delete draft</button>
			{/if}
		{/if}
		<div class="ml-auto flex flex-wrap items-center gap-2">
			{#if publishErr && !confirming}<span class="text-xs font-medium text-status-absent" role="alert">{publishErr}</span>{/if}
			{#if confirming === 'publish'}
				<span class="text-xs text-text-secondary">Publish {f.period} with {check.offerings.length} offerings? {check.unmapped.reduce((n, r) => n + r.count, 0)} people without a level can't take part.</span>
				<Button variant="outline" size="sm" onclick={() => (confirming = null)}>Not yet</Button>
				<GlowCta size="sm" onclick={publish}>Yes, publish</GlowCta>
			{:else if confirming !== 'close'}
				{#if !closed}<Button variant="outline" size="sm" disabled={!dirty} onclick={save}>Save</Button>{/if}
				{#if draft}<GlowCta size="sm" onclick={() => (confirming = 'publish')}>Publish</GlowCta>{/if}
			{/if}
		</div>
	</div>
</div>
