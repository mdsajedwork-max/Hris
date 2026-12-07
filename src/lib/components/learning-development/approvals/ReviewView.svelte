<!-- A supervisor's review of one MDP (ld-tna-mdp-approvals; LMS_TNA_Workflow_Plan §4.8): the employee as recorded, their history,
	 each training with Approve, Reject, Replace or Undo, Add, then Return or Send to HR. The head acts the same way on an escalated MDP,
	 and HR on one whose head is its supervisor. Read-only when the person can't act on it. -->
<script lang="ts">
	import { ArrowLeft } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import LogList from './LogList.svelte';
	import CourseList from './CourseList.svelte';
	import LineStatus from './LineStatus.svelte';
	import { EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { certificateStore } from '$lib/data/learning-development/certificates/store.svelte';
	import { myEnrollments } from '$lib/data/learning-development/progress/learner';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { actorRole, canSend, hrActsAsSupervisor, slaOf } from '$lib/data/learning-development/tna/approvals';
	import { choosable } from '$lib/data/learning-development/tna/mdp';
	import { history } from '$lib/data/learning-development/tna/offerings';
	import { MDP_STATUS_LABEL, TNA_CATEGORIES, type Mdp, type MdpLine } from '$lib/data/learning-development/tna/types';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';

	/** `actor`: the acting employee's id, or 'HR' */
	let { mdp, actor, onback }: { mdp: Mdp; actor: string; onback: () => void } = $props();

	const today = todayIso();
	const cycle = $derived(cycleStore.byId(mdp.cycleId)!);
	const sn = $derived(mdp.snapshot!);
	const person = $derived(employeeById(mdp.employeeId));
	const role = $derived(actor === 'HR' ? (hrActsAsSupervisor(mdp, EMPLOYEES, today, cycleStore.closedIds) ? 'HR' : null) : cycle.status === 'published' ? actorRole(mdp, actor, EMPLOYEES, today) : null);
	const sla = $derived(slaOf(mdp, today));
	const who = $derived({ level: sn.levelId || null, cluster: sn.clusterId });

	const hist = $derived.by(() => {
		const data = { trainings: trainingStore.trainings, records: progressStore.records, employees: EMPLOYEES, today };
		return history(myEnrollments(data, mdp.employeeId), trainingStore.categories, trainingStore.courses, certificateStore.certs.filter((c) => c.employeeId === mdp.employeeId), today);
	});
	const titleOf = (l: MdpLine) => (l.category === 'Additional' ? (l.title ?? '') : (cycle.offerings.find((o) => o.id === l.offeringId)?.title ?? 'No longer offered'));
	const live = $derived({ lines: mdp.lines.filter((l) => l.status !== 'Rejected') });
	const choices = (k: MdpLine['category']) => (k === 'Additional' ? [] : choosable(cycle, who, hist.done, live, k).filter((o) => !mdp.lines.some((l) => l.offeringId === o.id && l.status !== 'Rejected')));
	const undecided = $derived(mdp.lines.filter((l) => l.status === 'Proposed').length);

	let msg = $state('');
	let open = $state<{ id: string; kind: 'reject' | 'replace' } | null>(null);
	let reason = $state('');
	let returning = $state(false);
	let comment = $state('');
	const run = (r: string | void, ok = '') => ((msg = r ?? ok), !r);

	function confirmLine() {
		if (!open) return;
		const r = open.kind === 'reject' ? cycleStore.decideLine(mdp.id, actor, open.id, 'reject', reason, today) : cycleStore.replaceLine(mdp.id, actor, open.id, reason, today);
		if (run(r)) (open = null), (reason = '');
	}
	function send() {
		if (run(cycleStore.sendToHr(mdp.id, actor, today), 'Sent to HR')) onback();
	}
	function doReturn() {
		if (run(cycleStore.returnMdp(mdp.id, actor, comment, today), 'Returned to the employee')) onback();
	}
	const label = 'text-[11px] font-semibold text-text-muted';
</script>

<div class="space-y-8" data-guide="review-mdp">
	<div class="flex items-center gap-3">
		<button type="button" class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-colors hover:bg-inset hover:text-text-primary" aria-label="Back" title="Back" onclick={onback}><ArrowLeft class="h-4 w-4" /></button>
		<div class="min-w-0 flex-1">
			<h2 class="text-base font-bold text-text-primary">{person?.name ?? mdp.employeeId} · MDP {cycle.period}</h2>
			<p class="truncate text-xs text-text-muted">
				{MDP_STATUS_LABEL[mdp.status]} · submitted {formatDate(mdp.submittedAt)}{#if sla} · waited {sla.days} working day{sla.days === 1 ? '' : 's'}{/if}{#if mdp.nominatedBy} · nominated by {employeeById(mdp.nominatedBy)?.name}{/if}
			</p>
		</div>
		{#if sla?.state === 'escalated'}<span class="rounded-md bg-status-absent-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-absent-text">Escalated</span>{:else if sla?.state === 'reminder'}<span class="rounded-md bg-status-late-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-late-text">Reminder</span>{/if}
	</div>

	{#if role === 'HOD' || role === 'HR'}<p class="rounded-lg bg-status-late-bg px-4 py-3 text-sm text-status-late-text">This MDP waited {sla?.days} working days with the supervisor, so you can decide it as {role === 'HOD' ? 'head of department' : 'HR'}.</p>{/if}
	{#if msg}<p class="text-xs font-medium text-primary" role="status">{msg}</p>{/if}

	<section>
		<h3 class="mb-3 text-sm font-bold text-text-primary">Employee</h3>
		<dl class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default sm:grid-cols-3">
			{#each [['Name', `${person?.name ?? ''} · ${mdp.employeeId}`], ['Designation', sn.designation], ['Department', sn.department], ['Level', sn.levelName], ['Cluster', sn.clusterName || '—'], ['Business', `${sn.business} · ${sn.location}`]] as [k, v] (k)}
				<div class="bg-surface px-4 py-3"><dt class={label}>{k}</dt><dd class="mt-0.5 text-sm font-semibold text-text-primary">{v}</dd></div>
			{/each}
		</dl>
		{#if hist.rows.length}<p class="mt-2 text-xs text-text-muted">Completed in five years: {hist.rows.map((r) => r.title).join(', ')}</p>{/if}
	</section>

	<div class="space-y-8" data-guide="review-lines">
	{#each TNA_CATEGORIES as k (k)}
		{@const lines = mdp.lines.filter((l) => l.category === k)}
		{#if lines.length}
			<section>
				<h3 class="mb-3 text-sm font-bold text-text-primary">{k}</h3>
				<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
					{#each lines as l (l.id)}
						<li class="space-y-2 px-4 py-2.5">
							<div class="flex flex-wrap items-center gap-3">
								<span class="min-w-0 flex-1">
									<span class="block truncate text-sm text-text-primary">{titleOf(l)}{#if l.source === 'Supervisor'}<span class="ml-2 text-[11px] font-semibold text-text-muted">added by supervisor</span>{/if}</span>
									{#if l.category === 'Additional'}<span class="block text-xs text-text-muted">{l.type} · “{l.justification}”</span>{/if}
								</span>
								<LineStatus {l} />
								{#if role}
									{#if l.status === 'Proposed'}
										<Button size="sm" onclick={() => run(cycleStore.decideLine(mdp.id, actor, l.id, 'approve', '', today))}>Approve</Button>
										<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => ((open = { id: l.id, kind: 'reject' }), (reason = ''))}>Reject</button>
										{#if k !== 'Additional' && choices(k).length}<button type="button" class="text-xs font-semibold text-text-muted hover:text-primary" onclick={() => ((open = { id: l.id, kind: 'replace' }), (reason = ''))}>Replace</button>{/if}
									{:else if l.status === 'Supervisor Approved' || l.status === 'Rejected'}
										<button type="button" class="text-xs font-semibold text-text-muted hover:text-text-primary" onclick={() => run(cycleStore.undoLine(mdp.id, actor, l.id, today))}>Undo</button>
									{/if}
								{/if}
							</div>
							{#if open?.id === l.id}
								<div class="flex flex-wrap items-center gap-2">
									{#if open.kind === 'reject'}
										<input class="{FIELD} min-w-0 flex-1" placeholder="Why it isn't needed" aria-label="Reason" bind:value={reason} />
									{:else}
										<select class="{FIELD} min-w-0 flex-1" aria-label="Replace with" bind:value={reason}>
											<option value="">Replace with…</option>
											{#each choices(k) as o (o.id)}<option value={o.id}>{o.title}</option>{/each}
										</select>
									{/if}
									<Button size="sm" variant={open.kind === 'reject' ? 'danger' : 'primary'} disabled={!reason.trim()} onclick={confirmLine}>{open.kind === 'reject' ? 'Reject' : 'Replace'}</Button>
									<Button size="sm" variant="outline" onclick={() => (open = null)}>Cancel</Button>
								</div>
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/each}
	</div>

	{#if role}
		<section>
			<h3 class="mb-1 text-sm font-bold text-text-primary">Add a training</h3>
			<p class="mb-2 text-xs text-text-muted">From the courses open to {person?.name ?? 'them'}, within each category's limit.</p>
			<select class="{FIELD} w-full max-w-md" aria-label="Add a training" value="" onchange={(e) => (run(cycleStore.addLine(mdp.id, actor, e.currentTarget.value, today), 'Added'), (e.currentTarget.value = ''))}>
				<option value="">Add a training…</option>
				{#each TNA_CATEGORIES.filter((c) => c !== 'Additional') as c (c)}
					{@const opts = choices(c)}
					{#if opts.length}<optgroup label={c}>{#each opts as o (o.id)}<option value={o.id}>{o.title}</option>{/each}</optgroup>{/if}
				{/each}
			</select>
		</section>
	{/if}

	<CourseList {mdp} />

	<LogList log={mdp.log} />

	{#if role}
		<div class="flex flex-wrap items-center gap-3 border-t border-border-default pt-5">
			{#if returning}
				<input class="{FIELD} min-w-0 flex-1" placeholder="What should they change?" aria-label="Comment" bind:value={comment} />
				<Button size="sm" variant="danger" disabled={!comment.trim()} onclick={doReturn}>Return</Button>
				<Button size="sm" variant="outline" onclick={() => (returning = false)}>Cancel</Button>
			{:else}
				{#if cycle.status !== 'closed'}<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => (returning = true)}>Return to employee</button>{/if}
				<p class="ml-auto text-xs text-text-muted">{undecided ? `${undecided} training${undecided === 1 ? '' : 's'} still to decide` : 'Every training is decided'}</p>
				<GlowCta size="sm" disabled={!canSend(mdp)} onclick={send}>Send to HR</GlowCta>
			{/if}
		</div>
	{/if}
</div>
