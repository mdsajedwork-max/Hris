<script lang="ts">
	import StatTile from '$lib/components/exit-cases/StatTile.svelte';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	const p = $derived(store.adminProgress);
	const pctOf = (n: number) => (p.total ? Math.round((n / p.total) * 100) : 0);
</script>

<!-- Cycle progress figures, open on the page like the desk heroes -->
<dl class="flex flex-wrap gap-x-14 gap-y-6">
	<StatTile label="Topics confirmed ({p.topicsConfirmed}/{p.total})" value="{pctOf(p.topicsConfirmed)}%" />
	<StatTile label="Self-ratings ({p.selfSubmitted}/{p.total})" value="{pctOf(p.selfSubmitted)}%" />
	<StatTile label="Supervisor ratings ({p.supervisorSubmitted}/{p.total})" value="{pctOf(p.supervisorSubmitted)}%" />
	<StatTile label="Open concerns" value={p.openConcerns} tone={p.openConcerns ? 'absent' : 'plain'} />
</dl>
