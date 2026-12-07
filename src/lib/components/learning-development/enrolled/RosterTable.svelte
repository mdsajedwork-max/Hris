<!-- Who is in a training and where they are. Rows open the mini profile when `onopen` is given. -->
<script lang="ts">
	import Avatar from './Avatar.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import type { courseAnalytics } from '$lib/data/learning-development/progress/metrics';
	import { STATUS_TEXT } from '$lib/data/learning-development/progress/types';

	type Rows = NonNullable<ReturnType<typeof courseAnalytics>>;
	let { t, people, passPct = 0, onopen }: { t: Rows['t']; people: Rows['people']; passPct?: number; onopen?: (employeeId: string) => void } = $props();

	const PILL = {
		completed: 'bg-status-present-bg text-status-present-text',
		'in-progress': 'bg-primary-soft text-primary',
		'not-started': 'bg-inset text-text-muted'
	} as const;
	const BAR = { completed: 'var(--viz-good)', 'in-progress': 'var(--viz-1)', 'not-started': 'var(--viz-idle)' } as const;
</script>

<div class="overflow-x-auto rounded-lg border border-border-default">
	<table class="w-full min-w-[760px] text-sm">
		<thead class="bg-surface-alt text-left text-xs text-text-muted">
			<tr>
				<th class="px-4 py-2.5 font-semibold">Employee</th>
				<th class="px-3 py-2.5 font-semibold">Status</th>
				<th class="w-44 px-3 py-2.5 font-semibold">Progress</th>
				<th class="px-3 py-2.5 text-right font-semibold">{t.kind === 'ilt' ? 'Sessions' : 'Attempts'}</th>
				<th class="px-3 py-2.5 font-semibold">Started</th>
				<th class="px-3 py-2.5 font-semibold">Completed</th>
				<th class="px-3 py-2.5 text-right font-semibold">Best score</th>
			</tr>
		</thead>
		<tbody class="divide-y divide-border-default">
			{#each people as r (r.e.id)}
				<tr class="hover:bg-inset">
					<td class="px-4 py-2.5"><div class="flex items-center gap-3">
						<Avatar name={r.e.name} />
						<div class="min-w-0">
						{#if onopen}
							<button type="button" class="text-left font-semibold text-text-primary hover:text-primary" onclick={() => onopen(r.e.id)}>{r.e.name}</button>
						{:else}
							<p class="font-semibold text-text-primary">{r.e.name}</p>
						{/if}
						<p class="text-[11px] text-text-muted">{r.e.id} · {r.e.department}</p>
						</div></div>
					</td>
					<td class="px-3 py-2.5">
						<span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {PILL[r.p.status]}">{STATUS_TEXT[r.p.status]}</span>
						{#if r.overdue}<span class="ml-1 rounded-full bg-status-absent-bg px-2 py-0.5 text-[11px] font-semibold text-status-absent-text">Overdue</span>{/if}
					</td>
					<td class="px-3 py-2.5">
						<div class="flex items-center gap-2">
							<span class="h-1.5 flex-1 rounded-full" style="background: var(--viz-grid)">
								<span class="dotfill block h-full rounded-full" style="width: {r.p.pct}%; --dot-color: {BAR[r.p.status]}"></span>
							</span>
							<span class="w-9 text-right text-xs font-semibold text-text-primary tabular-nums">{r.p.pct}%</span>
						</div>
					</td>
					<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{t.kind === 'ilt' ? `${r.p.attended} / ${t.sessionCount}` : r.attempts}</td>
					<td class="px-3 py-2.5 text-xs text-text-secondary">{r.p.startedAt ? formatDate(r.p.startedAt) : '—'}</td>
					<td class="px-3 py-2.5 text-xs text-text-secondary">{r.p.completedAt ? formatDate(r.p.completedAt) : '—'}</td>
					<td class="px-3 py-2.5 text-right font-semibold tabular-nums {r.best === null ? 'text-text-muted' : r.best >= passPct ? 'text-status-present-text' : 'text-status-absent-text'}">{r.best === null ? '—' : `${Math.round(r.best)}%`}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
