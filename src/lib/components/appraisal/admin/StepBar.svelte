<script lang="ts">
	import { ArrowRight, Check, CircleAlert, CircleDashed } from '@lucide/svelte';
	import { Button, Modal } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import type { StageId } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	interface Props {
		onToast: (message: string) => void;
		onAdvanced: (stage: StageId) => void;
	}

	let { onToast, onAdvanced }: Props = $props();

	const labels: Partial<Record<StageId, { label: string; detail: string }>> = {
		setup: { label: 'Launch cycle', detail: 'Employees are notified and Topic Review opens. Topics can then change only through requests.' },
		'topic-review': { label: 'Lock topics', detail: 'Topics lock for everyone. Employees who didn’t respond are auto-confirmed.' },
		'self-rating': { label: 'Close self-rating', detail: 'Unsubmitted self-ratings are marked Not submitted and supervisors can start rating.' },
		'supervisor-rating': { label: 'Start calculation', detail: 'Supervisor ratings lock. Enter Corp scores and preview results next.' },
		calculation: { label: 'Publish results', detail: 'Every employee sees their final score and grade.' },
		'result-published': { label: 'Open dispute window', detail: 'Employees can raise one concern each.' },
		'dispute-window': { label: 'Close cycle', detail: 'Everything locks and results are archived. Open concerns keep the original score.' }
	};

	const action = $derived(labels[store.cycle.stage]);
	const checklist = $derived(store.stepReadiness[store.cycle.stage] ?? []);
	const blocked = $derived(store.cycle.stage === 'setup' && store.launchBlockers.length > 0);
	const missing = $derived(checklist.find((c) => c.detail)?.detail);

	const icon = { done: Check, partial: CircleDashed, blocked: CircleAlert };
	const tone = {
		done: 'bg-status-present-bg text-status-present-text',
		partial: 'bg-status-late-bg text-status-late-text',
		blocked: 'bg-status-absent-bg text-status-absent-text'
	};

	let open = $state(false);

	function confirm() {
		const label = action?.label;
		store.advanceStage();
		open = false;
		onToast(`${label}: cycle moved to ${store.currentStage.name}`);
		onAdvanced(store.cycle.stage);
	}
</script>

<!-- Sticky: the step's finish action and what is (not) ready, always in view -->
<div class="sticky top-[60px] z-20 -mx-1 px-1 pt-1 pb-2 bg-surface/90 backdrop-blur-sm">
	<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-border-default py-3">
		<div class="min-w-0">
			<p class="text-sm font-bold text-text-primary">{store.currentStage.name} <span class="text-xs font-medium text-primary">· current</span></p>
			{#if checklist.length}
				<ul class="mt-1.5 flex flex-wrap gap-1.5" aria-label="Readiness">
					{#each checklist as c (c.label)}
						{@const Icon = icon[c.state]}
						<li class="inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-xs font-semibold {tone[c.state]}">
							<Icon class="w-3 h-3" strokeWidth={3} />{c.label}
						</li>
					{/each}
				</ul>
			{/if}
			{#if blocked && missing}<p class="mt-1.5 text-xs text-status-absent-text">{missing}</p>{/if}
		</div>
		{#if action}
			<span class="shrink-0">
				<GlowCta size="sm" disabled={blocked} onclick={() => (open = true)}>
					{#snippet trailing()}<ArrowRight class="w-4 h-4" />{/snippet}
					{action.label}
				</GlowCta>
			</span>
		{/if}
	</div>
</div>

{#if action}
	<Modal bind:open title="{action.label}?" subtitle="{store.cycle.name} · {store.currentStage.name} → {store.nextStage?.name}" maxWidth="sm">
		<p class="text-sm text-text-secondary">{action.detail}</p>
		{#snippet footer()}
			<Button variant="outline" size="sm" onclick={() => (open = false)}>Cancel</Button>
			<Button size="sm" onclick={confirm}>{action.label}</Button>
		{/snippet}
	</Modal>
{/if}
