<!-- HR review of a cycle (ld-tna-mdp-approvals): MDPs in Pending HR, escalated MDPs HR acts on as supervisor, and approved ones.
	 &mdp=<id> opens one. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import HrReviewView from './HrReviewView.svelte';
	import ReviewView from './ReviewView.svelte';
	import { EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { hrActsAsSupervisor, hrQueue, slaOf } from '$lib/data/learning-development/tna/approvals';
	import type { Cycle } from '$lib/data/learning-development/tna/types';
	import { formatDate, todayIso } from '$lib/data/offboardingDates';

	let { cycle }: { cycle: Cycle } = $props();
	const today = todayIso();
	const mdps = $derived(cycleStore.visibleMdps.filter((m) => m.cycleId === cycle.id));
	const queue = $derived(hrQueue(mdps, EMPLOYEES, today, cycleStore.closedIds).sort((a, b) => (a.sentAt ?? a.submittedAt ?? '').localeCompare(b.sentAt ?? b.submittedAt ?? '')));
	const approved = $derived(mdps.filter((m) => m.status === 'approved'));
	const show = $derived(page.url.searchParams.get('show') === 'approved' ? 'approved' : 'queue');
	const openId = $derived(page.url.searchParams.get('mdp'));
	const open = $derived(openId ? mdps.find((m) => m.id === openId) : undefined);

	function url(patch: Record<string, string | null>) {
		const u = new URL(page.url);
		for (const [k, v] of Object.entries(patch)) v === null ? u.searchParams.delete(k) : u.searchParams.set(k, v);
		return u;
	}
	const back = () => goto(url({ mdp: null }));
	const name = (id: string) => employeeById(id)?.name ?? id;
</script>

{#if open && hrActsAsSupervisor(open, EMPLOYEES, today, cycleStore.closedIds)}
	{#key open.id}<ReviewView mdp={open} actor="HR" onback={back} />{/key}
{:else if open && open.snapshot}
	{#key open.id}<HrReviewView mdp={open} onback={back} />{/key}
{:else}
	<div class="space-y-4">
		<!-- A filter, not another tab bar: two quiet text links -->
		<p class="flex items-center gap-4 text-xs" aria-label="Waiting or approved">
			<a href={url({ show: null }).search} aria-current={show === 'queue' ? 'true' : undefined} class={show === 'queue' ? 'font-semibold text-text-primary' : 'text-text-muted hover:text-text-primary'}>Waiting for HR ({queue.length})</a>
			<a href={url({ show: 'approved' }).search} aria-current={show === 'approved' ? 'true' : undefined} class={show === 'approved' ? 'font-semibold text-text-primary' : 'text-text-muted hover:text-text-primary'}>Approved ({approved.length})</a>
		</p>
		{#each [show === 'queue' ? queue : approved] as list, i (i)}
			{#if list.length}
				<ul class="-mx-6 divide-y divide-border-default overflow-hidden border-y border-border-default" data-guide="hr-queue">
					{#each list as m (m.id)}
						{@const esc = m.status === 'pending-supervisor'}
						<li>
							<a href={url({ mdp: m.id }).search} class="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 hover:bg-inset/40">
								<span class="min-w-0 flex-1">
									<span class="block truncate text-sm font-semibold text-text-primary">{name(m.employeeId)}</span>
									<span class="block truncate text-xs text-text-muted">{m.snapshot?.department} · supervisor {name(m.snapshot?.supervisorId ?? '')} · {m.lines.length} trainings</span>
								</span>
								{#if esc}<span class="rounded-md bg-status-absent-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-absent-text">Escalated · {slaOf(m, today)?.days}d</span>{:else if m.status === 'approved'}<span class="text-xs text-text-muted">approved {formatDate(m.approvedAt)}</span>{:else}<span class="text-xs text-text-muted">sent {formatDate(m.sentAt)}</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="-mx-6 border-y border-border-default px-4 py-10 text-center text-sm text-text-muted">{show === 'queue' ? 'Nothing is waiting for HR.' : 'No MDP is approved yet.'}</p>
			{/if}
		{/each}
	</div>
{/if}
