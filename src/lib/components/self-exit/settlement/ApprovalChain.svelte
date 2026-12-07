<!-- Read-only approval and payment chain in FRD order (FR-APR-01). Nothing here needs the employee. -->
<script lang="ts">
	import { APPROVAL_CHAIN } from '$lib/data/self-exit/config';
	import { laneRoles } from '$lib/data/self-exit/lifecycle/lanes';
	import { ROLE_LABEL } from '$lib/data/exit-cases/roles';
	import { slaItem, type SlaItem } from '$lib/data/self-exit/sla';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { ApprovalState, ExitRequest, MarkStatus } from '$lib/data/self-exit/types';
	import Section from '../shared/Section.svelte';
	import StatusMark from '../shared/StatusMark.svelte';
	import { EDGE_LIST } from '../shared/edge';

	/** Works for any case: the employee tracker and the HR workspace both pass their own */
	let { req, plan }: { req: ExitRequest; plan: SlaItem[] } = $props();
	const MARK: Record<ApprovalState, MarkStatus> = { waiting: 'pending', current: 'estimate', done: 'confirmed', held: 'dues', skipped: 'pending' };

	/** The Head of HR signs as HR, so name the role the way the file would */
	const roleName = (r: string) => (r === 'hr' ? 'Head of HR' : ROLE_LABEL[r as keyof typeof ROLE_LABEL] ?? r);
	const waitingFor = (id: string, signed: string[] = []) => laneRoles(id).filter((r) => !signed.includes(r)).map(roleName);

	function dueText(id: string): string | undefined {
		const key = APPROVAL_CHAIN.find((a) => a.id === id)?.slaKey;
		if (key === 'doa') return 'Per Delegation of Authority';
		const due = key ? slaItem(plan, key)?.due : undefined;
		return due ? `Due ${formatDate(due)}` : undefined;
	}
</script>

{#if req.approvals.length}
	<Section title="Approval and payment" sub="Your file moves through these steps in order.">
		<ol class={EDGE_LIST}>
			{#each req.approvals as a (a.id)}
				<li class="flex items-start justify-between gap-4 bg-surface px-6 py-3.5 {a.state === 'held' ? 'border-l-2 border-l-status-late' : ''}">
					<div class="flex gap-3">
						<span class="mt-0.5 {a.state === 'done' ? 'text-status-present-text' : a.state === 'held' ? 'text-status-late-text' : 'text-text-muted'}"><StatusMark status={MARK[a.state]} /></span>
						<div>
							<p class="text-sm font-semibold {a.state === 'waiting' || a.state === 'skipped' ? 'text-text-secondary' : 'text-text-primary'}">{a.label}</p>
							<p class="text-[11px] text-text-muted">{a.owner}</p>
							{#each a.signatures ?? [] as s (s.role)}
								<p class="mt-0.5 text-[11px] text-status-present-text">Signed by {s.by} ({roleName(s.role)}{s.forRole ? `, alternate for ${roleName(s.forRole as never)}` : ''}), {formatDate(s.at)}</p>
							{/each}
							{#if a.state === 'current' && (a.signatures?.length ?? 0) > 0}
								<p class="mt-0.5 text-[11px] text-text-muted">Waiting for {waitingFor(a.id, a.signatures?.map((s) => s.forRole ?? s.role)).join(', ')}</p>
							{/if}
							{#if a.state === 'held'}<p class="mt-1 text-xs text-status-late-text">{a.rejected ? 'Rejected' : 'Held with HR'}: {a.holdReason}</p>{/if}
						</div>
					</div>
					<p class="shrink-0 text-right text-xs text-text-muted">
						{a.state === 'skipped' ? 'Not required' : a.state === 'done' ? `Done ${formatDate(a.doneAt)}` : a.state === 'held' ? 'Held with HR' : (dueText(a.id) ?? (a.state === 'current' ? 'In progress' : ''))}
					</p>
				</li>
			{/each}
		</ol>
	</Section>
{/if}
