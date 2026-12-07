<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { ChevronDown } from '@lucide/svelte';

	interface OptionItem {
		value: string | number;
		label: string;
		disabled?: boolean;
	}

	interface Props extends HTMLSelectAttributes {
		label?: string;
		error?: string;
		helperText?: string;
		required?: boolean;
		fullWidth?: boolean;
		options?: OptionItem[];
		placeholder?: string;
		leadingIcon?: Snippet;
		class?: string;
		value?: string | number;
		children?: Snippet;
	}

	let {
		label,
		error,
		helperText,
		required = false,
		fullWidth = true,
		options = [],
		placeholder,
		leadingIcon,
		class: className = '',
		value = $bindable(''),
		id,
		disabled = false,
		children,
		...restProps
	}: Props = $props();

	const uid = $props.id();
	const selectId = $derived(id || `select-${uid}`);

	let focused = $state(false);
	let touched = $state(false);
	const attention = $derived(required && !touched && !disabled && (value === '' || value == null));
	const hasValue = $derived(value !== '' && value != null);
	// With a label, the label doubles as the placeholder and floats once there is a value or focus
	const floated = $derived(!label || focused || hasValue);
</script>

<div class="flex flex-col {fullWidth ? 'w-full' : ''}">
	<div class="relative flex items-center w-full">
		{#if leadingIcon}
			<div class="pointer-events-none absolute left-4 z-10 flex items-center text-text-muted">
				{@render leadingIcon()}
			</div>
		{/if}

		<select
			id={selectId}
			bind:value
			{disabled}
			aria-invalid={!!error}
			onfocus={() => ((focused = true), (touched = true))}
			onblur={() => (focused = false)}
			class="w-full cursor-pointer appearance-none rounded-xl border bg-surface-alt pr-11 text-sm text-text-primary outline-none transition-all duration-150
				{label ? 'h-14 pb-1.5 pt-5' : 'h-12'}
				{leadingIcon ? 'pl-11' : 'pl-4'}
				{label && !floated ? 'text-transparent' : ''}
				{disabled ? 'cursor-not-allowed bg-inset text-text-muted opacity-75' : ''}
				{error
				? 'border-status-absent focus:ring-3 focus:ring-red-500/15'
				: 'border-border-default/70 hover:border-slate-300 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-primary/15 dark:hover:border-slate-600'}
				{className}"
			{...restProps}
		>
			{#if placeholder || label}
				<option value="" disabled selected={!hasValue}>{label ? '' : placeholder}</option>
			{/if}

			{#if children}
				{@render children()}
			{:else}
				{#each options as opt}
					<option class="text-text-primary" value={opt.value} disabled={opt.disabled}>{opt.label}</option>
				{/each}
			{/if}
		</select>

		{#if attention}
			<span class="attn-border rounded-xl" aria-hidden="true"></span>
		{/if}

		{#if label}
			<label
				for={selectId}
				class="pointer-events-none absolute origin-left transition-all duration-150
					{leadingIcon ? 'left-11' : 'left-4'}
					{floated ? 'top-2 text-[11px] font-semibold' : 'top-1/2 -translate-y-1/2 text-sm'}
					{error ? 'text-status-absent' : focused ? 'text-primary' : 'text-text-muted'}"
			>
				{label}{#if required}<span class="ml-0.5 text-status-absent">*</span>{/if}
			</label>
		{/if}

		<div class="pointer-events-none absolute right-4 flex items-center text-text-muted">
			<ChevronDown class="h-4 w-4 transition-transform duration-150 {focused ? 'rotate-180' : ''}" />
		</div>
	</div>

	{#if error}
		<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{error}</p>
	{:else if helperText}
		<p class="mt-1.5 text-xs text-text-muted">{helperText}</p>
	{/if}
</div>
