<!-- Learner dashboard: "Learning at a glance", made for reading at a look rather than for figures:
	 a progress ring with a plain sentence, one coloured bar of where the courses stand, this week's activity,
	 then one simple row per course (picture, one bar, what is next) -->
<script lang="ts">
	import { fade } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import { CalendarClock, ChevronRight } from '@lucide/svelte';
	import { formatDate, diffDays } from '$lib/data/offboardingDates';
	import { nextLesson, type TimelineEvent } from '$lib/data/learning-development/progress/learner';
	import { dueOf, isOverdue, type Enrollment } from '$lib/data/learning-development/progress/metrics';
	import TrainingCover from '../TrainingCover.svelte';

	interface Props {
		mine: Enrollment[];
		events: TimelineEvent[];
		today: string;
		coursesHref: string;
		/** Which part to show */
		part: 'glance' | 'upnext';
	}
	let { mine, events, today, coursesHref, part }: Props = $props();

	const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const ms = reduced ? 0 : 220;

	const count = (s: string) => mine.filter((x) => x.p.status === s).length;
	const done = $derived(count('completed'));
	const going = $derived(count('in-progress'));
	const fresh = $derived(count('not-started'));
	const overall = $derived(mine.length ? Math.round(mine.reduce((n, x) => n + x.p.pct, 0) / mine.length) : 0);
	const message = $derived(
		!mine.length ? 'No courses yet.' : overall >= 100 ? 'All done. Well done!' : overall >= 75 ? 'Nearly there, keep going.' : overall >= 40 ? 'Good progress, you are on your way.' : overall > 0 ? 'A good start. A little each day adds up.' : 'Ready when you are. Start with your first course.'
	);

	// The learning year (July to June, as the TNA cycle) as a GitHub-style grid: one square per day, darker on busier days
	const year = $derived.by(() => {
		const t = new Date(today.slice(0, 10) + 'T00:00:00Z');
		const y = t.getUTCMonth() >= 6 ? t.getUTCFullYear() : t.getUTCFullYear() - 1;
		return { start: `${y}-07-01`, end: `${y + 1}-06-30`, label: `Jul ${y} – Jun ${y + 1}` };
	});
	const perDay = $derived.by(() => {
		const m = new Map<string, number>();
		for (const e of events) m.set(e.at.slice(0, 10), (m.get(e.at.slice(0, 10)) ?? 0) + 1);
		return m;
	});
	const DAY = 86400000;
	const iso = (d: Date) => d.toISOString().slice(0, 10);
	let gridW = $state(0);
	/** The latest weeks that fit the panel (14px a column), ending with this week, across years if need be */
	const fit = $derived.by(() => {
		const t = new Date(today.slice(0, 10) + 'T00:00:00Z');
		const sunday = t.getTime() - t.getUTCDay() * DAY;
		const n = Math.max(1, Math.floor((gridW + 3) / 14));
		return Array.from({ length: n }, (_, w) => {
			const start = sunday - (n - 1 - w) * 7 * DAY;
			const col = Array.from({ length: 7 }, (_, i) => {
				const key = iso(new Date(start + i * DAY));
				return { key, n: perDay.get(key) ?? 0, out: false, future: key > today.slice(0, 10), month: undefined as string | undefined };
			});
			const first = col.find((c) => c.key.endsWith('-01')) ?? (w === 0 ? col[0] : undefined);
			return first ? col.map((c, i) => (i === 0 ? { ...c, month: new Date(first.key + 'T00:00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' }) } : c)) : col;
		});
	});
	const activeDays = $derived([...perDay.keys()].filter((k) => k >= year.start && k <= year.end).length);
	const shade = (c: { n: number; out: boolean; future: boolean }) =>
		c.out ? 'bg-transparent' : c.future ? 'bg-inset/50' : c.n === 0 ? 'bg-inset' : c.n === 1 ? 'bg-primary/30' : c.n === 2 ? 'bg-primary/55' : c.n <= 4 ? 'bg-primary/80' : 'bg-primary';

	// The 3 that need attention first: unfinished before finished, overdue first, then the nearest due date, then started ones
	const rank = (x: Enrollment) => [x.p.status === 'completed' ? 1 : 0, isOverdue(x, today) ? 0 : 1, dueOf(x) || '9999', x.p.status === 'in-progress' ? 0 : 1] as const;
	const top = $derived(
		[...mine]
			.sort((a, b) => {
				const [ra, rb] = [rank(a), rank(b)];
				return ra[0] - rb[0] || ra[1] - rb[1] || ra[2].localeCompare(rb[2]) || ra[3] - rb[3];
			})
			.slice(0, 3)
	);

	function next(x: Enrollment): string {
		if (x.p.status === 'completed') return 'Completed';
		if (x.p.status === 'not-started') return 'Not started yet';
		if (x.t.kind === 'elearning') return `Next: ${nextLesson(x.t, x.p)?.l.title ?? 'continue'}`;
		return `${x.p.attended} of ${x.t.sessionCount} sessions attended`;
	}
	function dueChip(x: Enrollment) {
		if (x.p.status === 'completed' || !dueOf(x)) return null;
		if (isOverdue(x, today)) return { text: 'Overdue', tone: 'bg-status-absent-bg text-status-absent-text' };
		const n = diffDays(today, dueOf(x));
		return n <= 7 ? { text: n <= 0 ? 'Due today' : `Due in ${n} day${n === 1 ? '' : 's'}`, tone: 'bg-status-late-bg text-status-late-text' } : { text: `Due ${formatDate(dueOf(x))}`, tone: 'bg-inset text-text-secondary' };
	}

	// Ring geometry
	const R = 42;
	const C = 2 * Math.PI * R;
	const share = (n: number) => (mine.length ? (n / mine.length) * 100 : 0);
	// Ring segments: done, then in progress; the grey track is not started
	const arcs = $derived.by(() => {
		const d = (share(done) / 100) * C;
		const g = (share(going) / 100) * C;
		return [
			{ key: 'done', start: 0, len: d, color: 'var(--color-status-present-text)' },
			{ key: 'going', start: d, len: g, color: 'var(--color-primary)' }
		];
	});
</script>

<!-- One part of the learner overview per `part`, so the dashboard can order them: the glance (progress ring, courses and the
     learning grid with where the courses stand) and Up next (3 courses) -->
{#if part === 'glance'}
	<section aria-labelledby="glance" class="space-y-4">
		<h2 id="glance" class="text-lg font-bold text-text-primary">Learning at a glance</h2>
		<div class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default md:grid-cols-[auto_minmax(0,1fr)]">
			<!-- Progress and courses in one panel: a ring split by where the courses stand (done, in progress, not started),
				 overall progress in the middle, a plain sentence and the key beside it -->
			<div class="flex items-center gap-5 bg-surface p-5">
				<svg viewBox="0 0 100 100" class="h-28 w-28 shrink-0 -rotate-90" role="img" aria-label="{overall}% of your learning done: {done} courses done, {going} in progress, {fresh} not started">
					<circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-inset)" stroke-width="12" />
					{#each arcs as a (a.key)}
						{#if a.len > 0}<circle cx="50" cy="50" r={R} fill="none" stroke={a.color} stroke-width="12" stroke-dasharray="{a.len} {C - a.len}" stroke-dashoffset={-a.start} class="transition-all duration-700" />{/if}
					{/each}
					<text x="50" y="47" text-anchor="middle" dominant-baseline="central" transform="rotate(90 50 50)" class="fill-text-primary text-[20px] font-extrabold">{overall}%</text>
					<text x="50" y="63" text-anchor="middle" dominant-baseline="central" transform="rotate(90 50 50)" class="fill-text-muted text-[8px] font-semibold">done</text>
				</svg>
				<div class="min-w-0">
					<p class="text-sm font-bold text-text-primary">Your progress</p>
					<p class="mt-1 text-xs text-text-secondary">{message}</p>
					<div class="mt-3 space-y-1 text-xs text-text-secondary">
						<p class="flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-status-present-text"></span><span class="font-semibold text-text-primary">{done}</span> done</p>
						<p class="flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-primary"></span><span class="font-semibold text-text-primary">{going}</span> in progress</p>
						<p class="flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-border-default"></span><span class="font-semibold text-text-primary">{fresh}</span> not started</p>
					</div>
				</div>
			</div>

			<!-- The learning year, GitHub style: the latest weeks that fit the panel -->
			<div class="flex min-w-0 flex-col justify-center bg-surface p-5">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<p class="text-sm font-bold text-text-primary">Your learning</p>
					<p class="text-xs text-text-secondary">{activeDays ? `Active ${activeDays} day${activeDays === 1 ? '' : 's'} this year` : 'No learning yet this year'}</p>
				</div>
				<div class="mt-3 min-w-0" bind:clientWidth={gridW}>
					<div class="flex gap-[3px]" role="img" aria-label="Learning activity by day in the latest {fit.length} weeks: active on {activeDays} days this learning year">
						{#each fit as col, w (w)}
							<div class="flex flex-col gap-[3px]">
								<span class="h-[11px] text-[9px] leading-none text-text-muted">{col[0].month ?? ''}</span>
								{#each col as c (c.key)}
									<span class="h-[11px] w-[11px] rounded-[2px] {shade(c)}" title={c.out ? undefined : `${formatDate(c.key)} · ${c.future ? 'to come' : c.n ? `${c.n} thing${c.n === 1 ? '' : 's'} done` : 'no learning'}`}></span>
								{/each}
							</div>
						{/each}
					</div>
				</div>
				<div class="mt-2 flex items-center justify-end gap-1 text-[10px] text-text-muted">
					Less
					{#each ['bg-inset', 'bg-primary/30', 'bg-primary/55', 'bg-primary/80', 'bg-primary'] as t (t)}<span class="h-[11px] w-[11px] rounded-[2px] {t}"></span>{/each}
					More
				</div>
			</div>
		</div>
	</section>
{:else if part === 'upnext'}
	<section aria-labelledby="upnext">
	<div>
		<div class="flex items-baseline justify-between gap-3 border-b border-border-subtle pb-2">
			<h2 id="upnext" class="text-lg font-bold text-text-primary">Up next</h2>
			{#if mine.length > 3}<a href={coursesHref} class="text-xs font-semibold text-primary hover:underline">See all {mine.length}</a>{/if}
		</div>
	
		<!-- One simple row per course: picture, title, one bar, what is next -->
		<div class="divide-y divide-border-subtle">
			{#each top as x (x.t.id)}
				{@const chip = dueChip(x)}
				<div animate:flip={{ duration: ms }} out:fade|local={{ duration: ms }}>
					<a href="{coursesHref}/{x.t.id}" class="group flex items-center gap-4 py-3 outline-none hover:bg-inset/40 focus-visible:bg-inset/40">
						<div class="w-24 shrink-0 overflow-hidden rounded-md"><TrainingCover t={x.t} /></div>
						<div class="min-w-0 flex-1">
							<div class="flex items-center gap-2">
								<p class="min-w-0 truncate text-sm font-bold text-text-primary group-hover:text-primary">{x.t.title}</p>
								{#if chip}<span class="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold {chip.tone}"><CalendarClock class="h-3 w-3" />{chip.text}</span>{/if}
							</div>
							<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-inset">
								<div class="h-full rounded-full {x.p.status === 'completed' ? 'bg-status-present-text' : 'bg-primary'}" style="width: {x.p.pct}%"></div>
							</div>
							<p class="mt-1.5 truncate text-xs text-text-secondary">{next(x)}</p>
						</div>
						<span class="shrink-0 text-sm font-bold text-text-primary">{x.p.pct}%</span>
						<ChevronRight class="h-4 w-4 shrink-0 text-text-muted" />
					</a>
				</div>
			{:else}
				<p class="py-6 text-sm text-text-muted">No courses here yet.</p>
			{/each}
		</div>
	</div>
	</section>
{/if}
