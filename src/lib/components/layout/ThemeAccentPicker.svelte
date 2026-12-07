<script lang="ts">
	import { ChevronDown, Check } from '@lucide/svelte';
	import { themeStore, ACCENT_PRESETS } from '$lib/stores/theme.svelte';

	let open = $state(false);

	function selectAccent(name: string) {
		themeStore.setAccent(name);
		open = false;
	}

	function handleWindowClick(event: MouseEvent) {
		const target = event.target as HTMLElement;
		if (open && !target.closest('#theme-accent-picker')) {
			open = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} />

<div class="relative select-none" id="theme-accent-picker">
	<!-- Trigger Pill Button (Matches Screenshot [● Blue ⌄]) -->
	<button
		type="button"
		onclick={() => (open = !open)}
		class="h-[36px] px-3 rounded-full border border-border-default bg-surface hover:bg-surface-alt flex items-center gap-2 text-xs font-semibold text-text-primary transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
		aria-expanded={open}
		aria-haspopup="true"
	>
		<!-- Active Color Dot -->
		<span
			class="w-2.5 h-2.5 rounded-full"
			style="background-color: {ACCENT_PRESETS[themeStore.accent]?.primary ?? '#2563EB'};"
		></span>
		<span>{themeStore.accent}</span>
		<ChevronDown
			class="w-3.5 h-3.5 text-text-muted transition-transform duration-150 {open ? 'rotate-180' : ''}"
		/>
	</button>

	<!-- Dropdown Panel -->
	{#if open}
		<div
			class="absolute right-0 mt-1.5 w-44 rounded-xl border border-border-default bg-surface shadow-[0_10px_30px_rgba(15,23,42,0.12)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
		>
			<p class="px-2.5 py-1 text-[10px] font-bold text-text-muted uppercase tracking-wider">
				Accent Color
			</p>
			{#each Object.values(ACCENT_PRESETS) as preset}
				{@const isSelected = themeStore.accent === preset.name}
				<button
					type="button"
					onclick={() => selectAccent(preset.name)}
					class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors {isSelected
						? 'bg-primary-soft text-primary font-semibold'
						: 'text-text-primary hover:bg-inset'}"
				>
					<div class="flex items-center gap-2.5">
						<span
							class="w-3 h-3 rounded-full shrink-0 shadow-xs"
							style="background-color: {preset.primary};"
						></span>
						<span>{preset.name}</span>
					</div>
					{#if isSelected}
						<Check class="w-3.5 h-3.5 text-primary" />
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>
