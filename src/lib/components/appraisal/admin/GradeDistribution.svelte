<script lang="ts">
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	const rows = $derived(store.gradeDistribution);
	const rated = $derived(rows.reduce((s, r) => s + r.count, 0));
	const max = $derived(Math.max(1, ...rows.map((r) => r.count)));
</script>

<!-- Horizontal bars per grade (A21 progress bar pattern) -->
{#if rated === 0}
	<p class="py-6 text-center text-sm text-text-muted">No rated employees yet. The distribution fills in as supervisors submit ratings.</p>
{:else}
	<ul class="space-y-3">
		{#each rows as r (r.grade)}
			<li>
				<div class="flex items-center justify-between text-[13px] mb-1.5">
					<span class="flex items-center gap-2">
						<span class="font-bold text-text-primary w-7">{r.grade}</span>
						<span class="text-text-secondary">{r.label}</span>
					</span>
					<span class="font-semibold text-text-primary">
						{r.count}<span class="font-normal text-text-muted"> · {Math.round((r.count / rated) * 100)}%</span>
					</span>
				</div>
				<div class="h-1.5 w-full rounded-full bg-border-default overflow-hidden">
					<div class="h-full rounded-full bg-primary transition-[width] duration-300" style="width: {(r.count / max) * 100}%"></div>
				</div>
			</li>
		{/each}
	</ul>
	<p class="mt-3 text-xs text-text-muted">{rated} rated employee{rated === 1 ? '' : 's'}. Unrated employees are excluded.</p>
{/if}
