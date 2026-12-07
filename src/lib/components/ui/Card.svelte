<script lang="ts">
	import type { Snippet } from 'svelte';

	export type CardVariant = 'standard' | 'elevated' | 'inset';

	interface Props {
		variant?: CardVariant;
		padding?: 'none' | 'sm' | 'md' | 'lg';
		title?: string;
		subtitle?: string;
		headerRight?: Snippet;
		headerIcon?: Snippet;
		children?: Snippet;
		footer?: Snippet;
		class?: string;
	}

	let {
		variant = 'standard',
		padding = 'md',
		title,
		subtitle,
		headerRight,
		headerIcon,
		children,
		footer,
		class: className = ''
	}: Props = $props();

	const paddingClasses = {
		none: 'p-0',
		sm: 'p-3.5',
		md: 'p-5',
		lg: 'p-6'
	};

	const variantClasses: Record<CardVariant, string> = {
		standard:
			'bg-surface border border-border-default shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none',
		elevated:
			'bg-surface border border-border-default shadow-[0_10px_30px_rgba(15,23,42,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)]',
		inset: 'bg-inset border border-border-subtle'
	};
</script>

<div class="rounded-xl transition-colors duration-150 {variantClasses[variant]} {className}">
	{#if title || headerRight || headerIcon}
		<div class="flex items-center justify-between px-5 pt-5 pb-3 border-b border-border-subtle">
			<div class="flex items-center gap-3">
				{#if headerIcon}
					<div class="w-10 h-10 rounded-lg flex items-center justify-center bg-primary-soft text-primary">
						{@render headerIcon()}
					</div>
				{/if}
				<div>
					{#if title}
						<h3 class="text-base font-bold text-text-primary leading-snug">{title}</h3>
					{/if}
					{#if subtitle}
						<p class="text-xs text-text-muted mt-0.5">{subtitle}</p>
					{/if}
				</div>
			</div>

			{#if headerRight}
				<div class="flex items-center gap-2">
					{@render headerRight()}
				</div>
			{/if}
		</div>
	{/if}

	<div class="{paddingClasses[padding]}">
		{#if children}
			{@render children()}
		{/if}
	</div>

	{#if footer}
		<div class="px-5 py-3 border-t border-border-subtle bg-surface-alt/50 rounded-b-xl">
			{@render footer()}
		</div>
	{/if}
</div>
