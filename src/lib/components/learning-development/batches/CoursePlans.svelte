<!-- E-learning courses on the Plan tab (ld-tna-period-budget): every course the cycle's approved MDPs asked for in their Course
	 column, with how many are enrolled and what it costs. Courses run online for everyone at once, so they have no batches: HR
	 plans each one's expenses (a licence per person, a platform fee…) and later records what was really spent. Both count in
	 the budget beside the trainings. -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import ExpenseTable from './ExpenseTable.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { actualOf, asCost, courseDemand, courseFeeLine, coursePlanOf, plannedOf, type CourseDemand } from '$lib/data/learning-development/tna/budget';
	import type { Cycle, ExpenseLine } from '$lib/data/learning-development/tna/types';

	let { cycle }: { cycle: Cycle } = $props();
	const rows = $derived(courseDemand(cycle, cycleStore.mdps));
	let editing = $state<{ key: string; mode: 'plan' | 'actual'; lines: ExpenseLine[] } | null>(null);
	let note = $state('');
	const money = (n: number) => n.toLocaleString();

	function courseTitle(d: Pick<CourseDemand, 'trainingId' | 'title'>) {
		return d.trainingId ? (trainingStore.byId(d.trainingId)?.title ?? 'Removed course') : (d.title ?? '');
	}
	/** A course not costed yet starts from its catalogue cost per person, as a Course fee */
	function start(d: CourseDemand, mode: 'plan' | 'actual') {
		const saved = coursePlanOf(cycle, d.key);
		const t = d.trainingId ? trainingStore.byId(d.trainingId) : undefined;
		const typeCourse = t && trainingStore.categories.flatMap((c) => c.subs.flatMap((s) => s.types)).find((x) => x.id === t.typeId)?.courseId;
		const perHead = trainingStore.courses.find((c) => c.id === typeCourse)?.costPerHead ?? 0;
		editing = { key: d.key, mode, lines: saved.length ? structuredClone($state.snapshot(saved)) : [courseFeeLine(`exp-${d.key}`, perHead)] };
		note = '';
	}
	function save() {
		if (!editing) return;
		const r = cycleStore.setCoursePlan(cycle.id, editing.key, editing.lines);
		note = r ?? (editing.mode === 'plan' ? 'Course cost saved' : 'Actual expenses saved');
		if (!r) editing = null;
	}
	const cell = 'w-24 text-right tabular-nums';
</script>

<section class="space-y-2" aria-label="E-learning courses" data-guide="plan-elearning">
	<div>
		<h3 class="text-sm font-bold text-text-primary">E-learning courses</h3>
		<p class="text-xs text-text-muted">Courses employees asked for in their MDP's Course column. Approving the MDP enrolled them; plan each course's cost here. It counts in the budget with the trainings.</p>
	</div>
	{#if note}<p class="text-xs font-medium text-primary" role="status">{note}</p>{/if}
	<div class="-mx-6 overflow-hidden border-y border-border-default">
		<div class="flex items-center gap-2 border-b border-border-default bg-surface-alt px-4 py-2 text-[11px] font-semibold text-text-muted">
			<span class="flex-1">Course</span><span class="w-28">Skill</span><span class={cell}>Enrolled</span><span class={cell}>Planned</span><span class={cell}>Actual</span><span class="w-40"></span>
		</div>
		<ul class="divide-y divide-border-default">
			{#each rows as d (d.key)}
				{@const cost = asCost(cycle, d)}
				{@const a = actualOf(cost).total}
				<li>
					<div class="flex flex-wrap items-center gap-2 px-4 py-2.5 text-sm">
						<span class="min-w-0 flex-1 truncate font-semibold text-text-primary">{courseTitle(d)}{#if !d.trainingId}<span class="ml-2 rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-semibold text-primary">Not in the catalogue</span>{/if}</span>
						<span class="w-28 truncate text-xs text-text-secondary">{d.category}</span>
						<span class={cell}>{d.people.length}</span>
						<span class={cell}>{cost.expenses.length ? money(plannedOf(cost).total) : '—'}</span>
						<span class={cell}>{a === null ? '—' : money(a)}</span>
						<span class="flex w-40 justify-end gap-3">
							<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => start(d, 'plan')}>{cost.expenses.length ? 'Change cost' : 'Plan cost'}</button>
							{#if cost.expenses.length}<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => start(d, 'actual')}>Record actuals</button>{/if}
						</span>
					</div>
					{#if editing?.key === d.key}
						<div class="space-y-2 border-t border-border-default bg-surface-alt/40 p-3">
							<ExpenseTable bind:lines={editing.lines} people={d.people.length || 1} mode={editing.mode} />
							<div class="flex justify-end gap-2">
								<Button size="sm" variant="outline" onclick={() => (editing = null)}>Cancel</Button>
								<Button size="sm" onclick={save}>{editing.mode === 'plan' ? 'Save cost' : 'Save actuals'}</Button>
							</div>
						</div>
					{/if}
				</li>
			{:else}
				<li class="px-4 py-6 text-center text-sm text-text-muted">No approved MDP asks for an e-learning course in this cycle.</li>
			{/each}
		</ul>
	</div>
</section>
