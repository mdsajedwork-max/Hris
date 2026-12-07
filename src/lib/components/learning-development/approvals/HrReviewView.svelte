<!-- HR's review of one MDP (ld-tna-mdp-approvals; LMS_TNA_Workflow_Plan §3 S3): the supervisor's decisions, then per training HR Approve
	 or Defer; Additional trainings mapped to a catalogue course, kept as a new course, or declined; then Approve (locks), Return, or
	 Unlock an approved one. -->
<script lang="ts">
	import { ArrowLeft } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import LogList from './LogList.svelte';
	import CourseList from './CourseList.svelte';
	import LineStatus from './LineStatus.svelte';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { canHrApprove } from '$lib/data/learning-development/tna/approvals';
	import { eligible } from '$lib/data/learning-development/tna/offerings';
	import { MDP_STATUS_LABEL, TNA_CATEGORIES, type Mdp, type MdpLine } from '$lib/data/learning-development/tna/types';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';

	let { mdp, onback }: { mdp: Mdp; onback: () => void } = $props();

	const today = todayIso();
	const cycle = $derived(cycleStore.byId(mdp.cycleId)!);
	const sn = $derived(mdp.snapshot!);
	const who = $derived({ level: sn.levelId || null, cluster: sn.clusterId });
	const live = $derived(mdp.status === 'pending-hr');
	const titleOf = (l: MdpLine) => (l.category === 'Additional' ? (l.title ?? '') : (cycle.offerings.find((o) => o.id === l.offeringId)?.title ?? 'No longer offered'));
	/** Catalogue courses this employee could take, not already on the MDP */
	const mapOptions = $derived(cycle.offerings.filter((o) => eligible(o, who) && !mdp.lines.some((l) => l.offeringId === o.id && l.status !== 'Rejected')).sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title)));
	const left = $derived(mdp.lines.filter((l) => l.status === 'Supervisor Approved').length);

	let msg = $state('');
	let open = $state<{ id: string; kind: 'defer' | 'decline' | 'map' } | null>(null);
	let value = $state('');
	let confirm = $state<'return' | 'unlock' | null>(null);
	let comment = $state('');
	const run = (r: string | void, ok = '') => ((msg = r ?? ok), !r);

	function confirmLine() {
		if (!open) return;
		const r = open.kind === 'defer' ? cycleStore.hrDecideLine(mdp.id, open.id, 'defer', value) : open.kind === 'decline' ? cycleStore.declineAdditional(mdp.id, open.id, value) : cycleStore.mapAdditional(mdp.id, open.id, value, today);
		if (run(r)) (open = null), (value = '');
	}
	function finish() {
		const r = confirm === 'return' ? cycleStore.hrReturn(mdp.id, comment, today) : cycleStore.unlock(mdp.id, comment);
		if (run(r, confirm === 'return' ? 'Returned to the employee' : 'Unlocked')) onback();
	}
</script>

<div class="space-y-8" data-guide="hr-mdp">
	<div class="flex items-center gap-3">
		<button type="button" class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-colors hover:bg-inset hover:text-text-primary" aria-label="Back to HR review" title="Back to HR review" onclick={onback}><ArrowLeft class="h-4 w-4" /></button>
		<div class="min-w-0 flex-1">
			<h2 class="text-base font-bold text-text-primary">{employeeById(mdp.employeeId)?.name ?? mdp.employeeId} · MDP {cycle.period}</h2>
			<p class="truncate text-xs text-text-muted">{MDP_STATUS_LABEL[mdp.status]} · {sn.designation} · {sn.department} · supervisor {employeeById(sn.supervisorId)?.name ?? sn.supervisorId}{sn.manualSupervisor ? ' (entered by hand)' : ''}{mdp.sentAt ? ` · sent ${formatDate(mdp.sentAt)}` : ''}</p>
		</div>
		{#if mdp.status === 'approved'}<a href="/learning-development/learn/mdp/print?id={mdp.id}" class="text-xs font-semibold text-primary hover:underline">Print</a>{/if}
	</div>
	{#if msg}<p class="text-xs font-medium text-primary" role="status">{msg}</p>{/if}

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
								{#if live && l.status === 'Supervisor Approved'}
									{#if k === 'Additional'}
										<Button size="sm" onclick={() => ((open = { id: l.id, kind: 'map' }), (value = ''))}>Map to a course</Button>
										<button type="button" class="text-xs font-semibold text-text-muted hover:text-primary" onclick={() => run(cycleStore.keepAsNewCourse(mdp.id, l.id))}>New course</button>
										<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => ((open = { id: l.id, kind: 'decline' }), (value = ''))}>Decline</button>
									{:else}
										<Button size="sm" onclick={() => run(cycleStore.hrDecideLine(mdp.id, l.id, 'approve'))}>Approve</Button>
										<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-late-text" onclick={() => ((open = { id: l.id, kind: 'defer' }), (value = ''))}>Defer</button>
									{/if}
								{/if}
							</div>
							{#if open?.id === l.id}
								<div class="flex flex-wrap items-center gap-2">
									{#if open.kind === 'map'}
										<select class="{FIELD} min-w-0 flex-1" aria-label="Catalogue course" bind:value>
											<option value="">Pick a course open to them…</option>
											{#each mapOptions as o (o.id)}<option value={o.id}>{o.category} · {o.title}</option>{/each}
										</select>
									{:else}
										<input class="{FIELD} min-w-0 flex-1" placeholder={open.kind === 'defer' ? 'Why it waits for a later cycle' : 'Why it is declined'} aria-label="Reason" bind:value />
									{/if}
									<Button size="sm" variant={open.kind === 'decline' ? 'danger' : 'primary'} disabled={!value.trim()} onclick={confirmLine}>{open.kind === 'map' ? 'Map' : open.kind === 'defer' ? 'Defer' : 'Decline'}</Button>
									<Button size="sm" variant="outline" onclick={() => (open = null)}>Cancel</Button>
								</div>
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/each}

	<CourseList {mdp} />

	<LogList log={mdp.log} />

	{#if live || mdp.status === 'approved'}
		<div class="flex flex-wrap items-center gap-3 border-t border-border-default pt-5" data-guide="hr-approve">
			{#if confirm}
				<input class="{FIELD} min-w-0 flex-1" placeholder={confirm === 'return' ? 'What should they change?' : 'Why it is unlocked'} aria-label="Comment" bind:value={comment} />
				<Button size="sm" variant="danger" disabled={!comment.trim()} onclick={finish}>{confirm === 'return' ? 'Return' : 'Unlock'}</Button>
				<Button size="sm" variant="outline" onclick={() => (confirm = null)}>Cancel</Button>
			{:else if live}
				{#if cycle.status !== 'closed'}<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => ((confirm = 'return'), (comment = ''))}>Return to employee</button>{/if}
				<p class="ml-auto text-xs text-text-muted">{left ? `${left} training${left === 1 ? '' : 's'} still to decide` : 'Every training is decided'}</p>
				<GlowCta size="sm" disabled={!canHrApprove(mdp)} onclick={() => run(cycleStore.hrApprove(mdp.id), 'Approved and locked')}>Approve MDP</GlowCta>
			{:else if cycle.status !== 'closed'}
				<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => ((confirm = 'unlock'), (comment = ''))}>Unlock</button>
			{/if}
		</div>
	{/if}
</div>
