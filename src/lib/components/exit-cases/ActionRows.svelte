<!-- "Needs you" rows (Desk Page Pattern v3, P5): one full-width row per action waiting on the role, soonest due first,
	 each opening its case. Replaces the amber panel's ActionList on the Offboarding desks. -->
<script lang="ts" module>
	import { Alert02Icon, Calendar03Icon, CheckmarkCircle02Icon, Edit02Icon, Mail01Icon, PackageIcon, UserEdit01Icon, Wallet01Icon } from '@hugeicons/core-free-icons';
	import type { ActionItem } from '$lib/data/exit-cases/selectors';

	export const ACTION_ICON: Record<ActionItem['kind'], typeof Mail01Icon> = {
		forward: Mail01Icon,
		handover: PackageIcon,
		clearance: CheckmarkCircle02Icon,
		accept: Mail01Icon,
		interview: Calendar03Icon,
		check: CheckmarkCircle02Icon,
		topsheet: Wallet01Icon,
		returned: Alert02Icon,
		withdrawal: Edit02Icon,
		correction: UserEdit01Icon,
		close: CheckmarkCircle02Icon,
		payment: Wallet01Icon,
		sign: Edit02Icon,
		approve: CheckmarkCircle02Icon
	};

	/** Soonest due first; items without a date last */
	export const byDue = (a: ActionItem, b: ActionItem) => (a.due ?? '9999').localeCompare(b.due ?? '9999');
</script>

<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import SlaMark from './SlaMark.svelte';

	let { items, base, today, heading }: { items: ActionItem[]; base: string; today: string; heading?: string } = $props();
	const sorted = $derived([...items].sort(byDue));
</script>

{#if heading}<p class="border-b border-border-default bg-inset px-6 py-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{heading}</p>{/if}
<ul class="divide-y divide-border-default">
	{#each sorted as a (a.id)}
		<li class="odd:bg-surface even:bg-surface-alt">
			<a href="{base}?case={a.caseId}" class="flex items-center gap-4 px-6 py-3.5 outline-none transition-colors hover:bg-primary-soft/50 focus-visible:bg-primary-soft/50">
				<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-status-late-bg text-status-late-text"><HugeiconsIcon icon={ACTION_ICON[a.kind]} size={18} /></span>
				<span class="min-w-0 flex-1">
					<span class="block truncate text-sm font-semibold text-text-primary">{a.title}</span>
					<span class="block truncate text-xs text-text-muted">{a.text}</span>
				</span>
				<span class="shrink-0 text-right">
					{#if a.due}<SlaMark due={a.due} {today} />{:else if a.note}<span class="text-xs text-text-muted">{a.note}</span>{/if}
				</span>
			</a>
		</li>
	{/each}
</ul>
