<script lang="ts">
	import { Activity } from '@lucide/svelte';
	import {
		type AttendanceDay,
		type AttendanceStatus,
		statusColorMap
	} from '$lib/data/dashboardMockData';

	interface Props {
		days: AttendanceDay[];
		dateRange?: string;
	}

	let { days, dateRange = 'Monthly overview - Aug 26 - Sep 25, 2026' }: Props = $props();

	const legendRow1: AttendanceStatus[] = [
		'present',
		'late',
		'absent',
		'leave',
		'movement',
		'weekend'
	];
	const legendRow2: AttendanceStatus[] = ['holiday', 'no_data'];
</script>

<div
	class="bg-surface border border-border-default/80 dark:border-slate-800 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between"
>
	<!-- Header -->
	<div>
		<div class="flex items-center gap-3">
			<div
				class="w-10 h-10 rounded-lg bg-[#9333ea] flex items-center justify-center text-white shrink-0 shadow-xs"
			>
				<Activity class="w-5 h-5 stroke-[2.2]" />
			</div>
			<div>
				<h3 class="text-base font-bold text-text-primary leading-tight">Attendance Heat Map</h3>
				<p class="text-xs text-text-muted mt-0.5">{dateRange}</p>
			</div>
		</div>

		<!-- 7-Column Calendar Heat Map Grid (Full width, no excessive side padding) -->
		<div class="mt-5">
			<div class="grid grid-cols-7 gap-2 sm:gap-2.5 w-full">
				{#each days as day, idx (idx)}
					{@const meta = statusColorMap[day.status]}
					<div
						class="w-full aspect-[4/4.5] rounded-md flex flex-col items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xs {meta.bg} {meta.text} {day.isToday
							? 'ring-2 ring-white dark:ring-slate-900 ring-offset-2 ring-offset-emerald-500 z-10 scale-105 font-extrabold shadow-sm'
							: ''}"
						title="{day.dayOfWeek}, {day.month} {day.dayNumber}: {meta.label}{day.isToday
							? ' (Today)'
							: ''}"
					>
						<span class="text-[10px] font-semibold leading-none opacity-95">{day.dayOfWeek}</span>
						<span class="text-xs font-black leading-none mt-1">{day.dayNumber}</span>
					</div>
				{/each}
			</div>
		</div>
	</div>

	<!-- Status Color Legend (Clean 2-row layout matching reference) -->
	<div class="mt-5 pt-3.5 border-t border-border-subtle/60 space-y-1.5 text-[11px] text-text-muted">
		<div class="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1">
			{#each legendRow1 as status}
				{@const meta = statusColorMap[status]}
				<div class="flex items-center gap-1.5">
					<span class="w-2.5 h-2.5 rounded-sm shrink-0 {meta.bg}"></span>
					<span class="text-[11px] font-medium text-slate-600 dark:text-slate-400">{meta.label}</span>
				</div>
			{/each}
		</div>
		<div class="flex items-center justify-center gap-x-3.5">
			{#each legendRow2 as status}
				{@const meta = statusColorMap[status]}
				<div class="flex items-center gap-1.5">
					<span
						class="w-2.5 h-2.5 rounded-sm shrink-0 {meta.bg} {status === 'no_data'
							? 'border border-slate-300 dark:border-slate-700'
							: ''}"
					></span>
					<span class="text-[11px] font-medium text-slate-600 dark:text-slate-400">{meta.label}</span>
				</div>
			{/each}
		</div>
	</div>
</div>
