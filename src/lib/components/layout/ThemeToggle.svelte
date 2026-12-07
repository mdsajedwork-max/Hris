<script lang="ts">
	import { Sun, Moon } from '@lucide/svelte';
	import { themeStore } from '$lib/stores/theme.svelte';

	interface Props {
		class?: string;
	}

	let { class: className = '' }: Props = $props();
</script>

<button
	type="button"
	onclick={() => themeStore.toggle()}
	class="w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-inset active:bg-slate-200 dark:active:bg-slate-800 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-primary/30 {className}"
	aria-label="Toggle theme ({themeStore.current === 'dark' ? 'Light' : 'Dark'} mode)"
	title="Toggle {themeStore.current === 'dark' ? 'Light' : 'Dark'} Mode"
>
	{#if themeStore.current === 'dark'}
		<Sun class="w-[18px] h-[18px] text-amber-400 animate-in spin-in-90 duration-200" />
	{:else}
		<Moon class="w-[18px] h-[18px] text-text-secondary animate-in spin-in-90 duration-200" />
	{/if}
</button>
