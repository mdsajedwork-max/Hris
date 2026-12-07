<!-- Amber-panel rows for the items waiting on the viewer, each linking to its case -->
<script lang="ts">
	import { Alert02Icon, Calendar03Icon, CheckmarkCircle02Icon, Edit02Icon, Mail01Icon, PackageIcon, UserEdit01Icon, Wallet01Icon } from '@hugeicons/core-free-icons';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { ActionItem } from '$lib/data/exit-cases/selectors';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';

	/** `base` is the screen's route; each row links to `base?case=<id>` */
	let { items, base, emptyText = 'New items appear here.' }: { items: ActionItem[]; base: string; emptyText?: string } = $props();

	const ICON: Record<ActionItem['kind'], typeof Mail01Icon> = {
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
</script>

{#each items as a (a.id)}
	<AttentionItem icon={ICON[a.kind]} title={a.title} text={a.text} meta={a.due ? `Due ${formatDate(a.due)}` : a.note} actionLabel="Open case" href="{base}?case={a.caseId}" />
{:else}
	<AttentionItem icon={CheckmarkCircle02Icon} title="Nothing needs you right now" text={emptyText} />
{/each}
