<script lang="ts">
	import type { Snippet } from 'svelte';

	export type BadgeStatus =
		| 'Present'
		| 'Late'
		| 'Absent'
		| 'Leave'
		| 'Holiday'
		| 'Movement'
		| 'Weekend'
		| 'neutral';

	interface Props {
		status?: BadgeStatus;
		label?: string;
		dot?: boolean;
		class?: string;
		children?: Snippet;
	}

	let {
		status = 'neutral',
		label,
		dot = false,
		class: className = '',
		children
	}: Props = $props();

	const statusStyles: Record<BadgeStatus, { bg: string; text: string; dotColor: string }> = {
		Present: {
			bg: 'bg-status-present-bg',
			text: 'text-status-present-text',
			dotColor: 'bg-status-present'
		},
		Late: {
			bg: 'bg-status-late-bg',
			text: 'text-status-late-text',
			dotColor: 'bg-status-late'
		},
		Absent: {
			bg: 'bg-status-absent-bg',
			text: 'text-status-absent-text',
			dotColor: 'bg-status-absent'
		},
		Leave: {
			bg: 'bg-status-leave-bg',
			text: 'text-status-leave-text',
			dotColor: 'bg-status-leave'
		},
		Holiday: {
			bg: 'bg-status-holiday-bg',
			text: 'text-status-holiday-text',
			dotColor: 'bg-status-holiday'
		},
		Movement: {
			bg: 'bg-status-movement-bg',
			text: 'text-status-movement-text',
			dotColor: 'bg-status-movement'
		},
		Weekend: {
			bg: 'bg-status-weekend-bg',
			text: 'text-status-weekend-text',
			dotColor: 'bg-status-weekend'
		},
		neutral: {
			bg: 'bg-inset',
			text: 'text-text-secondary',
			dotColor: 'bg-text-muted'
		}
	};

	const currentStyle = $derived(statusStyles[status] || statusStyles.neutral);
</script>

<span
	class="inline-flex items-center justify-center h-6 px-3 rounded-full text-xs font-semibold tracking-normal whitespace-nowrap transition-colors select-none {currentStyle.bg} {currentStyle.text} {className}"
>
	{#if dot}
		<span class="w-1.5 h-1.5 rounded-full mr-1.5 {currentStyle.dotColor}"></span>
	{/if}

	{#if children}
		{@render children()}
	{:else}
		{label || status}
	{/if}
</span>
