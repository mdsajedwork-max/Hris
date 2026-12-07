<!-- The people a level or cluster won, or the people with none (ld-tna-levels-clusters) -->
<script lang="ts">
	import { Modal } from '$lib/components/ui';
	import type { Employee } from '$lib/data/learning-development/employees';

	let { title, subtitle, people, also, onclose }: { title: string; subtitle: string; people: Employee[]; also?: (id: string) => string[]; onclose: () => void } = $props();
	let open = $state(true);
</script>

<Modal bind:open {title} {subtitle} maxWidth="xl" reveal="dots" onclosed={onclose}>
	<div class="max-h-[60vh] overflow-y-auto rounded-xl border border-border-default">
		<table class="w-full text-sm">
			<thead class="sticky top-0 bg-surface-alt text-left text-xs font-semibold text-text-muted">
				<tr><th class="px-4 py-2">Employee</th><th class="px-4 py-2">Designation</th><th class="px-4 py-2">Department</th><th class="px-4 py-2">Type · Category</th></tr>
			</thead>
			<tbody>
				{#each people as e (e.id)}
					{@const more = also?.(e.id) ?? []}
					<tr class="border-t border-border-default align-top">
						<td class="px-4 py-2">
							<p class="font-medium text-text-primary">{e.name}</p>
							<p class="text-[11px] text-text-muted">{e.id}{more.length ? ` · also matches ${more.join(', ')}` : ''}</p>
						</td>
						<td class="px-4 py-2 text-text-secondary">{e.designation}</td>
						<td class="px-4 py-2 text-text-secondary">{e.department}</td>
						<td class="px-4 py-2 text-xs text-text-muted">{e.employmentType} · {e.category}</td>
					</tr>
				{:else}
					<tr><td colspan="4" class="px-4 py-8 text-center text-sm text-text-muted">Nobody here.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</Modal>
