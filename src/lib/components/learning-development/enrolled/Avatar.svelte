<!-- Round initials stand-in for a photo (the employee master has none) -->
<script lang="ts">
	let { name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' } = $props();
	const initials = $derived(name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase());
	const SIZE = { sm: 'h-8 w-8 text-[11px]', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm' } as const;
</script>

<span class="flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary {SIZE[size]}" aria-hidden="true">{initials}</span>
