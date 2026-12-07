<script lang="ts">
	import { goto } from '$app/navigation';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { Card } from '$lib/components/ui';
	import DotRipple from '$lib/components/offboarding/DotRipple.svelte';
	import TrackerHeroContent from './TrackerHeroContent.svelte';
	import TrackerBody from './TrackerBody.svelte';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { resignation } from '$lib/data/self-exit/form.svelte';

	// When the request reaches the Accounts stage the hero floods green with the same sweep as the submit
	let animating = $state(false);
	const flood = new Tween(0, { duration: 1200, easing: cubicInOut });
	const settled = $derived(x.success && !animating);
	const covered = $derived(animating && flood.current > 0.9);
	const inverted = $derived(settled || (animating && flood.current > 0.55));
	let wasSuccess = x.success;

	$effect(() => {
		const now = x.success;
		if (now && !wasSuccess) celebrate();
		wasSuccess = now;
	});

	async function celebrate() {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		animating = true;
		await flood.set(1);
		await new Promise((resolve) => setTimeout(resolve, 500));
		animating = false;
		await flood.set(0, { duration: 0 });
	}

	function update() {
		const fix = x.openFixes[0];
		if (!fix) return;
		resignation.startEdit(fix);
		goto('/offboarding-management/self-exit-process/apply');
	}
</script>

<div class="space-y-6">
	<Card
		variant="elevated"
		padding="none"
		class="relative z-10 overflow-hidden !rounded-b-none px-12 py-10 !shadow-[0_3px_12px_rgba(15,23,42,0.05)] transition-colors duration-500
			{settled || covered ? '!bg-[#059669]' : ''}"
	>
		<DotRipple cover={settled} flood={animating ? flood.current : undefined} tint="5, 150, 105" />
		<div class="relative z-10 max-w-4xl transition-colors duration-[400ms] {inverted ? 'text-white' : 'text-text-primary'}">
			<TrackerHeroContent {inverted} />
		</div>
	</Card>

	<div class="-mt-12">
		<TrackerBody onupdate={update} />
	</div>
</div>
