<!-- A training's status on an MDP, with its reason (ld-tna-mdp-approvals) -->
<script lang="ts">
	import type { MdpLine } from '$lib/data/learning-development/tna/types';

	let { l }: { l: MdpLine } = $props();
	const TONE: Record<MdpLine['status'], string> = {
		Proposed: 'bg-inset text-text-muted',
		'Supervisor Approved': 'bg-primary-soft text-primary',
		'HR Approved': 'bg-status-present-bg text-status-present-text',
		Rejected: 'bg-status-absent-bg text-status-absent-text',
		Deferred: 'bg-status-late-bg text-status-late-text',
		Scheduled: 'bg-primary-soft text-primary',
		Enrolled: 'bg-status-present-bg text-status-present-text',
		Completed: 'bg-status-present-bg text-status-present-text',
		'No-show': 'bg-status-absent-bg text-status-absent-text'
	};
</script>

<span class="inline-flex shrink-0 flex-col items-end">
	<span class="rounded-md px-1.5 py-0.5 text-[11px] font-semibold {TONE[l.status]}">{l.status}{l.newCourse ? ' · new course' : ''}{l.rebatched ? ' · re-batched' : ''}</span>
	{#if l.reason}<span class="mt-0.5 max-w-56 truncate text-[11px] text-text-muted" title={l.reason}>{l.reason}</span>{/if}
</span>
