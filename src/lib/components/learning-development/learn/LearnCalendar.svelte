<!-- The learner's calendar on the dashboard (ld-dashboard-calendar): Trainings (live sessions, the default) or Courses
	 (due dates, overdue in red) as tabs; a month grid with today highlighted and picked, and the picked day's items below -->
<script lang="ts">
	import { ChevronLeft, ChevronRight, MapPin, Video } from '@lucide/svelte';
	import JoinButton from './JoinButton.svelte';
	import { placeOf } from '$lib/data/learning-development/training/types';
	import { formatDate } from '$lib/data/offboardingDates';
	import { dueOf, isOverdue, type Enrollment } from '$lib/data/learning-development/progress/metrics';

	let { mine, today, coursesHref }: { mine: Enrollment[]; today: string; coursesHref: string } = $props();

	const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
	let tab = $state<'trainings' | 'courses'>('trainings');
	let month = $state('');
	let picked = $state('');
	const day0 = $derived(today.slice(0, 10));
	const shown = $derived(month || day0.slice(0, 7));
	const sel = $derived(picked || day0);

	const sessions = $derived(
		mine
			.flatMap(({ t }) => (t.kind === 'ilt' ? t.sessions.map((s, i) => ({ ...s, n: i + 1, of: t.sessionCount, t })) : []))
			.filter((s) => s.date)
			.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
	);
	/** Unfinished courses with a due date */
	const dues = $derived(mine.filter((x) => x.t.kind === 'elearning' && x.p.status !== 'completed' && dueOf(x)).map((x) => ({ x, date: dueOf(x).slice(0, 10), late: isOverdue(x, today) })));

	const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	const cells = $derived.by(() => {
		const [y, mo] = shown.split('-').map(Number);
		const first = new Date(y, mo - 1, 1);
		const start = new Date(y, mo - 1, 1 - ((first.getDay() + 6) % 7));
		return Array.from({ length: 42 }, (_, i) => {
			const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
			const day = iso(d);
			const late = dues.some((u) => u.date === day && u.late);
			const has = tab === 'trainings' ? sessions.some((s) => s.date === day) : dues.some((u) => u.date === day);
			return { day, n: d.getDate(), inMonth: d.getMonth() === mo - 1, has, late };
		});
	});
	const label = $derived(new Date(`${shown}-01T00:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }));
	function step(d: number) {
		const [y, mo] = shown.split('-').map(Number);
		const n = new Date(y, mo - 1 + d, 1);
		month = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
	}
	const daySessions = $derived(sessions.filter((s) => s.date === sel));
	const dayDues = $derived(dues.filter((u) => u.date === sel));
	const TAB = (on: boolean) => `flex-1 h-10 text-xs font-semibold border-b-2 transition-colors ${on ? 'border-primary text-primary bg-primary-soft' : 'border-transparent text-text-muted hover:text-text-primary'}`;
</script>

<section aria-label="Calendar" class="overflow-hidden rounded-xl border border-border-default bg-surface">
	<div class="flex border-b border-border-default" role="tablist">
		<button type="button" role="tab" aria-selected={tab === 'trainings'} class={TAB(tab === 'trainings')} onclick={() => (tab = 'trainings')}>Trainings</button>
		<button type="button" role="tab" aria-selected={tab === 'courses'} class={TAB(tab === 'courses')} onclick={() => (tab = 'courses')}>Courses</button>
	</div>

	<div class="p-5">
		<div class="flex items-center justify-between">
			<p class="text-base font-bold text-text-primary">{label}</p>
			<span class="flex gap-1">
				<button type="button" class="rounded-md p-1 text-text-secondary hover:bg-inset" aria-label="Previous month" onclick={() => step(-1)}><ChevronLeft class="h-4 w-4" /></button>
				<button type="button" class="rounded-md p-1 text-text-secondary hover:bg-inset" aria-label="Next month" onclick={() => step(1)}><ChevronRight class="h-4 w-4" /></button>
			</span>
		</div>
		<div class="mt-3 grid grid-cols-7 gap-1 text-center">
			{#each DAYS as d, i (i)}<span class="text-xs font-semibold text-text-muted">{d}</span>{/each}
			{#each cells as c (c.day)}
				<button
					type="button"
					aria-pressed={sel === c.day}
					aria-label="{formatDate(c.day)}{c.has ? (tab === 'trainings' ? ', has sessions' : ', something due') : ''}"
					onclick={() => (picked = c.day)}
					class="relative flex h-11 items-center justify-center rounded-md text-sm font-semibold transition-colors
						{sel === c.day ? 'bg-primary text-white' : c.day === day0 ? 'text-primary ring-1 ring-inset ring-primary' : !c.inMonth ? 'text-text-muted/50' : 'text-text-secondary hover:bg-inset'}"
				>
					{c.n}
					{#if c.has}<span class="absolute bottom-1.5 h-1.5 w-1.5 rounded-full {sel === c.day ? 'bg-white' : tab === 'courses' && c.late ? 'bg-status-absent-text' : tab === 'courses' ? 'bg-status-late-text' : 'bg-primary'}"></span>{/if}
				</button>
			{/each}
		</div>
	</div>

	<div class="border-t border-border-default px-4 py-3">
		<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{sel === day0 ? 'Today' : formatDate(sel)}</p>
		{#if tab === 'trainings'}
			{#each daySessions as s (s.t.id + s.n)}
				<div class="mt-2">
					<a href="{coursesHref}/{s.t.id}" class="block truncate text-sm font-semibold text-text-primary hover:text-primary">{s.t.title}</a>
					<p class="mt-0.5 inline-flex items-center gap-1 text-xs text-text-secondary">
						{#if s.delivery.mode === 'online'}<Video class="h-3 w-3" />{:else}<MapPin class="h-3 w-3" />{/if}
						Session {s.n} of {s.of} · {s.start || 'Time to be set'} · {placeOf(s)}
					</p>
					{#if s.delivery.mode === 'online' && s.date >= day0}<div class="mt-1.5"><JoinButton session={s} hours={s.t.sessionHours} /></div>{/if}
				</div>
			{:else}
				<p class="mt-1 text-xs text-text-muted">No sessions this day.</p>
			{/each}
		{:else}
			{#each dayDues as u (u.x.t.id)}
				<div class="mt-2 flex items-center justify-between gap-3">
					<span class="min-w-0">
						<span class="block truncate text-sm font-semibold text-text-primary">{u.x.t.title}</span>
						<span class="block text-xs {u.late ? 'font-semibold text-status-absent-text' : 'text-text-secondary'}">{u.late ? 'Overdue' : 'Due'} · {u.x.p.pct}% done</span>
					</span>
					<a href="{coursesHref}/{u.x.t.id}" class="shrink-0 text-xs font-semibold text-primary hover:underline">Open</a>
				</div>
			{:else}
				<p class="mt-1 text-xs text-text-muted">Nothing due this day.</p>
			{/each}
		{/if}
	</div>
</section>
