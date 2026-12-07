<!-- Admin Overview › Pipeline: open cases per stage, average days in each stage against its SLA, the longest waits -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import { openByStage, stageDurations, stuckCases } from '$lib/data/exit-cases/analytics';
	import HBars from '$lib/components/learning-development/overview/HBars.svelte';
	import { CARD, H, SUB, reportHref } from './ui';

	let { cases, today }: { cases: ExitRequest[]; today: string } = $props();

	const open = $derived(openByStage(cases));
	const durations = $derived(stageDurations(cases, today));
	const stuck = $derived(stuckCases(cases, today));
</script>

<div class="space-y-6">
	<div class="grid gap-6 xl:grid-cols-2">
		<section class={CARD}>
			<h3 class={H}>Open cases by stage</h3>
			<p class="{SUB} mb-4">Where open cases are waiting now. Pick a stage to list them.</p>
			<HBars rows={open} sort={false} onselect={(key) => goto(reportHref('register', { stage: key }))} />
		</section>
		<section class={CARD}>
			<h3 class={H}>Average days in each stage</h3>
			<p class="{SUB} mb-4">Working days. Stages over their SLA show in red; the SLA is in the note.</p>
			<HBars
				rows={durations.map((d) => ({
					key: d.key,
					label: d.label,
					value: d.value,
					parts: [{ value: d.value, color: d.sla !== undefined && d.value > d.sla ? 'var(--viz-bad)' : 'var(--viz-1)', label: d.label }],
					note: `${d.sla !== undefined ? `SLA ${d.sla} · ` : ''}${d.cases} case${d.cases === 1 ? '' : 's'}`
				}))}
				sort={false}
				suffix=" d"
			/>
		</section>
	</div>

	<section class="{CARD} !p-0">
		<div class="p-5 pb-3">
			<h3 class={H}>Waiting longest</h3>
			<p class={SUB}>Open cases by working days in their current stage. Opens the case on the Exit Desk.</p>
		</div>
		{#if stuck.length}
			<ul class="divide-y divide-border-default border-t border-border-default">
				{#each stuck as s (s.id)}
					<li>
						<a href="/offboarding-management/exit-desk?case={s.id}" class="flex items-center gap-4 px-5 py-3 hover:bg-inset/50">
							<span class="min-w-0 flex-1">
								<span class="block truncate text-sm font-semibold text-text-primary">{s.name}</span>
								<span class="block truncate text-xs text-text-muted">{s.department} · {s.stage}</span>
							</span>
							<span class="shrink-0 text-right">
								<span class="block text-sm font-bold tabular-nums {s.late ? 'text-status-absent-text' : 'text-text-primary'}">{s.days} days</span>
								{#if s.sla !== undefined}<span class="block text-[11px] text-text-muted">SLA {s.sla}</span>{/if}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}<p class="border-t border-border-default px-5 py-4 text-xs text-text-muted">No open cases.</p>{/if}
	</section>
</div>
