<!-- The learner's activity (FR-9.3), in the offboarding tracker's Activity style: grouped by day, newest first, a time column,
	 an icon per event, an accent edge on results and certificates, and the earlier activity behind a toggle -->
<script lang="ts">
	import { slide } from 'svelte/transition';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Alert02Icon, Award01Icon, CheckmarkCircle02Icon, PlayCircleIcon, Task01Icon } from '@hugeicons/core-free-icons';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { TimelineEvent } from '$lib/data/learning-development/progress/learner';

	/** Newest first */
	let { events }: { events: TimelineEvent[] } = $props();

	const VISIBLE = 6;
	const ICONS: Record<TimelineEvent['kind'], typeof Task01Icon> = {
		started: PlayCircleIcon,
		lesson: CheckmarkCircle02Icon,
		pre: Task01Icon,
		passed: CheckmarkCircle02Icon,
		failed: Alert02Icon,
		completed: Award01Icon,
		certificate: Award01Icon
	};
	// Results and milestones stand out: green edge for good news, amber for a test not passed
	const TONE: Partial<Record<TimelineEvent['kind'], { edge: string; icon: string }>> = {
		passed: { edge: 'border-l-status-present', icon: 'text-status-present-text' },
		completed: { edge: 'border-l-status-present', icon: 'text-status-present-text' },
		certificate: { edge: 'border-l-primary', icon: 'text-primary' },
		failed: { edge: 'border-l-status-late', icon: 'text-status-late-text' }
	};

	const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const dur = reduced ? 0 : 250;

	let expanded = $state(false);
	const shown = $derived(expanded ? events : events.slice(0, VISIBLE));
	const hidden = $derived(Math.max(events.length - VISIBLE, 0));

	const dayOf = (iso: string) => iso.slice(0, 10);
	function label(iso: string): string {
		const today = new Date();
		const d = (n: number) => {
			const x = new Date(today);
			x.setDate(today.getDate() - n);
			return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
		};
		return dayOf(iso) === d(0) ? 'Today' : dayOf(iso) === d(1) ? 'Yesterday' : formatDate(iso);
	}
	/** Date-only events (simulated starts and completions) have no time */
	const time = (iso: string) => {
		if (iso.length <= 10) return '';
		const d = new Date(iso);
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	};

	const groups = $derived.by(() => {
		const out: { label: string; items: TimelineEvent[] }[] = [];
		for (const e of shown) {
			const l = label(e.at);
			const g = out.find((o) => o.label === l);
			if (g) g.items.push(e);
			else out.push({ label: l, items: [e] });
		}
		return out;
	});
</script>

{#if events.length}
	<div class="overflow-hidden rounded-xl border border-border-default bg-surface">
		{#each groups as g (g.label)}
			<p class="border-b border-border-default bg-inset px-5 py-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted {g !== groups[0] ? 'border-t' : ''}">{g.label}</p>
			<ol>
				{#each g.items as e (e.id)}
					{@const tone = TONE[e.kind]}
					<li
						in:slide={{ duration: dur }}
						class="grid grid-cols-[24px_1fr] gap-x-4 gap-y-0.5 border-b border-l-2 border-b-border-default px-5 py-4 last:border-b-0 sm:grid-cols-[72px_24px_1fr] {tone?.edge ?? 'border-l-transparent'}"
					>
						<span class="hidden text-xl font-extrabold leading-none text-text-muted/40 sm:block">{time(e.at) || '—'}</span>
						<HugeiconsIcon icon={ICONS[e.kind]} size={18} class="mt-0.5 shrink-0 {tone?.icon ?? 'text-text-muted'}" />
						<div class="min-w-0">
							<p class="text-sm {tone ? 'font-semibold text-text-primary' : 'text-text-secondary'}">{e.title}</p>
							<p class="mt-0.5 truncate text-[11px] text-text-muted">{#if time(e.at)}<span class="sm:hidden">{time(e.at)} · </span>{/if}{e.text}</p>
						</div>
					</li>
				{/each}
			</ol>
		{/each}
	</div>

	{#if hidden > 0}
		<button type="button" class="mt-2 text-xs font-semibold text-primary hover:underline" onclick={() => (expanded = !expanded)}>
			{expanded ? 'Show less' : `Show earlier activity (${hidden})`}
		</button>
	{/if}
{:else}
	<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No activity yet. It starts when you open your first course.</p>
{/if}
