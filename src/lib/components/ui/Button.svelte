<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'soft';
	export type ButtonSize = 'sm' | 'md' | 'lg';

	interface Props extends HTMLButtonAttributes {
		variant?: ButtonVariant;
		size?: ButtonSize;
		loading?: boolean;
		disabled?: boolean;
		fullWidth?: boolean;
		children?: Snippet;
		leadingIcon?: Snippet;
		trailingIcon?: Snippet;
		class?: string;
	}

	let {
		variant = 'primary',
		size = 'md',
		loading = false,
		disabled = false,
		fullWidth = false,
		class: className = '',
		children,
		leadingIcon,
		trailingIcon,
		type = 'button',
		...restProps
	}: Props = $props();

	const variantClasses: Record<ButtonVariant, string> = {
		primary:
			'bg-primary text-white hover:bg-primary-strong active:bg-primary-pressed active:translate-y-[1px] disabled:bg-primary-disabled disabled:cursor-not-allowed shadow-sm',
		secondary:
			'bg-surface text-text-secondary border border-border-default hover:bg-surface-alt hover:border-slate-300 dark:hover:border-slate-600 active:bg-inset disabled:opacity-50 disabled:cursor-not-allowed',
		outline:
			'bg-transparent text-text-secondary border border-border-default hover:bg-surface-alt hover:text-text-primary active:bg-inset disabled:opacity-50 disabled:cursor-not-allowed',
		ghost:
			'bg-transparent text-text-secondary hover:bg-inset hover:text-text-primary active:bg-surface-alt disabled:opacity-40 disabled:cursor-not-allowed',
		danger:
			'bg-status-absent text-white hover:bg-red-600 active:bg-red-700 active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm',
		soft:
			'bg-primary-soft text-primary hover:bg-primary-soft-border/30 active:bg-primary-soft-border/50 disabled:opacity-50 disabled:cursor-not-allowed'
	};

	const sizeClasses: Record<ButtonSize, string> = {
		sm: 'h-9 px-3 text-xs rounded-lg gap-1.5',
		md: 'h-[42px] px-4 text-sm rounded-[10px] gap-2',
		lg: 'h-[46px] px-6 text-base rounded-[10px] gap-2.5'
	};
</script>

<button
	{type}
	disabled={disabled || loading}
	class="inline-flex items-center justify-center font-semibold transition-all duration-150 select-none outline-none focus-visible:ring-3 focus-visible:ring-primary/25 {sizeClasses[size]} {variantClasses[variant]} {fullWidth ? 'w-full' : ''} {className}"
	{...restProps}
>
	{#if loading}
		<svg
			class="animate-spin h-4 w-4 text-current"
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
		>
			<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
			<path
				class="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
			></path>
		</svg>
	{:else if leadingIcon}
		{@render leadingIcon()}
	{/if}

	{#if children}
		{@render children()}
	{/if}

	{#if !loading && trailingIcon}
		{@render trailingIcon()}
	{/if}
</button>
