<!-- An MDP's approval log, newest first (ld-tna-mdp-approvals) -->
<script lang="ts">
	import { employeeById } from '$lib/data/learning-development/employees';
	import type { LogEntry } from '$lib/data/learning-development/tna/types';
	import { formatDateTime } from '$lib/data/offboardingDates';

	let { log }: { log: LogEntry[] } = $props();
	const rows = $derived([...log].reverse());
	const who = (by: string) => employeeById(by)?.name ?? by;
</script>

<section>
	<h3 class="mb-3 text-sm font-bold text-text-primary">History</h3>
	{#if rows.length}
		<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
			{#each rows as r, i (i)}
				<li class="px-4 py-2.5">
					<p class="text-sm text-text-primary">{r.action}</p>
					<p class="text-xs text-text-muted">{formatDateTime(r.at)} · {who(r.by)} · {r.role}</p>
					{#if r.comment}<p class="mt-0.5 text-xs text-text-secondary">“{r.comment}”</p>{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="text-sm text-text-muted">Nothing recorded yet.</p>
	{/if}
</section>
