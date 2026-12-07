<script lang="ts">
	import { Calendar, CalendarDays } from '@lucide/svelte';
	import type { HolidayItem } from '$lib/data/dashboardMockData';

	interface Props {
		holidays: HolidayItem[];
	}

	let { holidays }: Props = $props();
</script>

<div
	class="bg-surface border border-border-default/80 dark:border-slate-800 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none"
>
	<!-- Header -->
	<div class="flex items-center gap-3 mb-5">
		<div
			class="w-10 h-10 rounded-lg bg-[#2563eb] flex items-center justify-center text-white shrink-0 shadow-xs"
		>
			<Calendar class="w-5 h-5 stroke-[2.2]" />
		</div>
		<div>
			<h3 class="text-base font-bold text-text-primary leading-tight">Holidays</h3>
			<p class="text-xs text-text-muted mt-0.5">Holiday list for the year</p>
		</div>
	</div>

	<!-- Holiday List -->
	<div class="space-y-4">
		{#each holidays as item (item.name)}
			<div
				class="flex items-center justify-between p-3.5 rounded-lg bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/60 transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50"
			>
				<div>
					<h4 class="text-sm font-bold text-text-primary">{item.name}</h4>
					<div class="flex items-center gap-1.5 mt-1 text-xs text-text-muted">
						<CalendarDays class="w-3.5 h-3.5 text-rose-500 shrink-0" />
						<span>{item.date}</span>
					</div>
				</div>

				<span
					class="px-3 py-1 rounded-full text-[11px] font-semibold bg-blue-100/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 shrink-0"
				>
					{item.type}
				</span>
			</div>
		{/each}
	</div>
</div>
