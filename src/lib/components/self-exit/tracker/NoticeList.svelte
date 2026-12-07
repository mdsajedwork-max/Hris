<!-- Reminders and delay/escalation notices, derived from the SLA plan (FR-NTF-02) -->
<script lang="ts">
	import { Alert02Icon, Notification01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import Section from '../shared/Section.svelte';
	import { EDGE_LIST } from '../shared/edge';
</script>

{#if x.notices.length}
	<Section title="Notices" sub="Reminders and delays on your exit.">
		<ul class="bg-surface {EDGE_LIST}">
			{#each x.notices as n (n.key)}
				<li class="flex gap-3 border-l-2 px-6 py-4 {n.kind === 'breach' ? 'border-l-status-absent' : 'border-l-status-late'}">
					<HugeiconsIcon
						icon={n.kind === 'breach' ? Alert02Icon : Notification01Icon}
						size={18}
						class="mt-0.5 shrink-0 {n.kind === 'breach' ? 'text-status-absent-text' : 'text-status-late-text'}"
					/>
					<div>
						<p class="text-sm font-semibold text-text-primary">{n.title}</p>
						<p class="mt-0.5 text-xs text-text-secondary">{n.detail}</p>
						{#if n.escalatedTo}<p class="mt-1 text-[11px] font-semibold text-status-absent-text">Escalated to {n.escalatedTo}</p>{/if}
					</div>
				</li>
			{/each}
		</ul>
	</Section>
{/if}
