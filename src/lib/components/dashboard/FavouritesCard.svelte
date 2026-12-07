<script lang="ts">
	import { Star } from '@lucide/svelte';
</script>

<div
	class="bg-surface border border-border-default/80 dark:border-slate-800 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col items-center justify-center text-center min-h-[140px]"
>
	<div
		class="w-10 h-10 rounded-lg bg-[#2563eb] flex items-center justify-center text-white shrink-0 shadow-xs"
	>
		<Star class="w-5 h-5 stroke-[2.2]" />
	</div>

	<h3 class="text-sm font-bold text-text-primary mt-3">Favourites</h3>
	<p class="text-xs text-text-muted mt-1 max-w-[220px] leading-relaxed">
		Add pages to your favourites for quick access.
	</p>
</div>
