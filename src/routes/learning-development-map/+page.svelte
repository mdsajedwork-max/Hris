<!-- L&D mind map: the shared canvas (see $lib/mindmap/MindMap.svelte; no app frame, see the root layout) with the L&D tree
	 from $lib/data/learning-development/mindmap.ts. -->
<script lang="ts">
	import MindMap from '$lib/mindmap/MindMap.svelte';
	import type { MapNode } from '$lib/mindmap/build';
	import { LD } from '$lib/data/learning-development/mindmap';
	import { demoHref } from '$lib/data/learning-development/demo.svelte';
	import { LD_ROLE_LABEL, ldRole, type LdRole } from '$lib/data/learning-development/role.svelte';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { Compass } from '@lucide/svelte';
	import GuideOverlay from '$lib/components/learning-development/guide/GuideOverlay.svelte';
	import { guide } from '$lib/data/learning-development/guide/guide.svelte';

	// The map tour (ld-full-journey-guide): from its button, or ?tour=1 (the dev simulator's Map tour)
	onMount(() => {
		guide.load();
		if (page.url.searchParams.has('tour')) setTimeout(() => guide.start('map'), 300);
	});

	/** The Super Admin opens every screen, so a shape opens without switching role */
	const actAs = (_: MapNode) => ldRole.load();
</script>

<MindMap map={LD} title="Learning &amp; Development" tabTitle="L&amp;D mind map" back={{ href: '/learning-development/learn', label: 'Back to L&D' }} {actAs} {demoHref} roleLabel={(r) => LD_ROLE_LABEL[r as LdRole]}>
	{#snippet actions()}
		<button type="button" class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90" onclick={() => guide.start('map')}><Compass class="h-4 w-4" />Take the map tour</button>
	{/snippet}
</MindMap>

<GuideOverlay />
