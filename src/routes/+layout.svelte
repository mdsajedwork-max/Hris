<script lang="ts">
	import './layout.css';
	import '$lib/data/exit-settings/boot';
	import { page } from '$app/state';
	import { AppShell } from '$lib/components/layout';

	let { children } = $props();
</script>

<svelte:head>
	<title>HRIS Design System — Akij Venture Group</title>
</svelte:head>

<!-- The mind maps are full-screen canvases of their own, without the app frame -->
{#if page.url.pathname.startsWith('/learning-development-map') || page.url.pathname.startsWith('/offboarding-map')}
	{@render children()}
{:else}
	<AppShell currentPath={page.url.pathname}>
		{@render children()}
	</AppShell>
{/if}
