<!-- An audio lesson (ld-lesson-types-followups): an uploaded file or a link; an uploaded file marks itself done at 90% -->
<script lang="ts">
	import { Headphones } from '@lucide/svelte';
	import { getUrl } from '$lib/data/learning-development/media';
	import type { Video } from '$lib/data/learning-development/training/types';

	let { audio, onended }: { audio: Video | null | undefined; onended: () => void } = $props();

	let src = $state('');
	let fired = false;
	$effect(() => {
		fired = false;
		src = audio?.kind === 'link' ? audio.url : '';
		if (audio?.kind === 'file') getUrl(audio.fileId).then((u) => (src = u));
	});
	function ontimeupdate(e: Event) {
		const a = e.currentTarget as HTMLAudioElement;
		if (!fired && a.duration && a.currentTime / a.duration >= 0.9) {
			fired = true;
			onended();
		}
	}
</script>

<div class="flex flex-col items-center gap-4 bg-inset px-6 py-10">
	<span class="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary"><Headphones class="h-7 w-7" /></span>
	{#if src}
		<audio controls preload="metadata" {src} class="w-full max-w-xl" {ontimeupdate}></audio>
	{:else}
		<p class="text-xs text-text-muted">No audio</p>
	{/if}
</div>
