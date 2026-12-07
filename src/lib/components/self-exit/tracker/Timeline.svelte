<script lang="ts">
	import { slide } from 'svelte/transition';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { CheckmarkCircle02Icon, Message01Icon, Alert02Icon, ArrowTurnBackwardIcon, Wallet01Icon } from '@hugeicons/core-free-icons';
	import type { RequestEvent } from '$lib/data/self-exit/types';
	import { formatDate } from '$lib/data/offboardingDates';
	import { EDGE_BOX } from '../shared/edge';

	/** Newest first. Pass any case's events: the employee tracker and role screens share this list. */
	let { events }: { events: RequestEvent[] } = $props();

	const VISIBLE = 5;
	const ICONS = { step: CheckmarkCircle02Icon, clearance: CheckmarkCircle02Icon, settlement: Wallet01Icon, comment: Message01Icon, fix: Alert02Icon, reply: ArrowTurnBackwardIcon };

	const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const dur = reduced ? 0 : 250;

	let expanded = $state(false);

	const all = $derived(events);
	const shown = $derived(expanded ? all : all.slice(0, VISIBLE));

	const key = (iso: string) => {
		const d = new Date(iso);
		return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
	};
	function label(iso: string): string {
		const now = new Date();
		if (key(iso) === key(now.toISOString())) return 'Today';
		const y = new Date(now);
		y.setDate(now.getDate() - 1);
		if (key(iso) === key(y.toISOString())) return 'Yesterday';
		return formatDate(iso);
	}
	const time = (iso: string) => {
		const d = new Date(iso);
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	};

	// Group the visible events by day, keeping newest first
	const groups = $derived.by(() => {
		const out: { label: string; items: RequestEvent[] }[] = [];
		for (const e of shown) {
			const l = label(e.at);
			const g = out.find((o) => o.label === l);
			if (g) g.items.push(e);
			else out.push({ label: l, items: [e] });
		}
		return out;
	});
	const hidden = $derived(Math.max(all.length - VISIBLE, 0));
</script>

{#if events.length}
	<div>
		<h3 class="text-sm font-bold text-text-primary">Activity</h3>
		<div class="mt-3 bg-surface {EDGE_BOX}">
			{#each groups as g (g.label)}
				<p class="border-b border-border-default bg-inset px-6 py-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted {g !== groups[0] ? 'border-t' : ''}">{g.label}</p>
				<ol>
					{#each g.items as e (e.id)}
						<li
							in:slide={{ duration: dur }}
							class="grid grid-cols-[24px_1fr] gap-x-4 gap-y-0.5 border-b border-l-2 border-b-border-default px-6 py-4 last:border-b-0 sm:grid-cols-[72px_24px_1fr]
								{e.kind === 'fix' ? 'border-l-status-late' : e.unread ? 'border-l-primary' : 'border-l-transparent'}"
						>
							<span class="hidden text-xl font-extrabold leading-none text-text-muted/40 sm:block">{time(e.at)}</span>
							<HugeiconsIcon
								icon={ICONS[e.kind]}
								size={18}
								class="mt-0.5 shrink-0 {e.kind === 'fix' ? 'text-status-late-text' : e.unread ? 'text-primary' : 'text-text-muted'}"
							/>
							<div>
								<p class="text-sm {e.unread ? 'font-semibold text-text-primary' : 'text-text-secondary'}">{e.text}</p>
								<p class="mt-0.5 text-[11px] text-text-muted"><span class="sm:hidden">{time(e.at)} · </span>{e.by}</p>
							</div>
						</li>
					{/each}
				</ol>
			{/each}
		</div>

		{#if hidden > 0}
			<button
				type="button"
				class="mt-2 text-xs font-semibold text-primary hover:underline"
				onclick={() => (expanded = !expanded)}
			>
				{expanded ? 'Show less' : `Show earlier activity (${hidden})`}
			</button>
		{/if}
	</div>
{/if}
