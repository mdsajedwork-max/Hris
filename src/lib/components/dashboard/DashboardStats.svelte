<script lang="ts">
	import { UserCheck, Coffee, Home, Clock } from '@lucide/svelte';
	import type { DashboardStat } from '$lib/data/dashboardMockData';

	interface Props {
		stats: DashboardStat[];
	}

	let { stats }: Props = $props();
</script>

<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
	{#each stats as stat (stat.id)}
		<div
			class="bg-surface border border-border-default/80 dark:border-slate-800 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none transition-all hover:shadow-sm flex items-center justify-between"
		>
			<div>
				<p class="text-[11px] font-extrabold uppercase tracking-wider text-text-muted mb-1">
					{stat.title}
				</p>
				<h2 class="text-[30px] font-black text-text-primary tracking-tight leading-none">
					{stat.value}
				</h2>
				{#if stat.subtext}
					<p class="text-[11px] text-text-muted mt-1 font-medium">
						{stat.subtext}
					</p>
				{/if}
			</div>

			<div
				class="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs {stat.badgeBg}"
			>
				{#if stat.iconType === 'user-check'}
					<UserCheck class="w-6 h-6 stroke-[2.2]" />
				{:else if stat.iconType === 'coffee'}
					<Coffee class="w-6 h-6 stroke-[2.2]" />
				{:else if stat.iconType === 'home'}
					<Home class="w-6 h-6 stroke-[2.2]" />
				{:else if stat.iconType === 'clock'}
					<Clock class="w-6 h-6 stroke-[2.2]" />
				{/if}
			</div>
		</div>
	{/each}
</div>
