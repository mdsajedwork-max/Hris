<!-- "Needs you" on the tracker (Desk Page Pattern v3, P5): one full-width row per fix, task or message.
	 `needsItems()` builds the list so the tracker can count it for the tab label. -->
<script lang="ts" module>
	import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon, Message01Icon, UserEdit01Icon, Wallet01Icon, Edit02Icon } from '@hugeicons/core-free-icons';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { ago } from '$lib/data/self-exit/format';
	import { formatDate } from '$lib/data/offboardingDates';
	import { openSection } from './openSection';
	import { stageIndex } from '$lib/data/self-exit/stages';

	export interface NeedItem {
		key: string;
		icon: typeof Alert02Icon;
		title: string;
		text?: string;
		meta?: string;
		/** primary: a solid button flush with the row's right edge */
		action?: { label: string; href?: string; run?: () => void; primary?: boolean };
	}

	/** Same items, in the same order, as the old attention panel. Call inside a reactive context. */
	export function needsItems(onupdate: () => void, onreply: (stage: number) => void): NeedItem[] {
		const req = x.current;
		if (!req) return [];
		const out: NeedItem[] = [];
		// Cheques are collected in person; online payments need nothing from the employee
		if (req.payment && req.payment.type === 'Cheque' && !req.closed)
			out.push({ key: 'cheque', icon: Wallet01Icon, title: 'Collect your cheque', text: 'Your settlement cheque is ready. Visit Accounts with your ID card.' });
		for (const f of x.openFixes)
			out.push({ key: `fix-${f.id}`, icon: Alert02Icon, title: `Fix requested by ${f.by}`, text: f.note, meta: ago(f.at), action: { label: 'Update request', run: onupdate } });
		for (const c of req.clearances.filter((c) => c.status === 'rejected'))
			out.push({ key: `clr-${c.id}`, icon: Alert02Icon, title: `${c.label} rejected your clearance`, text: c.comment, action: { label: 'Respond', run: () => openSection('clearance-board', 'progress') } });
		const w = x.window;
		if (w && (w.state === 'open' || w.state === 'overdue'))
			out.push({
				key: 'handover',
				icon: Clock01Icon,
				title: w.state === 'overdue' ? 'Your handover is overdue' : 'Submit your handover',
				text: `Sign and submit your clearance form by ${formatDate(w.dueOn)}.`,
				action: { label: 'Open handover', run: () => openSection('handover', 'progress') }
			});
		// The exit interview is the Routing step's work (live right after submit); done once the case moves on
		const ei = req.exitInterview;
		if (req.stage === stageIndex('routing') && req.exitType !== 'Death' && !req.withdrawn && ei.status !== 'done' && !ei.answeredAt)
			out.push({ key: 'interview', icon: Message01Icon, title: 'Answer your exit interview', text: 'A few short questions from HR. Only HR sees your answers.', action: { label: 'Answer now', run: () => openSection('exit-interview', 'progress'), primary: true } });
		for (const c of x.unreadComments)
			out.push({ key: `cmt-${c.id}`, icon: Message01Icon, title: `New comment from ${c.by}`, text: c.text, meta: ago(c.at), action: { label: 'Reply', run: () => onreply(c.stage) } });
		if (req.withdrawal?.state === 'pending') out.push({ key: 'withdrawal', icon: Edit02Icon, title: 'Withdrawal request pending', text: 'HR is deciding. Your exit continues until then.' });
		if (req.correction) out.push({ key: 'correction', icon: UserEdit01Icon, title: 'Profile correction sent to HR', text: req.correction.note, meta: ago(req.correction.at) });
		return out;
	}
</script>

<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { rowAction } from '$lib/components/ui/tabs';
	import { EDGE_LIST } from '../shared/edge';

	let { items }: { items: NeedItem[] } = $props();
	const link = 'shrink-0 text-xs font-semibold text-primary outline-none hover:underline focus-visible:underline';
</script>

{#if items.length}
	<ul class={EDGE_LIST}>
		{#each items as it (it.key)}
			<li class="flex items-center gap-4 bg-surface px-6 py-3.5">
				<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-status-late-bg text-status-late-text"><HugeiconsIcon icon={it.icon} size={18} /></span>
				<span class="min-w-0 flex-1">
					<span class="block text-sm font-semibold text-text-primary">{it.title}</span>
					{#if it.text}<span class="block text-xs text-text-secondary">{it.text}</span>{/if}
					{#if it.meta}<span class="block text-[11px] text-text-muted">{it.meta}</span>{/if}
				</span>
				{#if it.action?.primary && it.action.run}
					<button type="button" onclick={it.action.run} class="{rowAction()} -my-3.5 -mr-6 !h-auto shrink-0 self-stretch">{it.action.label} <ArrowRight class="h-4 w-4" /></button>
				{:else if it.action?.href}
					<a href={it.action.href} class={link}>{it.action.label}</a>
				{:else if it.action?.run}
					<button type="button" class={link} onclick={it.action.run}>{it.action.label}</button>
				{/if}
			</li>
		{/each}
	</ul>
{:else}
	<p class="-mx-6 flex items-center justify-center gap-2 border-y border-dashed border-border-default p-6 text-sm text-text-muted">
		<HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} /> Nothing needs you right now. We will tell you here if a reviewer needs anything.
	</p>
{/if}
