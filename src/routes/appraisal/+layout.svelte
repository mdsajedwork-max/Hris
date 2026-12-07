<script lang="ts">
	import AppraisalDevSimulator from '$lib/components/appraisal/AppraisalDevSimulator.svelte';

	// Each Appraisal screen renders its own AppraisalShell (hero, "Needs you" panel, working area)
	let { children } = $props();
</script>

{@render children()}

<AppraisalDevSimulator />
