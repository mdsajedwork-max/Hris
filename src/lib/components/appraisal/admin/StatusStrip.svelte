<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import type { StageId } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	interface Props {
		onOpenStep: (stage: StageId) => void;
	}

	let { onOpenStep }: Props = $props();

	const stage = $derived(store.currentStage);
	const summary = $derived(store.stepReadiness[store.cycle.stage]?.map((c) => c.label).join(' · '));
</script>

<!-- Where the cycle is, and one button to the work -->
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-default pb-5">
	<div class="min-w-0">
		<p class="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">{store.cycle.name} · stage {store.stageIndex + 1} of {store.cycle.stages.length}</p>
		<h2 class="text-base font-bold text-text-primary leading-snug">
			{stage.name}
			<span class="text-sm font-normal text-text-muted">
				· ends {stage.end}{#if store.daysLeft != null} · {store.daysLeft} day{store.daysLeft === 1 ? '' : 's'} left{/if}
			</span>
		</h2>
		{#if summary}<p class="text-xs text-text-secondary mt-0.5">{summary}</p>{/if}
	</div>
	{#if store.cycle.stage !== 'closed'}
		<Button size="sm" class="shrink-0" onclick={() => onOpenStep(store.cycle.stage)}>
			Go to {stage.name}
			{#snippet trailingIcon()}<ArrowRight class="w-4 h-4" />{/snippet}
		</Button>
	{/if}
</div>
