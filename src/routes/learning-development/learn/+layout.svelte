<!-- Learn pages: the cycle-open banner above each page (ld-tna-admin-notices) -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import TnaBanner from '$lib/components/learning-development/tna/TnaBanner.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<TnaBanner />
{@render children()}
