<script lang="ts">
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import type { StageId } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import StatusStrip from './StatusStrip.svelte';
	import KpiRow from './KpiRow.svelte';
	import ProgressFunnel from './ProgressFunnel.svelte';
	import GradeDistribution from './GradeDistribution.svelte';
	import ResultsPreview from './ResultsPreview.svelte';

	interface Props {
		onOpenStep: (stage: StageId, tab?: string) => void;
	}

	let { onOpenStep }: Props = $props();

	const hasResults = $derived(store.isAtOrAfter('calculation'));
</script>

<!-- Monitor only: where we are, what needs attention, progress, results once they exist -->
<div class="space-y-5">
	<StatusStrip {onOpenStep} />
	<KpiRow />

	<Section title={hasResults ? 'Grade distribution' : 'Cycle progress'} sub={hasResults ? 'Calibration check across rated employees' : 'How far each stage has got'}>
		{#if hasResults}
			<GradeDistribution />
		{:else}
			<ProgressFunnel />
		{/if}
	</Section>

	{#if hasResults}
		<Section title="Results" sub="Final score and grade per employee">
			<ResultsPreview showDistribution={false} />
		</Section>
	{/if}
</div>
