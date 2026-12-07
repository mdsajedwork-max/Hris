<!-- Join an online session (ld-training-delivery): opens the meeting link from 15 minutes before the start until the session ends -->
<script lang="ts">
	import { Video } from '@lucide/svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { JOIN_EARLY_MIN, joinState } from '$lib/data/learning-development/progress/learner';
	import type { Session } from '$lib/data/learning-development/training/types';

	let { session, hours }: { session: Session; hours: number } = $props();

	let now = $state(new Date());
	$effect(() => {
		const tick = setInterval(() => (now = new Date()), 30_000);
		return () => clearInterval(tick);
	});
	const phase = $derived(joinState(session, hours, now));
	// Only an online session has a link to join
	const link = $derived(session.delivery.mode === 'online' ? session.delivery.link : '');
</script>

{#if phase === 'open' && link}
	<GlowCta size="sm" onclick={() => window.open(link, '_blank', 'noopener')}>
		{#snippet leading()}<Video class="h-3.5 w-3.5" />{/snippet}
		Join
	</GlowCta>
{:else if phase === 'early'}
	<span class="inline-flex items-center gap-1.5 rounded-lg bg-inset px-3 py-1.5 text-xs font-semibold text-text-muted" title="The link opens {JOIN_EARLY_MIN} minutes before the start">
		<Video class="h-3.5 w-3.5" /> Opens {JOIN_EARLY_MIN} min before
	</span>
{/if}
