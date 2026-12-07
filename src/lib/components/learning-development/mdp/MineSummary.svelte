<!-- Mine tab of the MDP page (ld-mdp-mine): the person's current MDP at a glance. A strip with the cycle, status, days left and the one
	 action, a row per category (chosen count against the allowed range, the trainings, "pick N more"), what changed since they last
	 opened it, and earlier cycles. Sections with nothing to show are not rendered. Counts use the same rules as the editor. -->
<script lang="ts">
	import { Plus } from '@lucide/svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { missingIn } from '$lib/data/learning-development/tna/mdp';
	import { decisionNotices } from '$lib/data/learning-development/tna/notices';
	import { MDP_STATUS_LABEL, TNA_CATEGORIES, type Cycle, type Mdp, type TnaCategory } from '$lib/data/learning-development/tna/types';
	import type { Who } from '$lib/data/learning-development/training/seenBy';
	import { formatDate } from '$lib/data/offboardingDates';
	import { goto } from '$app/navigation';

	interface Props {
		/** The person's MDP in the published cycle, if started */
		mdp?: Mdp;
		cycle?: Cycle;
		who: Who;
		today: string;
		/** The page's gate: 'open' means the person can start or keep working on it */
		gate: string;
		daysLeft: number | null;
		base: string;
		onstart: () => void;
		/** The person's MDPs from other cycles */
		earlier: Mdp[];
	}
	let { mdp, cycle, who, today, gate, daysLeft, base, onstart, earlier }: Props = $props();

	const show = $derived(!!cycle && (!!mdp || gate === 'open'));
	const CATS = $derived(TNA_CATEGORIES.filter((k) => k !== 'Additional' && (k !== 'Functional' || who.cluster !== null)) as Exclude<TnaCategory, 'Additional'>[]);
	const linesOf = (k: TnaCategory) => (mdp?.lines ?? []).filter((l) => l.category === k && l.status !== 'Rejected');
	const titleOf = (o?: string) => cycle?.offerings.find((x) => x.id === o)?.title ?? 'No longer offered';
	const need = (k: TnaCategory) => (mdp && cycle ? missingIn(cycle, who, cycleStore.contextFor(cycle, mdp.employeeId, today)?.done ?? new Map(), mdp, k) : 0);
	const notices = $derived(mdp ? decisionNotices(mdp) : []);
	const editable = $derived(gate === 'open' || mdp?.status === 'draft' || mdp?.status === 'returned');
	const link = (m: Mdp) => `${base}?case=${m.id}`;
	const BTN = 'inline-flex h-9 items-center rounded-lg border border-border-default px-3 text-xs font-semibold text-text-primary hover:bg-inset';
</script>

{#if show && cycle}
	<div class="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border-default px-4 py-3">
		<div class="min-w-0 flex-1">
			<span class="text-sm font-bold text-text-primary">TNA {cycle.period}</span>
			<span class="ml-2 rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{mdp ? MDP_STATUS_LABEL[mdp.status] : 'Not started'}</span>
			{#if daysLeft !== null}<span class="ml-2 text-xs text-text-muted">closes in {daysLeft} day{daysLeft === 1 ? '' : 's'}, {formatDate(cycle.closes)}</span>{/if}
		</div>
		{#if !mdp}
			<GlowCta size="md" onclick={onstart}>
				{#snippet leading()}<Plus class="h-3.5 w-3.5" />{/snippet}
				Start MDP
			</GlowCta>
		{:else if mdp.status === 'approved'}
			<a href="{base}/print?id={mdp.id}" class={BTN}>Print</a>
		{:else if editable}
			<GlowCta size="md" onclick={() => goto(link(mdp))}>Continue</GlowCta>
		{:else}
			<a href={link(mdp)} class={BTN}>Open</a>
		{/if}
	</div>

	{#if notices.length}
		<ul class="space-y-1 rounded-xl bg-inset px-4 py-3 text-sm text-text-secondary" aria-label="Since you last opened it" data-guide="decision-notice">
			{#each notices as n (n.text)}<li>{n.text}</li>{/each}
		</ul>
	{/if}

	<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default" data-guide="mdp-list">
		{#each CATS as k (k)}
			{@const rule = cycle.rules[k]}
			{@const mine = linesOf(k)}
			{@const more = need(k)}
			<li>
				<svelte:element this={mdp ? 'a' : 'div'} href={mdp ? link(mdp) : undefined} class="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 {mdp ? 'hover:bg-inset/40' : ''}">
					<span class="w-28 shrink-0 text-sm font-semibold text-text-primary">{k}</span>
					<span class="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">{mdp ? `${mine.length} of ${rule.max}` : rule.min === rule.max ? `pick ${rule.min}` : `pick ${rule.min}–${rule.max}`}</span>
					<span class="min-w-0 flex-1 truncate text-sm text-text-secondary">{mine.map((l) => titleOf(l.offeringId)).join(', ')}</span>
					{#if more > 0 && mdp}<span class="text-xs font-semibold text-status-late-text">pick {more} more</span>{/if}
				</svelte:element>
			</li>
		{/each}
	</ul>
{/if}

{#if earlier.length}
	<section>
		<h3 class="mb-2 text-sm font-bold text-text-primary">Earlier</h3>
		<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
			{#each earlier as m (m.id)}
				<li class="flex items-center gap-3 px-4 py-2.5">
					<a href={link(m)} class="min-w-0 flex-1 truncate text-sm text-text-primary hover:underline">MDP {cycleStore.byId(m.cycleId)?.period ?? ''}</a>
					<span class="text-xs text-text-muted">{MDP_STATUS_LABEL[m.status]}</span>
					{#if m.status === 'approved'}<a href="{base}/print?id={m.id}" class="text-xs font-semibold text-primary hover:underline">Print</a>{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}
