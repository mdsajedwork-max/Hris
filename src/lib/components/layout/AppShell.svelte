<script lang="ts">
	import type { Snippet } from 'svelte';
	import Sidebar from './Sidebar.svelte';
	import Header from './Header.svelte';

	interface Props {
		children?: Snippet;
		currentPath?: string;
	}

	let { children, currentPath = '/' }: Props = $props();
	let sidebarCollapsed = $state(false);

	function toggleSidebar() {
		sidebarCollapsed = !sidebarCollapsed;
	}
</script>

<div class="min-h-screen flex bg-app text-text-primary transition-colors duration-200">
	<!-- 1:1 Left Sidebar Navigation -->
	<Sidebar bind:collapsed={sidebarCollapsed} {currentPath} ontoggle={toggleSidebar} />

	<!-- Main Canvas -->
	<div class="flex-1 flex flex-col min-w-0">
		<!-- 1:1 Top Bar Header -->
		<Header pathname={currentPath} ontoggleSidebar={toggleSidebar} />

		<!-- Main Viewport (Clean page canvas with 18px max padding) -->
		<main class="flex-1 p-[18px] w-full">
			{#if children}
				{@render children()}
			{/if}
		</main>
	</div>
</div>
