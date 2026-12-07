<script lang="ts">
	import { Menu, Star } from '@lucide/svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import ThemeAccentPicker from './ThemeAccentPicker.svelte';
	import Breadcrumb from './Breadcrumb.svelte';

	interface Props {
		pathname?: string;
		ontoggleSidebar?: () => void;
	}

	let { pathname = '/', ontoggleSidebar }: Props = $props();

	// Favorites star toggle state
	let isFavorited = $state(false);
</script>

<header
	class="h-[60px] bg-surface border-b border-border-default px-4 md:px-6 flex items-center justify-between sticky top-0 z-20 transition-colors duration-150 select-none"
>
	<!-- Left Side: Hamburger Menu + Dynamic Breadcrumbs -->
	<div class="flex items-center gap-4 min-w-0">
		<!-- Hamburger Collapse Button -->
		<button
			id="sidebar-toggle-btn"
			type="button"
			onclick={ontoggleSidebar}
			class="w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-inset active:bg-slate-200 dark:active:bg-slate-800 transition-colors shrink-0 cursor-pointer"
			aria-label="Toggle sidebar navigation"
		>
			<Menu class="w-5 h-5 text-text-primary" />
		</button>

		<!-- Dynamic Breadcrumb Trail -->
		<div class="truncate">
			<Breadcrumb {pathname} />
		</div>
	</div>

	<!-- Right Side: Sun/Moon, Favorite Star, Accent Picker -->
	<div class="flex items-center gap-2 shrink-0">
		<!-- Sun/Moon Theme Mode Switcher -->
		<ThemeToggle />

		<!-- Favorite Star Button (Matches Screenshots 1-5 ⭐) -->
		<button
			type="button"
			onclick={() => (isFavorited = !isFavorited)}
			class="w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-inset transition-colors"
			aria-label="Favorite this page"
			title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
		>
			<Star
				class="w-[18px] h-[18px] transition-colors {isFavorited
					? 'text-status-late fill-status-late'
					: 'text-text-secondary hover:text-status-late'}"
			/>
		</button>

		<!-- Theme Accent Color Picker ([● Blue ⌄]) -->
		<ThemeAccentPicker />
	</div>
</header>
