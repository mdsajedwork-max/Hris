<!-- Assignment submissions to grade (ld-lesson-types-followups): the courses the acting person teaches (admins: all),
	 waiting first; ?case=<id> opens one to read the answer and Pass, Fail or Return it with marks and feedback -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ArrowLeft, CheckCheck, ChevronLeft, ChevronRight, FileText, Inbox, Paperclip } from '@lucide/svelte';
		import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import { formatDate } from '$lib/data/offboardingDates';
	import { getUrl } from '$lib/data/learning-development/media';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { isAdmin, ldRole } from '$lib/data/learning-development/role.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { teaches } from '$lib/data/learning-development/teach/scope';
	import { checkOf, lessonsOf } from '$lib/data/learning-development/progress/learner';
	import { assignmentStore, SUBMISSION_LABEL, type Submission } from '$lib/data/learning-development/assignments/store.svelte';

	const BASE = '/learning-development/teach/submissions';
	const tab = $derived(page.url.searchParams.get('tab') === 'graded' ? 'graded' : 'waiting');
	const caseId = $derived(page.url.searchParams.get('case'));

	/** The course, lesson and brief a submission belongs to */
	function about(s: Submission) {
		const t = trainingStore.byId(s.trainingId);
		const at = t?.kind === 'elearning' ? lessonsOf(t).find(({ l }) => l.id === s.key.replace(/:f$/, '')) : undefined;
		const ck = at && checkOf(at.l);
		return { t, l: at?.l, brief: ck?.assignment, mustPass: !!ck?.mustPass, followUp: s.key.endsWith(':f') };
	}
	const mine = $derived(
		assignmentStore.items
			.filter((s) => {
				const t = trainingStore.byId(s.trainingId);
				return !!t && (isAdmin(ldRole.role) || teaches(t, ldRole.personId));
			})
			.sort((a, b) => b.at.localeCompare(a.at))
	);
	// Waiting: oldest first, so the longest wait is graded first
	const waiting = $derived(mine.filter((s) => s.status === 'submitted').reverse());
	const graded = $derived(mine.filter((s) => s.status !== 'submitted'));
	const shown = $derived(tab === 'graded' ? graded : waiting);
	const open = $derived(caseId ? mine.find((s) => s.id === caseId) : undefined);

	let marks = $state<string | number | null>('');
	let feedback = $state('');
	let error = $state('');
	$effect(() => {
		marks = open?.marks !== undefined ? String(open.marks) : '';
		feedback = open?.feedback ?? '';
		error = '';
	});
	/** Marks as a number, or undefined while empty or out of range */
	const n = $derived.by(() => {
		const max = open ? about(open).brief?.marks : undefined;
		const t = String(marks ?? '').trim();
		const v = t === '' ? NaN : Number(t);
		return Number.isNaN(v) || v < 0 || (max !== undefined && v > max) ? undefined : v;
	});
	/** What the marks suggest */
	const verdict = $derived.by(() => {
		const pass = open ? about(open).brief?.passMarks : undefined;
		if (n === undefined) return undefined;
		return pass === undefined || n >= pass ? 'passed' : 'failed';
	});
	// Place in the waiting queue, for previous / next and opening the next one after a decision
	const pos = $derived(open ? waiting.findIndex((s) => s.id === open.id) : -1);
	const caseHref = (id: string) => `${BASE}?case=${id}`;
	let flash = $state('');
	const waited = (s: Submission) => {
		const d = Math.floor((Date.now() - Date.parse(s.at)) / 864e5);
		return d <= 0 ? 'today' : d === 1 ? '1 day' : `${d} days`;
	};

	function decide(status: 'passed' | 'failed' | 'returned') {
		if (!open) return;
		const a = about(open);
		if (status !== 'returned' && n === undefined) return (error = `Enter marks from 0 to ${a.brief?.marks ?? ''}`);
		if (status === 'returned' && !feedback.trim()) return (error = 'Say what to change');
		const rest = waiting.filter((x) => x.id !== open.id);
		const next = pos >= 0 ? (rest[pos] ?? rest[0]) : undefined;
		assignmentStore.grade(open.id, status, n, feedback, ldRole.personId);
		flash = `${nameOf(open.employeeId)}: ${SUBMISSION_LABEL[status].toLowerCase()}${next ? '. Next one opened.' : '.'}`;
		setTimeout(() => (flash = ''), 4000);
		goto(next ? caseHref(next.id) : back);
	}
	const CHIP = { submitted: 'bg-status-late-bg text-status-late-text', passed: 'bg-status-present-bg text-status-present-text', failed: 'bg-status-absent-bg text-status-absent-text', returned: 'bg-status-absent-bg text-status-absent-text' } as const;
	const nameOf = (id: string) => employeeById(id)?.name ?? id;
	const initials = (id: string) =>
		nameOf(id)
			.split(' ')
			.map((w) => w[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	const TABS = [
		{ id: 'waiting', label: 'Waiting', icon: Inbox, href: BASE },
		{ id: 'graded', label: 'Graded', icon: CheckCheck, href: `${BASE}?tab=graded` }
	] as const;
	const back = $derived(`${BASE}${tab === 'graded' ? '?tab=graded' : ''}`);
	/** Keeps typed marks within 0..max (whole box focuses the input; see the marks box) */
	function clampMarks(e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		const max = open ? about(open).brief?.marks : undefined;
		if (el.value === '') return;
		const v = Math.max(0, Number(el.value));
		const c = max !== undefined ? Math.min(v, max) : v;
		if (c !== Number(el.value)) {
			el.value = String(c);
			marks = c;
		}
	}
	const LABEL = 'mb-1.5 block text-xs font-semibold text-text-secondary';
	const NOTE = 'mt-1.5 text-xs';
	// Square, full-height buttons of the grading bar
	const BAR = 'inline-flex h-14 items-center justify-center px-6 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-primary/25';
</script>

<DeskShell
	title="Submissions"
	eyebrow="Learning &amp; Development · Teach"
	sub="Assignments learners handed in for the courses you teach. Grade each one, or return it to be changed."
	stats={[
		{ label: 'Waiting', value: waiting.length, tone: waiting.length ? 'late' : 'plain' },
		{ label: 'Graded', value: graded.length }
	]}
	base={BASE}
	heroInCase={false}
>
	{#snippet tabs()}
		{#each TABS as t (t.id)}
			{@const n = t.id === 'graded' ? graded.length : waiting.length}
			<a href={t.href} role="tab" aria-selected={tab === t.id} class={mainTab(tab === t.id)}>
				<t.icon class="mr-1 h-4 w-4" />{t.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === t.id)}>{n}</span>
			</a>
		{/each}
	{/snippet}

	{#snippet grid()}
		<!-- Flush list: hairlines, alternating rows -->
		<div class="-mx-6 -mb-6 border-t border-border-default">
			{#if shown.length}
				<ul class="divide-y divide-border-default">
					{#each shown as s (s.id)}
						{@const a = about(s)}
						<li class="odd:bg-surface even:bg-surface-alt">
							<a href="{BASE}?{tab === 'graded' ? 'tab=graded&' : ''}case={s.id}" class="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-primary-soft/50">
								<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{initials(s.employeeId)}</span>
								<span class="min-w-0 flex-1">
									<span class="block truncate text-sm font-semibold text-text-primary">{nameOf(s.employeeId)}</span>
									<span class="block truncate text-xs text-text-muted">{a.t?.title ?? 'Course'} · {a.l?.title ?? 'Lesson'}{a.followUp ? ' (after the lesson)' : ''}</span>
								</span>
								<span class="hidden shrink-0 text-xs sm:block {s.status === 'submitted' && waited(s).includes('days') ? 'font-semibold text-status-late-text' : 'text-text-muted'}">{s.status === 'submitted' ? `Waiting ${waited(s)}` : formatDate(s.gradedAt ?? s.at)}</span>
								<span class="w-40 shrink-0 text-right"><span class="rounded-full px-2.5 py-1 text-xs font-semibold {CHIP[s.status]}">{SUBMISSION_LABEL[s.status]}{s.marks !== undefined && s.status !== 'returned' ? ` · ${s.marks}` : ''}</span></span>
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<div class="flex flex-col items-center gap-2 px-6 py-14 text-center">
					<Inbox class="h-8 w-8 text-text-muted" />
					<p class="text-sm font-semibold text-text-primary">{tab === 'graded' ? 'Nothing graded yet' : 'No submission is waiting'}</p>
					<p class="text-xs text-text-muted">{tab === 'graded' ? 'Graded answers show here.' : 'Answers learners hand in show here.'}</p>
				</div>
			{/if}
		</div>
	{/snippet}

	{#snippet caseView()}
		{#if open}
			{@const a = about(open)}
			{@const max = a.brief?.marks}
			<div class="-mx-6 -mb-6">
				<!-- Back, queue position and previous / next -->
				<nav class="flex items-stretch border-b border-border-default">
					<a href={back} class={mainTab(false)}><ArrowLeft class="mr-1 h-4 w-4" />Submissions</a>
					{#if pos >= 0}
						<span class="ml-auto flex items-center gap-1 pr-3 text-xs text-text-muted">
							<span class="mr-2"><span class="font-semibold text-text-primary">{pos + 1}</span> of {waiting.length} waiting</span>
							<a href={pos > 0 ? caseHref(waiting[pos - 1].id) : undefined} aria-label="Previous" class="rounded-md p-2 {pos > 0 ? 'text-text-secondary hover:bg-inset' : 'pointer-events-none opacity-30'}"><ChevronLeft class="h-4 w-4" /></a>
							<a href={pos < waiting.length - 1 ? caseHref(waiting[pos + 1].id) : undefined} aria-label="Next" class="rounded-md p-2 {pos < waiting.length - 1 ? 'text-text-secondary hover:bg-inset' : 'pointer-events-none opacity-30'}"><ChevronRight class="h-4 w-4" /></a>
						</span>
					{:else}
						<span class="ml-auto flex items-center pr-6"><span class="rounded-full px-2.5 py-1 text-xs font-semibold {CHIP[open.status]}">{SUBMISSION_LABEL[open.status]}</span></span>
					{/if}
				</nav>
				{#if flash}<p class="border-b border-border-default bg-status-present-bg px-6 py-2.5 text-sm font-medium text-status-present-text" role="status">{flash}</p>{/if}

				<!-- 1. Who and what: one compact line -->
				<header class="flex items-center gap-3 px-6 pt-6">
					<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{initials(open.employeeId)}</span>
					<div class="min-w-0">
						<h1 class="truncate text-lg font-bold text-text-primary">{nameOf(open.employeeId)}</h1>
						<p class="truncate text-xs text-text-muted">{a.t?.title} · {a.l?.title}{a.followUp ? ' (after the lesson)' : ''} · submitted {formatDate(open.at)}</p>
					</div>
				</header>

				<!-- The brief, folded to one line -->
				{#if a.brief}
					<details class="group mx-6 mt-4 rounded-lg bg-inset">
						<summary class="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs text-text-secondary">
							<FileText class="h-3.5 w-3.5 shrink-0 text-text-muted" />
							<span class="font-semibold text-text-primary">Brief</span>
							<span class="min-w-0 flex-1 truncate group-open:invisible">{a.brief.instructions}</span>
							<span class="shrink-0 text-text-muted">{a.brief.marks} marks · pass {a.brief.passMarks}{a.mustPass ? ' · must pass' : ''}</span>
							<ChevronRight class="h-3.5 w-3.5 shrink-0 text-text-muted transition-transform group-open:rotate-90" />
						</summary>
						<p class="whitespace-pre-line px-4 pb-3 text-sm text-text-primary">{a.brief.instructions}</p>
					</details>
				{/if}

				<!-- 2. The answer: what the trainer reads -->
				<section class="mx-6 mt-4 rounded-lg border border-border-default bg-surface px-5 py-5" aria-label="Answer">
					<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Answer</p>
					{#if open.text}<p class="mt-2 whitespace-pre-line text-[15px] leading-7 text-text-primary">{open.text}</p>{/if}
					{#if open.files.length}
						<div class="mt-3 flex flex-wrap gap-2">
							{#each open.files as f (f.fileId)}
								<button type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-border-default px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-soft" onclick={async () => window.open(await getUrl(f.fileId), '_blank')}><Paperclip class="h-3.5 w-3.5" />{f.name}</button>
							{/each}
						</div>
					{/if}
					{#if !open.text && !open.files.length}<p class="mt-2 text-sm text-text-muted">Empty answer.</p>{/if}
				</section>

				<!-- Earlier result, when already graded -->
				{#if open.status !== 'submitted'}
					<div class="mx-6 mt-4 rounded-lg px-4 py-3 {open.status === 'passed' ? 'bg-status-present-bg' : 'bg-status-absent-bg'}">
						<p class="text-sm font-semibold {open.status === 'passed' ? 'text-status-present-text' : 'text-status-absent-text'}">{SUBMISSION_LABEL[open.status]}{open.marks !== undefined && open.status !== 'returned' ? ` · ${open.marks}${max ? `/${max}` : ''}` : ''}{open.gradedAt ? ` · ${formatDate(open.gradedAt)}` : ''}</p>
						{#if open.feedback}<p class="mt-1 whitespace-pre-line text-sm text-text-secondary">{open.feedback}</p>{/if}
					</div>
				{/if}

				<!-- 3. Grade: two columns on one grid (label, a 112px box, a note line), so both sides line up -->
				<section class="mt-6 border-t border-border-default bg-surface-alt px-6 py-5" aria-label="Grade" data-guide="grade-box">
					<div class="mb-4 flex items-baseline justify-between gap-3">
						<h2 class="text-sm font-bold text-text-primary">{open.status === 'submitted' ? 'Grade' : 'Change the grade'}</h2>
						{#if a.brief}<p class="text-xs text-text-muted">Pass from <span class="font-semibold text-text-primary">{a.brief.passMarks}</span> of {a.brief.marks}{a.mustPass ? ' · must pass' : ''}</p>{/if}
					</div>
					<div class="grid gap-x-6 gap-y-4 sm:grid-cols-[14rem_1fr]">
						<div>
							<label for="sub-marks" class={LABEL}>Marks</label>
							<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
							<div onclick={() => document.getElementById('sub-marks')?.focus()} class="flex h-28 cursor-text flex-col justify-between rounded-lg border border-border-default bg-surface px-4 py-3 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20">
								<div class="flex items-baseline gap-1.5">
									<input id="sub-marks" type="number" min="0" max={max} placeholder="0" bind:value={marks} oninput={clampMarks} class="w-20 border-0 bg-transparent p-0 text-3xl font-bold tabular-nums text-text-primary outline-none placeholder:text-text-muted/40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
									{#if max}<span class="text-lg font-semibold text-text-muted">/ {max}</span>{/if}
								</div>
								{#if max && a.brief}
									<!-- Marks against the pass mark (the tick) -->
									<div class="relative h-1.5 rounded-full bg-inset">
										<div class="h-full rounded-full transition-all {verdict === 'failed' ? 'bg-status-absent-text' : 'bg-status-present-text'}" style="width: {((n ?? 0) / max) * 100}%"></div>
										<span class="absolute -top-1 h-3.5 w-0.5 rounded bg-text-primary" style="left: {(a.brief.passMarks / max) * 100}%" title="Pass mark"></span>
									</div>
								{/if}
							</div>
							<p class="{NOTE} {verdict === 'passed' ? 'font-semibold text-status-present-text' : verdict === 'failed' ? 'font-semibold text-status-absent-text' : 'text-text-muted'}">
								{verdict === 'passed' ? 'Pass mark reached' : verdict === 'failed' ? 'Below the pass mark' : 'Enter marks to pass or fail'}
							</p>
						</div>
						<div>
							<label for="sub-feedback" class={LABEL}>Feedback</label>
							<textarea id="sub-feedback" bind:value={feedback} placeholder="What was good, and what to change" class="block h-28 w-full resize-none rounded-lg border border-border-default bg-surface px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary focus:ring-3 focus:ring-primary/20"></textarea>
							<p class="{NOTE} text-text-muted">The learner sees this with the result. Needed to return it.</p>
						</div>
					</div>
				</section>

				<!-- 4. Decide: stays at the bottom of the screen; the verdict the marks suggest is the main button -->
				<div class="sticky bottom-0 z-10 flex items-stretch border-t border-border-default bg-surface shadow-[0_-4px_12px_rgba(15,23,42,0.06)]">
					<p class="flex flex-1 items-center px-6 text-xs {error ? 'font-semibold text-status-absent-text' : 'text-text-muted'}" role="alert">{error}</p>
					<button type="button" class="{BAR} border-l border-border-default text-text-secondary hover:bg-inset" onclick={() => decide('returned')}>Return to change</button>
					<button type="button" disabled={n === undefined} class="{BAR} border-l border-border-default disabled:cursor-not-allowed disabled:opacity-40 {verdict === 'failed' ? 'bg-status-absent-text text-white hover:opacity-90' : 'text-status-absent-text hover:bg-status-absent-bg'}" onclick={() => decide('failed')}>Fail</button>
					<button type="button" disabled={n === undefined} class="{BAR} border-l border-border-default px-8 disabled:cursor-not-allowed disabled:opacity-40 {verdict === 'failed' ? 'text-primary hover:bg-primary-soft' : 'bg-primary text-white hover:bg-primary/90'}" onclick={() => decide('passed')}>Pass{n !== undefined && max ? ` · ${n}/${max}` : ''}</button>
				</div>
			</div>
		{:else}
			<p class="text-sm text-text-muted">This submission isn't in your courses. <a href={BASE} class="font-semibold text-primary hover:underline">Back to Submissions</a></p>
		{/if}
	{/snippet}
</DeskShell>
