<script lang="ts">
	import DeskLayout from '$lib/components/exit-cases/DeskLayout.svelte';

	let { children } = $props();
</script>

<DeskLayout>{@render children()}</DeskLayout>
