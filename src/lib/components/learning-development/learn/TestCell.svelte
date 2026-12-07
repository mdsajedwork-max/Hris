<!-- One pre-test or final test as a cell (CaseCard layout): course, test, where the learner stands, attempts and best score -->
<script lang="ts">
	import type { ElearningCourse } from '$lib/data/learning-development/training/types';
	import type { TestState } from '$lib/data/learning-development/progress/test';

	interface Props {
		c: ElearningCourse;
		kind: 'pre' | 'final';
		state: TestState;
		reason: string;
		used: number;
		allowed: number;
		best: number | null;
		open: boolean;
		href: string;
	}
	let { c, kind, state, reason, used, allowed, best, open, href }: Props = $props();

	const STATE: Record<TestState, [string, string]> = {
		none: ['', ''],
		available: ['Open', 'text-primary'],
		locked: ['Locked', 'text-text-muted'],
		passed: ['Passed', 'text-status-present-text'],
		taken: ['Taken', 'text-status-present-text'],
		exhausted: ['No attempts left', 'text-status-absent-text'],
		pending: ['Pending review', 'text-status-late-text']
	};
	const action = $derived(state === 'locked' ? 'Go to course' : open ? 'Continue' : state === 'available' ? 'Start' : 'View');
</script>

<a {href} class="group block bg-surface p-5 outline-none transition-colors hover:bg-inset focus-visible:bg-inset">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<p class="truncate text-sm font-bold text-text-primary">{c.title}</p>
			<p class="truncate text-[11px] text-text-muted">{kind === 'pre' ? 'Pre-test' : 'Final test'} · {c.code}</p>
		</div>
		<span class="shrink-0 text-xs font-bold {STATE[state][1]}">{open ? 'In progress' : STATE[state][0]}</span>
	</div>
	<p class="mt-3 text-xs text-text-secondary">{reason}</p>
	<div class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
		<span class="text-text-secondary">Attempts {used} / {allowed} · Best {best === null ? '—' : `${best}%`}</span>
		<span class="font-semibold text-primary group-hover:underline">{action}</span>
	</div>
</a>
