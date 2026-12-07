<script lang="ts">
	import type { Snippet } from 'svelte';

	export type StatGradient = 'green' | 'blue' | 'purple' | 'orange' | 'none';

	interface Props {
		title: string;
		value: string | number;
		subtext?: string;
		gradient?: StatGradient;
		trend?: {
			value: string;
			positive?: boolean;
		};
		icon?: Snippet;
		class?: string;
	}

	let {
		title,
		value,
		subtext,
		gradient = 'blue',
		trend,
		icon,
		class: className = ''
	}: Props = $props();

	const gradientClasses: Record<StatGradient, string> = {
		green: 'grad-green text-white',
		blue: 'grad-blue text-white',
		purple: 'grad-purple text-white',
		orange: 'grad-orange text-white',
		none: 'bg-primary-soft text-primary'
	};
</script>

<div
	class="bg-surface border border-border-default rounded-xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-none transition-colors duration-150 flex items-center justify-between {className}"
>
	<div>
		<p class="text-xs font-semibold uppercase tracking-wider text-text-muted mb-1">{title}</p>
		<h2 class="text-2xl font-extrabold text-text-primary tracking-tight">{value}</h2>
		{#if subtext || trend}
			<div class="flex items-center gap-2 mt-1">
				{#if trend}
					<span
						class="text-xs font-semibold px-1.5 py-0.5 rounded {trend.positive
							? 'bg-status-present-bg text-status-present-text'
							: 'bg-status-absent-bg text-status-absent-text'}"
					>
						{trend.value}
					</span>
				{/if}
				{#if subtext}
					<span class="text-xs text-text-muted">{subtext}</span>
				{/if}
			</div>
		{/if}
	</div>

	{#if icon}
		<div
			class="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm shrink-0 {gradientClasses[
				gradient
			]}"
		>
			{@render icon()}
		</div>
	{/if}
</div>
