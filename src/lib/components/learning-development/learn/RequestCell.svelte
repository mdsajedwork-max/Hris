<!-- One request to L&D as a cell (CaseCard layout): what was asked, for which course, its status and the answer -->
<script lang="ts">
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';

	interface Props {
		what: string;
		/** The course, or what the request is about */
		about?: string;
		detail?: string;
		reason?: string;
		at: string;
		status: string;
		tone: 'pending' | 'good' | 'bad' | 'info';
		decidedAt?: string;
		note?: string;
	}
	let { what, about, detail, reason, at, status, tone, decidedAt, note }: Props = $props();
	const TONE = { pending: 'text-status-late-text', good: 'text-status-present-text', bad: 'text-status-absent-text', info: 'text-primary' };
</script>

<div class="bg-surface p-5">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<p class="truncate text-sm font-bold text-text-primary">{what}</p>
			{#if about}<p class="truncate text-[11px] text-text-muted">{about}</p>{/if}
		</div>
		<span class="shrink-0 text-xs font-bold {TONE[tone]}">{status}</span>
	</div>
	{#if detail}<p class="mt-3 text-xs font-semibold text-text-primary">{detail}</p>{/if}
	{#if reason}<p class="mt-1 line-clamp-2 text-xs text-text-secondary">“{reason}”</p>{/if}
	<p class="mt-3 text-xs text-text-muted">
		Asked {formatDate(at)}{#if decidedAt} · answered {formatDateTime(decidedAt)}{/if}{#if note} · {note}{/if}
	</p>
</div>
