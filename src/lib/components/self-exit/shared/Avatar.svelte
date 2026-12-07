<!-- Profile picture: the photo when there is one, otherwise initials on a soft tile -->
<script lang="ts">
	let { name, src, size = 40 }: { name: string; src?: string; size?: number } = $props();
	const initials = $derived(name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join(''));
</script>

{#if src}
	<img {src} alt={name} class="shrink-0 rounded-full object-cover" style="width: {size}px; height: {size}px" />
{:else}
	<span class="flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary" style="width: {size}px; height: {size}px; font-size: {size * 0.38}px" aria-hidden="true">{initials}</span>
{/if}
