<script lang="ts">
	import {
		Search,
		Filter,
		ArrowUpRight,
		CheckCircle2,
		Clock,
		AlertCircle,
		X,
		Building2,
		Layers
	} from '@lucide/svelte';
	import type { DeptId, OverallStatus, SeparationRecord } from '$lib/data/offboardingMockData';
	import { DEPT_DEFS } from '$lib/data/offboardingSteps';
	import { isPaid } from '$lib/data/offboardingLifecycle';
	import { formatDate } from '$lib/data/offboardingDates';

	interface Props {
		records: SeparationRecord[];
		selectedEnroll: string;
		onSelectRecord: (record: SeparationRecord) => void;
		onOpenDossier?: (record: SeparationRecord) => void;
		activeKpiFilter?: string;
		onResetKpiFilter?: () => void;
		/** Reports the ordered enrolls currently visible, used for dossier Prev/Next */
		onQueueChange?: (enrolls: string[]) => void;
	}

	let {
		records,
		selectedEnroll,
		onSelectRecord,
		onOpenDossier,
		activeKpiFilter = 'ALL',
		onResetKpiFilter,
		onQueueChange
	}: Props = $props();

	let searchQuery = $state('');
	let selectedStage = $state<string>('ALL');
	let selectedDeptBlocker = $state<string>('ALL');

	// Tabs map to derived overall statuses; 'Archived' groups closed, withdrawn and cancelled cases
	const stages: { id: string; label: string; match: (s: OverallStatus) => boolean }[] = [
		{ id: 'ALL', label: 'All Stages', match: () => true },
		{ id: 'In Clearance', label: 'In Clearance', match: (s) => s === 'In Clearance' },
		{ id: 'In Settlement', label: 'Settlement', match: (s) => s === 'In Settlement' },
		{ id: 'In Audit', label: 'IAC Audit', match: (s) => s === 'In Audit' },
		{ id: 'In Approval', label: 'Approvals', match: (s) => s === 'In Approval' },
		{ id: 'Payment', label: 'Payment & Closure', match: (s) => s === 'Payment' || s === 'Closure' },
		{ id: 'Archived', label: 'Archived', match: (s) => s === 'Closed' || s === 'Withdrawn' || s === 'Cancelled' }
	];

	const departments = [
		{ id: 'ALL', label: 'Any blocker' },
		...(Object.entries(DEPT_DEFS) as [DeptId, (typeof DEPT_DEFS)[DeptId]][]).map(([id, d]) => ({ id, label: d.name }))
	];

	const statusTone: Record<OverallStatus, string> = {
		'In Clearance': 'bg-status-late-bg text-status-late-text border-status-late/30',
		'In Settlement': 'bg-status-movement-bg text-status-movement-text border-status-movement/30',
		'In Audit': 'bg-status-movement-bg text-status-movement-text border-status-movement/30',
		'In Approval': 'bg-primary-soft text-primary border-primary/30',
		Payment: 'bg-status-present-bg text-status-present-text border-status-present/30',
		Closure: 'bg-status-present-bg text-status-present-text border-status-present/30',
		Closed: 'bg-status-present-bg text-status-present-text border-status-present/30',
		Withdrawn: 'bg-inset text-text-muted border-border-default',
		Cancelled: 'bg-inset text-text-muted border-border-default'
	};

	let filteredRecords = $derived(
		records.filter((rec) => {
			const q = searchQuery.toLowerCase().trim();
			const matchesText =
				!q ||
				rec.name.toLowerCase().includes(q) ||
				rec.employeeCode.toLowerCase().includes(q) ||
				rec.enroll.toLowerCase().includes(q) ||
				rec.department.toLowerCase().includes(q) ||
				rec.designation.toLowerCase().includes(q);

			const matchesStage = stages.find((st) => st.id === selectedStage)?.match(rec.overallStatus) ?? true;
			const matchesDeptBlocker =
				selectedDeptBlocker === 'ALL' ||
				(rec.status === 'Active' && rec.clearances.some((c) => c.deptId === selectedDeptBlocker && c.status !== 'Cleared'));

			let matchesKpi = true;
			if (activeKpiFilter === 'CLEARANCE') {
				matchesKpi = rec.status === 'Active' && rec.overallStatus === 'In Clearance';
			} else if (activeKpiFilter === 'AUDIT') {
				matchesKpi = rec.status === 'Active' && ['In Settlement', 'In Audit', 'In Approval'].includes(rec.overallStatus);
			} else if (activeKpiFilter === 'DISBURSED') {
				matchesKpi = isPaid(rec) && (rec.status === 'Active' || rec.status === 'Closed');
			} else if (activeKpiFilter === 'ALL') {
				matchesKpi = true;
			}

			return matchesText && matchesStage && matchesDeptBlocker && matchesKpi;
		})
	);

	$effect(() => {
		onQueueChange?.(filteredRecords.map((r) => r.enroll));
	});

	function stageCount(id: string): number {
		const st = stages.find((s) => s.id === id);
		return st ? records.filter((r) => st.match(r.overallStatus)).length : 0;
	}

	function format(val: number): string {
		return '৳ ' + Math.round(val).toLocaleString('en-IN');
	}

	function getClearedCount(rec: SeparationRecord): number {
		return rec.clearances.filter((c) => c.status === 'Cleared').length;
	}

	function getPendingDeptNames(rec: SeparationRecord): string {
		const pending = rec.clearances.filter((c) => c.status !== 'Cleared').map((c) => c.name);
		return pending.length > 0 ? pending.join(', ') : 'All cleared';
	}
</script>

<div class="rounded-xl border border-border-default/90 bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none p-5 space-y-4">
	<!-- Title, search and blocker filter -->
	<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
		<h3 class="flex items-baseline gap-2 text-sm font-extrabold text-text-primary">
			Separation Directory
			<span class="text-xs font-semibold text-text-muted tabular-nums">{filteredRecords.length}</span>
		</h3>

		<div class="flex items-center gap-2.5 flex-wrap">
			<div class="relative">
				<Search class="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
				<input
					type="text"
					bind:value={searchQuery}
					placeholder="Search name or code"
					class="h-9 pl-9 pr-7 text-xs rounded-lg bg-inset text-text-primary placeholder:text-text-muted outline-none focus:ring-2 focus:ring-primary/30 w-48 sm:w-60 transition-all"
				/>
				{#if searchQuery}
					<button
						type="button"
						onclick={() => (searchQuery = '')}
						aria-label="Clear search"
						class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text-primary cursor-pointer"
					>
						×
					</button>
				{/if}
			</div>

			<select
				bind:value={selectedDeptBlocker}
				aria-label="Pending department"
				class="h-9 px-3 text-xs rounded-lg bg-inset text-text-primary outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer transition-all"
			>
				{#each departments as dept}
					<option value={dept.id}>{dept.label}</option>
				{/each}
			</select>
		</div>
	</div>

	<!-- Stage tabs -->
	<div class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle">
		<div class="flex items-center gap-5 flex-wrap">
			{#each stages as st}
				{@const active = selectedStage === st.id}
				<button
					type="button"
					onclick={() => (selectedStage = st.id)}
					class="-mb-px pb-2 text-xs font-bold border-b-2 transition-colors cursor-pointer {active
						? 'border-primary text-primary'
						: 'border-transparent text-text-muted hover:text-text-primary'}"
				>
					{st.label}
					<span class="ml-1 tabular-nums font-semibold {active ? 'text-primary/70' : 'text-text-muted/70'}">{stageCount(st.id)}</span>
				</button>
			{/each}
		</div>

		{#if activeKpiFilter !== 'ALL' || selectedStage !== 'ALL' || selectedDeptBlocker !== 'ALL' || searchQuery}
			<button
				type="button"
				onclick={() => {
					searchQuery = '';
					selectedStage = 'ALL';
					selectedDeptBlocker = 'ALL';
					if (onResetKpiFilter) onResetKpiFilter();
				}}
				class="pb-2 text-xs font-bold text-primary hover:underline cursor-pointer"
			>
				Reset filters
			</button>
		{/if}
	</div>

	<!-- Table with Semantic Tokens -->
	<div class="overflow-x-auto border border-border-default rounded-lg">
		<table class="w-full text-left text-xs">
			<thead class="bg-surface-alt text-text-muted uppercase tracking-wider font-extrabold border-b border-border-default text-[11px]">
				<tr>
					<th class="py-2.5 px-3.5">Enroll / Code</th>
					<th class="py-2.5 px-3.5">Employee Name</th>
					<th class="py-2.5 px-3.5">Department & Unit</th>
					<th class="py-2.5 px-3.5">Clearance Progress</th>
					<th class="py-2.5 px-3.5">SOP Status</th>
					<th class="py-2.5 px-3.5">Last Working Day</th>
					<th class="py-2.5 px-3.5 text-right">Net Settlement</th>
					<th class="py-2.5 px-3.5 text-center">Action</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-border-subtle">
				{#if filteredRecords.length === 0}
					<tr>
						<td colspan="8" class="text-center py-10 text-text-muted">
							<div class="max-w-xs mx-auto space-y-2">
								<p class="text-sm font-bold text-text-primary">No separation cases found</p>
								<p class="text-xs text-text-muted">No records match the selected search, stage, or KPI criteria.</p>
								<button
									type="button"
									onclick={() => {
										searchQuery = '';
										selectedStage = 'ALL';
										selectedDeptBlocker = 'ALL';
										if (onResetKpiFilter) onResetKpiFilter();
									}}
									class="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-strong transition-colors cursor-pointer"
								>
									Clear All Filters
								</button>
							</div>
						</td>
					</tr>
				{:else}
					{#each filteredRecords as rec}
						{@const isSelected = rec.enroll === selectedEnroll}
						{@const clearedCount = getClearedCount(rec)}
						{@const total = rec.clearances.length}
						{@const pendingDeptText = getPendingDeptNames(rec)}
						<tr
							class="hover:bg-inset/70 transition-colors cursor-pointer {isSelected
								? 'bg-primary-soft/40 border-l-2 border-l-primary font-medium'
								: ''}"
							onclick={() => onSelectRecord(rec)}
						>
							<td class="py-3 px-3.5 font-semibold text-text-primary whitespace-nowrap">
								<div>
									<span class="text-xs tabular-nums font-bold">{rec.employeeCode}</span>
									<span class="block text-[10px] text-text-muted">#{rec.enroll}</span>
								</div>
							</td>
							<td class="py-3 px-3.5 whitespace-nowrap">
								<p class="font-bold text-text-primary">{rec.name}</p>
								<p class="text-[11px] text-text-muted">{rec.designation}</p>
							</td>
							<td class="py-3 px-3.5 whitespace-nowrap">
								<p class="text-text-primary font-medium">{rec.department}</p>
								<span class="inline-block text-[10px] font-bold text-text-muted">{rec.unit} • {rec.jobstation.split(',')[1] || rec.jobstation}</span>
							</td>
							<!-- Micro-Progress Indicator for Clearances -->
							<td class="py-3 px-3.5 whitespace-nowrap" title="Pending: {pendingDeptText}">
								<div class="space-y-1">
									<div class="flex items-center justify-between text-[10px] font-bold">
										<span class={clearedCount === total ? 'text-status-present-text' : 'text-text-primary'}>
											{clearedCount}/{total} Cleared
										</span>
										{#if clearedCount === total}
											<span class="text-status-present-text font-bold">100%</span>
										{:else}
											<span class="text-status-late-text font-medium">{total - clearedCount} left</span>
										{/if}
									</div>
									<div class="w-24 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
										<div
											class="h-full rounded-full transition-all {clearedCount === total
												? 'bg-status-present'
												: clearedCount >= total * 0.6
													? 'bg-status-late'
													: 'bg-primary'}"
											style="width: {(clearedCount / total) * 100}%"
										></div>
									</div>
								</div>
							</td>
							<!-- Status Badges using Design System Semantic Tokens -->
							<td class="py-3 px-3.5 whitespace-nowrap">
								<span class="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border {statusTone[rec.overallStatus]}">
									<span class="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
									{rec.overallStatus}
								</span>
								<span class="block mt-0.5 text-[10px] text-text-muted truncate max-w-[180px]" title={rec.currentStage}>
									{rec.status === 'Active' ? rec.currentStage : rec.statusReason ?? ''}{rec.steps.topsheet.returnedBy ? ' · returned' : ''}
								</span>
							</td>
							<td class="py-3 px-3.5 whitespace-nowrap text-text-secondary font-medium tabular-nums">
								{formatDate(rec.lastWorkingDay)}
							</td>
							<td class="py-3 px-3.5 text-right whitespace-nowrap font-bold text-text-primary tabular-nums">
								{format(rec.settlement.netPayable)}
							</td>
							<td class="py-3 px-3.5 text-center whitespace-nowrap">
								<button
									type="button"
									onclick={(e) => {
										e.stopPropagation();
										onSelectRecord(rec);
										if (onOpenDossier) onOpenDossier(rec);
									}}
									class="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-bold rounded-lg bg-primary hover:bg-primary-strong active:bg-primary-pressed active:translate-y-[0.5px] text-white shadow-xs transition-all cursor-pointer"
								>
									Open Dossier
									<ArrowUpRight class="w-3.5 h-3.5" />
								</button>
							</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>
</div>
