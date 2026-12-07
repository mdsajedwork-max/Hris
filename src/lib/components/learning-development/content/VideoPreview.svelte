<!-- Plays a lesson video: a stored file, a YouTube link (embedded), or a direct video URL.
	 The course player passes `start` to resume and `onprogress` to track watching (native video only). -->
<script lang="ts">
	import { getUrl } from '$lib/data/learning-development/media';
	import { youtubeEmbed } from '$lib/data/learning-development/training/content';
	import type { Video } from '$lib/data/learning-development/training/types';

	interface Props {
		/** Corner rounding of the frame (the player squares the bottom) */
		class?: string;
		video?: Video | null;
		/** Plays a picked file that is not stored yet */
		src?: string;
		/** Seconds to start from */
		start?: number;
		/** Position and length while playing, and on pause (`paused` true) */
		onprogress?: (seconds: number, duration: number, paused: boolean) => void;
	}
	let { video, src, start = 0, onprogress, class: cls = 'rounded-xl' }: Props = $props();

	let fileUrl = $state('');
	let loading = $state(false);
	$effect(() => {
		fileUrl = '';
		if (video?.kind !== 'file') return;
		loading = true;
		getUrl(video.fileId).then((u) => ((fileUrl = u), (loading = false)));
	});

	const embed = $derived(video?.kind === 'link' ? youtubeEmbed(video.url) : null);
	const url = $derived(src ?? (video?.kind === 'link' ? video.url : fileUrl));

	const report = (e: Event, paused: boolean) => {
		const v = e.currentTarget as HTMLVideoElement;
		if (v.duration) onprogress?.(v.currentTime, v.duration, paused);
	};
</script>

<div class="aspect-video overflow-hidden bg-black {cls}">
	{#if embed && !src}
		<iframe src="{embed}{start ? `?start=${Math.floor(start)}` : ''}" title="Lesson video" class="h-full w-full" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>
	{:else if url}
		<!-- svelte-ignore a11y_media_has_caption -->
		<video
			src={url}
			controls
			class="h-full w-full"
			onloadedmetadata={(e) => start && (e.currentTarget.currentTime = Math.min(start, e.currentTarget.duration - 1))}
			ontimeupdate={(e) => report(e, false)}
			onpause={(e) => report(e, true)}
			onended={(e) => report(e, true)}
		></video>
	{:else if !loading}
		<p class="flex h-full items-center justify-center text-xs text-white/60">{video?.kind === 'file' ? 'Video not available' : 'No video'}</p>
	{/if}
</div>
