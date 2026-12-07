<!-- The e-learning courses an MDP asks for (its Course column), read-only for the supervisor and HR. They go with the MDP:
	 HR approving it enrolls the employee in each catalogue course. -->
<script lang="ts">
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import type { Mdp } from '$lib/data/learning-development/tna/types';

	let { mdp }: { mdp: Mdp } = $props();
	const courses = $derived(mdp.courses ?? []);
</script>

{#if courses.length}
	<section>
		<h3 class="mb-1 text-sm font-bold text-text-primary">Courses</h3>
		<p class="mb-3 text-xs text-text-muted">E-learning courses they asked for. Approving the MDP enrolls them in each one.</p>
		<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
			{#each courses as c (c.id)}
				<li class="flex items-center gap-3 px-4 py-2.5">
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm text-text-primary">{c.title || trainingStore.byId(c.trainingId ?? '')?.title || 'No longer offered'}</span>
						<span class="block truncate text-xs text-text-muted">{c.category}{c.justification ? ` · ${c.justification}` : ''}</span>
					</span>
					{#if mdp.status === 'approved'}<span class="rounded-md bg-status-present-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-present-text">{c.trainingId ? 'Enrolled' : 'Approved'}</span>{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}
