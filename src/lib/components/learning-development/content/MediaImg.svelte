<!-- An image from the media store (module thumbnails) -->
<script lang="ts">
	import { getUrl } from '$lib/data/learning-development/media';

	let { id, class: className = '' }: { id: string; class?: string } = $props();

	let url = $state('');
	$effect(() => {
		url = '';
		getUrl(id).then((u) => (url = u));
	});
</script>

{#if url}<img src={url} alt="" class={className} />{:else}<div class="{className} bg-inset"></div>{/if}
