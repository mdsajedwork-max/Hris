<!-- One of the learner's certificates as a cell (CaseCard layout): number, course, status, and View / Download when issued -->
<script lang="ts">
	import { Download, Eye } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { formatDate } from '$lib/data/offboardingDates';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import type { Certificate } from '$lib/data/learning-development/certificates/types';

	let { c, onview }: { c: Certificate; onview: () => void } = $props();

	const STATUS: Record<Certificate['status'], [string, string]> = {
		issued: ['Issued', 'text-status-present-text'],
		pending: ['Awaiting release', 'text-status-late-text'],
		revoked: ['Revoked', 'text-status-absent-text'],
		rejected: ['Not released', 'text-text-muted']
	};
</script>

<div class="bg-surface p-5">
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<p class="truncate text-sm font-bold text-text-primary">{trainingStore.byId(c.trainingId)?.title ?? 'Training'}</p>
			<p class="truncate text-[11px] tabular-nums text-text-muted">{c.number || 'No number yet'}</p>
		</div>
		<span class="shrink-0 text-xs font-bold {STATUS[c.status][1]}">{STATUS[c.status][0]}</span>
	</div>
	<p class="mt-3 text-xs text-text-secondary">
		Completed {formatDate(c.completedAt)}{#if c.issuedAt} · issued {formatDate(c.issuedAt)}{/if}
	</p>
	{#if c.reason && c.status !== 'issued'}<p class="mt-1 text-xs text-text-muted">{c.reason}</p>{/if}
	{#if c.status === 'issued'}
		<div class="mt-4 flex gap-2">
			<Button size="sm" variant="outline" onclick={onview}>
				{#snippet leadingIcon()}<Eye class="h-3.5 w-3.5" />{/snippet}
				View
			</Button>
			<Button size="sm" variant="outline" onclick={() => window.open(`/learning-development/certificates/print?id=${c.id}`, '_blank')}>
				{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
				Download
			</Button>
		</div>
	{/if}
</div>
