<!-- After HR closes the case: certificates to download and an experience certificate request (FR-ARC-02) -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import { Download } from '@lucide/svelte';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { DOCUMENTS, documentMeta, documentText, downloadText } from '$lib/data/self-exit/documents';
	import { formatDate } from '$lib/data/offboardingDates';
	import { EDGE_GRID } from '../shared/edge';
	import Section from '../shared/Section.svelte';

	const req = $derived(x.current!);
</script>

{#if req.closed && !req.withdrawn}
	<Section title="Your documents" sub="HR closed your case on {formatDate(req.closedAt)} and archived your file.">
		<ul class="{EDGE_GRID} sm:grid-cols-3">
			{#each DOCUMENTS as d (d.kind)}
				<li class="flex items-center justify-between gap-3 bg-surface px-6 py-4">
					<span class="text-sm font-semibold text-text-primary">{d.label}</span>
					<Button size="sm" variant="outline" onclick={() => downloadText(d.file, documentText(d.kind, req))}>
						{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
						Download
					</Button>
				</li>
			{/each}
			<li class="flex items-center justify-between gap-3 bg-surface px-6 py-4">
				<span class="text-sm font-semibold text-text-primary">Experience certificate</span>
				{#if req.certificateIssued}
					<Button size="sm" variant="outline" onclick={() => downloadText(documentMeta('experience').file, documentText('experience', req))}>
						{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
						Download
					</Button>
				{:else if req.certificateRequested}
					<span class="text-xs text-text-muted">Requested. HR will issue it.</span>
				{:else}
					<Button size="sm" onclick={() => x.requestCertificate()}>Request</Button>
				{/if}
			</li>
		</ul>
	</Section>
{/if}
