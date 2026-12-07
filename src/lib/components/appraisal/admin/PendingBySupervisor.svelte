<script lang="ts">
	import Section from '$lib/components/self-exit/shared/Section.svelte';
	import { BellRing } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';

	interface Props {
		onToast: (message: string) => void;
	}

	let { onToast }: Props = $props();

	const groups = $derived(store.adminProgress.pendingBySupervisor);
</script>

<Section title="Pending by supervisor" sub="Who still owes an action in {store.currentStage.name}">
	{#if groups.length === 0}
		<p class="py-6 text-center text-sm text-text-muted">Nothing pending for this stage.</p>
	{:else}
		<ul class="divide-y divide-border-subtle border border-border-default rounded-xl">
			{#each groups as group (group.supervisorId)}
				{@const sup = store.employee(group.supervisorId)}
				<li class="p-4 space-y-2">
					<div class="flex items-center justify-between gap-2">
						<div>
							<p class="text-sm font-semibold text-text-primary">{sup?.name}</p>
							<p class="text-xs text-text-muted">{group.items.length} pending item{group.items.length === 1 ? '' : 's'}</p>
						</div>
						<Button variant="outline" size="sm" onclick={() => onToast(`Reminder sent to ${sup?.name} (demo)`)}>
							{#snippet leadingIcon()}<BellRing class="w-4 h-4" />{/snippet}
							Send reminder
						</Button>
					</div>
					<ul class="space-y-1">
						{#each group.items as it (it.empId)}
							<li class="flex items-center justify-between text-xs">
								<span class="text-text-secondary">{store.employee(it.empId)?.name}</span>
								<span class="text-status-late-text font-medium">{it.item}</span>
							</li>
						{/each}
					</ul>
				</li>
			{/each}
		</ul>
	{/if}
</Section>
