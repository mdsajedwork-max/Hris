<!-- Mind-map demo states (offboarding-mind-map): `?demo=<id>` switches role and restores the sample cases once the registry
	 has loaded. The desk and self-exit layouts below load it, and their onMount runs before this one's effect. -->
<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { applyDemo } from '$lib/data/offboarding-map/demo';

	let { children }: { children: Snippet } = $props();

	let lastDemo = '';
	$effect(() => {
		const id = page.url.searchParams.get('demo') ?? '';
		if (!registry.ready || !id || id === lastDemo) return;
		lastDemo = id;
		untrack(() => applyDemo(id));
	});
</script>

{@render children()}
