<script lang="ts">
	import { X, History } from '@lucide/svelte';
	import type { SeparationRecord } from '$lib/data/offboardingMockData';
	import { stepDef } from '$lib/data/offboardingSteps';
	import { formatDateTime } from '$lib/data/offboardingDates';

	interface Props {
		isOpen: boolean;
		record: SeparationRecord;
		onClose: () => void;
	}

	let { isOpen, record, onClose }: Props = $props();

	// Newest first
	let entries = $derived([...record.activity].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)));

	function stepLabel(step: SeparationRecord['activity'][number]['step']): string {
		return step === 'case' ? 'Case' : `${stepDef(step).order}. ${stepDef(step).short}`;
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (isOpen && e.key === 'Escape') {
			onClose();
			e.preventDefault();
		}
	}}
/>

{#if isOpen}
	<div class="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Case activity log">
		<button type="button" class="flex-1 cursor-default" aria-label="Close activity log" onclick={onClose}></button>
		<aside class="w-full max-w-lg h-full bg-surface border-l border-border-default shadow-2xl flex flex-col">
			<header class="px-5 py-4 border-b border-border-default flex items-center justify-between gap-3">
				<div class="flex items-center gap-2.5 min-w-0">
					<span class="w-8 h-8 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0"><History class="w-4 h-4" /></span>
					<div class="min-w-0">
						<h3 class="text-sm font-extrabold text-text-primary">Activity log</h3>
						<p class="text-[11px] text-text-muted truncate">{record.name} · {record.employeeCode} · {entries.length} entries</p>
					</div>
				</div>
				<button type="button" onclick={onClose} class="w-8 h-8 rounded-lg hover:bg-inset text-text-muted hover:text-text-primary flex items-center justify-center cursor-pointer" aria-label="Close">
					<X class="w-4 h-4" />
				</button>
			</header>

			<ol class="flex-1 overflow-y-auto px-5 py-4 space-y-3">
				{#each entries as e (e.id)}
					<li class="relative pl-4 border-l-2 {e.action.startsWith('Returned') || e.action.includes('reopened') ? 'border-status-late' : e.action.includes('withdrawn') || e.action.includes('cancelled') ? 'border-status-absent' : 'border-border-default'}">
						<div class="flex items-baseline justify-between gap-2">
							<p class="text-xs font-bold text-text-primary">{e.action}</p>
							<span class="text-[10px] font-semibold tabular-nums text-text-muted shrink-0">{formatDateTime(e.at)}</span>
						</div>
						<p class="text-[11px] text-text-muted">
							<span class="font-semibold text-text-secondary">{stepLabel(e.step)}</span> · {e.performedBy} on behalf of {e.onBehalfOf}
						</p>
						{#if e.remarks}
							<p class="mt-1 text-[11px] text-text-secondary bg-inset rounded-md px-2 py-1">{e.remarks}</p>
						{/if}
					</li>
				{:else}
					<li class="text-xs text-text-muted">No activity yet.</li>
				{/each}
			</ol>
		</aside>
	</div>
{/if}
