<!-- Shared layout for every role desk route: loads the case list and role, shows the page, adds the dev simulator -->
<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import DevSimulator from '$lib/components/self-exit/DevSimulator.svelte';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { employee } from '$lib/data/self-exit/profile.svelte';

	let { children }: { children: Snippet } = $props();

	onMount(() => {
		employee.load();
		roleContext.load();
		registry.load();
	});
</script>

{#if registry.ready}{@render children()}{/if}

<DevSimulator />
