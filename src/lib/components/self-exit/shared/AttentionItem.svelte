<!-- One row in "Needs your attention": icon, title, detail, optional action link or button -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { HugeiconsIcon } from '@hugeicons/svelte';

	interface Props {
		icon: ComponentProps<typeof HugeiconsIcon>['icon'];
		title: string;
		text?: string;
		meta?: string;
		actionLabel?: string;
		/** Click handler; use `href` for in-page anchors instead */
		onaction?: () => void;
		href?: string;
	}
	let { icon, title, text, meta, actionLabel, onaction, href }: Props = $props();
	const linkClass = 'mt-1.5 inline-block text-xs font-semibold text-primary hover:underline';
</script>

<div class="flex gap-3">
	<HugeiconsIcon {icon} size={18} class="mt-0.5 shrink-0 text-status-late-text" />
	<div>
		<p class="text-sm font-semibold text-text-primary">{title}</p>
		{#if text}<p class="mt-0.5 text-xs text-text-secondary">{text}</p>{/if}
		{#if meta}<p class="mt-0.5 text-[11px] text-text-muted">{meta}</p>{/if}
		{#if actionLabel && href}
			<a {href} class={linkClass}>{actionLabel}</a>
		{:else if actionLabel && onaction}
			<button type="button" class={linkClass} onclick={onaction}>{actionLabel}</button>
		{/if}
	</div>
</div>
