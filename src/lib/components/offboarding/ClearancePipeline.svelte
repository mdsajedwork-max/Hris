<script lang="ts">
	import { FileText, ClipboardCheck, History, Check, CornerUpLeft, SkipForward } from '@lucide/svelte';
	import type { SeparationRecord, StepKey } from '$lib/data/offboardingMockData';
	import { STEPS } from '$lib/data/offboardingSteps';
	import { stepProgress, activeSteps } from '$lib/data/offboardingLifecycle';
	import { formatDate, isOverdue } from '$lib/data/offboardingDates';
	import ProgressRing from './ProgressRing.svelte';

	interface Props {
		record: SeparationRecord;
		/** Step shown in the action panel */
		viewedStep: StepKey;
		onSelectStep: (key: StepKey) => void;
		onOpenExitInterview: () => void;
		onOpenSettlementSlip: () => void;
		onOpenActivity: () => void;
	}

	let { record, viewedStep, onSelectStep, onOpenExitInterview, onOpenSettlementSlip, onOpenActivity }: Props = $props();

	let progress = $derived(stepProgress(record));
	let active = $derived(activeSteps(record));
	let cleared = $derived(record.clearances.filter((c) => c.status === 'Cleared').length);

	type Tone = 'done' | 'active' | 'overdue' | 'returned' | 'skipped' | 'upcoming';

	function toneOf(key: StepKey): Tone {
		const st = record.steps[key];
		if (st.status === 'completed') return 'done';
		if (st.status === 'skipped') return 'skipped';
		if (st.status === 'in-progress') {
			if (st.returnedBy) return 'returned';
			const def = STEPS.find((s) => s.key === key)!;
			return record.status === 'Active' && isOverdue(def.due(record)) ? 'overdue' : 'active';
		}
		return 'upcoming';
	}

	const toneChip: Record<Tone, string> = {
		done: 'bg-status-present-bg text-status-present-text border-status-present/30',
		active: 'bg-primary-soft text-primary border-primary/40',
		overdue: 'bg-status-absent-bg text-status-absent-text border-status-absent/40',
		returned: 'bg-status-late-bg text-status-late-text border-status-late/40',
		skipped: 'bg-inset text-text-muted border-border-subtle line-through decoration-text-muted/50',
		upcoming: 'bg-surface text-text-muted border-border-default'
	};

	const toneLabel: Record<Tone, string> = {
		done: 'Completed',
		active: 'In progress',
		overdue: 'Overdue',
		returned: 'Returned',
		skipped: 'Not applicable',
		upcoming: 'Upcoming'
	};

	function dueText(key: StepKey): string {
		const st = record.steps[key];
		if (st.status === 'completed') return `Done ${formatDate(st.completedAt)}`;
		if (st.status === 'skipped') return 'Skipped';
		const due = STEPS.find((s) => s.key === key)!.due(record);
		return due ? `Due ${formatDate(due)}` : 'No SOP SLA';
	}

	function tipOf(key: StepKey, tone: Tone): string {
		const def = STEPS.find((s) => s.key === key)!;
		const q = record.steps[key].returnQuery;
		return [`${def.order}. ${def.name}`, `Owner: ${def.owner(record)}`, `SOP ${def.clause}`, `${toneLabel[tone]} · ${dueText(key)}`, q ? `Query: ${q}` : '']
			.filter(Boolean)
			.join('\n');
	}

	const action =
		'inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-inset hover:bg-border-default/70 text-xs font-bold text-text-primary whitespace-nowrap transition-colors cursor-pointer';
</script>

<div class="rounded-b-xl border border-border-default/90 bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none px-4 py-4 space-y-4">
	<div class="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
		<!-- Who -->
		<div class="flex items-center gap-3 min-w-0 flex-1">
			<div class="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center font-black text-sm shrink-0">
				{record.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
			</div>
			<div class="min-w-0">
				<div class="flex items-baseline gap-2">
					<h2 class="text-lg font-black text-text-primary tracking-tight truncate">{record.name}</h2>
					<span class="text-xs tabular-nums font-semibold text-text-muted">{record.employeeCode}</span>
				</div>
				<p
					class="text-xs text-text-muted font-medium truncate"
					title="{record.designation} · {record.department} · {record.unit} ({record.jobstation})"
				>
					{record.designation} · {record.separationType} · {record.route} route · {record.separationType === 'Death' ? 'Date of death' : 'Last day'}
					<span class="tabular-nums text-text-secondary">{formatDate(record.lastWorkingDay)}</span>
				</p>
			</div>
		</div>

		<!-- Where it stands -->
		<div class="flex items-center gap-3 shrink-0">
			<ProgressRing done={progress.done} total={progress.total} complete={record.status === 'Closed'} label="{progress.done}/{progress.total}" />
			<div class="min-w-0 leading-tight">
				{#if record.status === 'Active'}
					<p class="text-sm font-black text-primary">{active.map((k) => STEPS.find((s) => s.key === k)!.short).join(' + ') || '—'}</p>
					<p class="text-[11px] font-semibold text-text-muted whitespace-nowrap tabular-nums">
						{#if active.includes('clearance')}{cleared}/{record.clearances.length} units cleared{:else}{record.overallStatus}{/if}
					</p>
				{:else}
					<p class="text-sm font-black {record.status === 'Closed' ? 'text-status-present-text' : 'text-text-secondary'}">{record.status}</p>
					<p class="text-[11px] font-semibold text-text-muted truncate max-w-[180px]" title={record.statusReason}>
						{record.status === 'Closed' ? 'Released & archived' : record.statusReason}
					</p>
				{/if}
			</div>
		</div>

		<!-- Quick actions -->
		<div class="flex items-center gap-2 shrink-0 lg:pl-8 lg:border-l lg:border-border-default/70">
			<button type="button" onclick={onOpenSettlementSlip} class={action} title="Open settlement voucher">
				<FileText class="w-4 h-4 text-text-muted" />
				Voucher
			</button>
			{#if record.separationType !== 'Death'}
				<button
					type="button"
					onclick={onOpenExitInterview}
					disabled={record.exitInterviewSubmitted || record.steps.handover.status !== 'in-progress'}
					class="{action} disabled:opacity-60 disabled:cursor-default"
					title="Exit interview · {record.exitInterviewSubmitted ? 'Recorded' : 'Pending'}"
				>
					<ClipboardCheck class="w-4 h-4 text-text-muted" />
					Exit Interview
					<span class="w-2 h-2 rounded-full {record.exitInterviewSubmitted ? 'bg-status-present' : 'bg-status-late'}"></span>
				</button>
			{/if}
			<button type="button" onclick={onOpenActivity} class={action} title="Case activity log">
				<History class="w-4 h-4 text-text-muted" />
				Activity
				<span class="tabular-nums text-text-muted">{record.activity.length}</span>
			</button>
		</div>
	</div>

	<!-- SOP step strip: all 10 steps with status, owner and due date -->
	<ol class="grid grid-cols-2 sm:grid-cols-5 xl:grid-cols-10 gap-1.5" aria-label="SOP steps">
		{#each STEPS as def (def.key)}
			{@const tone = toneOf(def.key)}
			{@const selected = viewedStep === def.key}
			<li class="min-w-0">
				<button
					type="button"
					onclick={() => onSelectStep(def.key)}
					aria-current={selected ? 'step' : undefined}
					title={tipOf(def.key, tone)}
					class="w-full text-left rounded-lg border px-2 py-1.5 cursor-pointer transition-all {toneChip[tone]} {selected
						? 'ring-2 ring-primary ring-offset-1 ring-offset-surface'
						: 'hover:-translate-y-0.5'}"
				>
					<span class="flex items-center gap-1 text-[10px] font-extrabold tabular-nums">
						{#if tone === 'done'}<Check class="w-3 h-3" strokeWidth={3} />{:else if tone === 'returned'}<CornerUpLeft class="w-3 h-3" />{:else if tone === 'skipped'}<SkipForward class="w-3 h-3" />{:else}{def.order}{/if}
						<span class="truncate">{def.short}</span>
					</span>
					<span class="block text-[10px] font-semibold opacity-80 truncate tabular-nums no-underline">
						{tone === 'overdue' ? 'Overdue · ' : tone === 'returned' ? 'Returned · ' : ''}{dueText(def.key)}
					</span>
				</button>
			</li>
		{/each}
	</ol>
	<p class="-mt-2 text-[10px] text-text-muted">
		Steps 3 (Handover & Exit Interview) and 4 (Clearances) run in parallel after HR acceptance; the top sheet starts when both are done. Click a step to view or work it.
	</p>
</div>
