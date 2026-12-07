<script lang="ts">
	import { onMount } from 'svelte';
	import DevSimulator from '$lib/components/self-exit/DevSimulator.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { employee } from '$lib/data/self-exit/profile.svelte';
	import { exitRequest } from '$lib/data/self-exit/request.svelte';

	let { children } = $props();

	// The simulator lives here so it is available on the overview, the form and the tracker alike
	onMount(() => {
		employee.load();
		roleContext.load();
		if (!exitRequest.ready) exitRequest.load();
	});
</script>

{@render children()}

<DevSimulator />
