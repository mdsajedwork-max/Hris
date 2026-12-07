<!-- What the employee still has to return or settle: each department's open checklist items (clearance-checklist-templates) -->
<script lang="ts">
	import type { ClearanceTask } from '$lib/data/self-exit/types';
	import StatusMark from '../shared/StatusMark.svelte';
	import Section from '../shared/Section.svelte';
	import { EDGE_GRID } from '../shared/edge';

	let { clearances }: { clearances: ClearanceTask[] } = $props();
	const open = $derived(clearances.flatMap((t) => (t.items ?? []).filter((i) => !i.done).map((i) => ({ ...i, dept: t.label }))));
</script>

{#if open.length}
	<Section title="Still to return or settle" sub="{open.length} item{open.length === 1 ? '' : 's'} open. Each department ticks them off as you return or settle them before your last day.">
		<ul class="{EDGE_GRID} sm:grid-cols-2 xl:grid-cols-3">
			{#each open as a (a.id)}
				<li class="flex items-center justify-between gap-3 bg-surface px-6 py-3">
					<span class="min-w-0">
						<span class="block truncate text-sm text-text-primary">{a.label}</span>
						<span class="block text-[11px] text-text-muted">{a.dept}</span>
					</span>
					<span class="flex shrink-0 items-center gap-1.5 text-xs text-text-muted"><StatusMark status="pending" />Open</span>
				</li>
			{/each}
		</ul>
	</Section>
{/if}
