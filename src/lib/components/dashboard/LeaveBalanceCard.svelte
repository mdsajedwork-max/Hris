<script lang="ts">
	import { Home } from '@lucide/svelte';
	import type { LeaveBalanceCategory } from '$lib/data/dashboardMockData';

	interface Props {
		balances: LeaveBalanceCategory[];
	}

	let { balances }: Props = $props();

	function getBarColor(color: 'emerald' | 'rose' | 'slate'): string {
		switch (color) {
			case 'emerald':
				return 'bg-[#10b981]';
			case 'rose':
				return 'bg-[#ef4444]';
			default:
				return 'bg-slate-300 dark:bg-slate-700';
		}
	}
</script>

<div
	class="bg-surface border border-border-default/80 dark:border-slate-800 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none"
>
	<!-- Header -->
	<div class="flex items-center gap-3 mb-5">
		<div
			class="w-10 h-10 rounded-lg bg-[#9333ea] flex items-center justify-center text-white shrink-0 shadow-xs"
		>
			<Home class="w-5 h-5 stroke-[2.2]" />
		</div>
		<div>
			<h3 class="text-base font-bold text-text-primary leading-tight">My Leave Balance</h3>
			<p class="text-xs text-text-muted mt-0.5">Available leave days</p>
		</div>
	</div>

	<!-- Leave Categories -->
	<div class="space-y-4">
		{#each balances as item (item.name)}
			{@const percentage = item.total > 0 ? Math.min(100, Math.round((item.taken / item.total) * 100)) : 0}
			<div>
				<!-- Title & Fraction -->
				<div class="flex items-center justify-between text-xs">
					<span class="font-medium text-slate-700 dark:text-slate-200">{item.name}</span>
					<span class="font-extrabold text-text-primary">{item.taken}/{item.total}</span>
				</div>

				<!-- Track -->
				<div class="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden my-1.5">
					<div
						class="h-full rounded-full transition-all duration-300 {getBarColor(item.color)}"
						style="width: {percentage}%"
					></div>
				</div>

				<!-- Taken / Remaining Counts -->
				<div class="flex items-center justify-between text-[11px] text-text-muted font-medium">
					<span>Taken: {item.taken}</span>
					<span>Remaining: {item.remaining}</span>
				</div>
			</div>
		{/each}
	</div>
</div>
