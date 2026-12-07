<!-- Top performers (ld-admin-people-profiles): learners ranked by points, this year or all time, by department; the top 3 as a podium -->
<script lang="ts">
	import { Trophy } from '@lucide/svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { seg, SEG } from '$lib/components/learning-development/learn/pill';
	import { DEPARTMENTS } from '$lib/data/learning-development/employees';
	import { pointsLeaderboard } from '$lib/data/learning-development/progress/points';
	import type { Data } from '$lib/data/learning-development/progress/metrics';

	let { data }: { data: Data } = $props();

	const H = 'text-sm font-bold text-text-primary';
	const CARD = 'rounded-xl border border-border-default bg-surface p-5';
	let allTime = $state(false);
	let dept = $state('');
	const top = $derived(pointsLeaderboard(data, { year: allTime ? undefined : data.today.slice(0, 4), department: dept || undefined }).slice(0, 10));
</script>

	<section aria-label="Top performers" class="{CARD} overflow-hidden">
		<div class="flex flex-wrap items-end justify-between gap-3">
			<div>
				<h3 class="{H} flex items-center gap-2"><span class="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-600"><Trophy class="h-4 w-4" /></span>Top performers</h3>
				<p class="text-xs text-text-muted">Points earned from module quizzes, final tests and completed courses.</p>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<select class="{FIELD} h-10 text-sm" bind:value={dept} aria-label="Department">
					<option value="">All departments</option>
					{#each DEPARTMENTS as d (d)}<option value={d}>{d}</option>{/each}
				</select>
				<!-- Same filter style as the Learn pages: one grey strip, the picked one white -->
				<div class={SEG} role="group" aria-label="Period">
					<button type="button" class={seg(!allTime)} aria-pressed={!allTime} onclick={() => (allTime = false)}>This year</button>
					<button type="button" class={seg(allTime)} aria-pressed={allTime} onclick={() => (allTime = true)}>All time</button>
				</div>
			</div>
		</div>
		{#if top.length}
		<!-- Top 3 as a podium: 2nd, 1st, 3rd -->
		<div class="mt-5 grid grid-cols-3 items-end gap-3">
			{#each [top[1], top[0], top[2]] as r, i (i)}
				{#if r}
					<a href="/learning-development/people/{r.employeeId}" class="flex flex-col items-center gap-1 rounded-t-xl px-2 pt-3 text-center {i === 1 ? 'bg-amber-50 pb-6 dark:bg-amber-500/10' : 'bg-surface-alt pb-3'}">
						<span class="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold {i === 1 ? 'bg-amber-400 text-white' : 'bg-inset text-text-primary'}">{r.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('')}</span>
						<span class="w-full truncate text-xs font-semibold text-text-primary">{r.name}</span>
						<span class="text-[11px] text-text-muted">#{r.rank} · {r.points} pts</span>
					</a>
				{:else}<span></span>{/if}
			{/each}
		</div>
			<!-- The list runs edge to edge in the card: no side gap, no rounding -->
			<ol class="-mx-5 -mb-5 mt-4 divide-y divide-border-default border-t border-border-default">
				{#each top.slice(3) as r (r.employeeId)}
					<li>
						<a href="/learning-development/people/{r.employeeId}" class="flex items-center gap-3 bg-surface px-4 py-3 text-sm hover:bg-inset">
							<span class="w-8 shrink-0 text-center font-extrabold tabular-nums {r.rank <= 3 ? 'text-amber-500' : 'text-text-muted'}">#{r.rank}</span>
							<span class="min-w-0 flex-1 truncate"><span class="font-semibold text-text-primary">{r.name}</span> <span class="text-xs text-text-muted">· {r.department}</span></span>
							<span class="font-semibold tabular-nums text-text-primary">{r.points} pts</span>
						</a>
					</li>
				{/each}
			</ol>
		{:else}
			<p class="mt-4 rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">Nobody has earned points {allTime ? 'yet' : 'this year'}{dept ? ` in ${dept}` : ''}.</p>
		{/if}
	</section>
