<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { Minus, Plus } from '@lucide/svelte';

	interface Props extends HTMLInputAttributes {
		label?: string;
		error?: string;
		helperText?: string;
		required?: boolean;
		fullWidth?: boolean;
		leadingIcon?: Snippet;
		trailingIcon?: Snippet;
		class?: string;
		value?: string | number;
	}

	let {
		label,
		error,
		helperText,
		required = false,
		fullWidth = true,
		leadingIcon,
		trailingIcon,
		class: className = '',
		value = $bindable(''),
		id,
		type = 'text',
		disabled = false,
		...restProps
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id || `input-${uid}`);

	let el = $state<HTMLInputElement>();
	let focused = $state(false);
	let touched = $state(false);
	// Mandatory and still empty and never focused: draw attention with a travelling border glow
	const attention = $derived(required && !touched && !disabled && (value === '' || value == null));

	// Native date-like inputs always show a mask, so their label stays floated
	const alwaysFloated = $derived(['date', 'time', 'month', 'week', 'datetime-local'].includes(type as string));
	const floated = $derived(!label || focused || alwaysFloated || (value !== '' && value != null));
	const isNumber = $derived(type === 'number');

	function step(dir: 1 | -1) {
		if (!el || disabled) return;
		dir === 1 ? el.stepUp() : el.stepDown();
		el.dispatchEvent(new Event('input', { bubbles: true }));
		el.focus();
	}
</script>

<div class="flex flex-col {fullWidth ? 'w-full' : ''}">
	<div class="group relative flex items-center w-full">
		{#if leadingIcon}
			<div class="pointer-events-none absolute left-4 z-10 flex items-center text-text-muted">
				{@render leadingIcon()}
			</div>
		{/if}

		<input
			bind:this={el}
			id={inputId}
			{type}
			bind:value
			{disabled}
			aria-invalid={!!error}
			onfocus={() => ((focused = true), (touched = true))}
			onblur={() => (focused = false)}
			class="peer w-full rounded-xl border bg-surface-alt text-sm text-text-primary outline-none transition-all duration-150 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none
				{label ? 'h-14 pb-1.5 pt-5 placeholder:text-transparent focus:placeholder:text-text-muted' : 'h-12 placeholder:text-text-muted'}
				{leadingIcon ? 'pl-11' : 'pl-4'}
				{trailingIcon || isNumber ? 'pr-12' : 'pr-4'}
				{disabled ? 'cursor-not-allowed bg-inset text-text-muted opacity-75' : ''}
				{error
				? 'border-status-absent focus:ring-3 focus:ring-red-500/15'
				: 'border-border-default/70 hover:border-slate-300 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-primary/15 dark:hover:border-slate-600'}
				{className}"
			{...restProps}
		/>

		{#if attention}
			<span class="attn-border rounded-xl" aria-hidden="true"></span>
		{/if}

		{#if label}
			<label
				for={inputId}
				class="pointer-events-none absolute origin-left transition-all duration-150
					{leadingIcon ? 'left-11' : 'left-4'}
					{floated ? 'top-2 text-[11px] font-semibold' : 'top-1/2 -translate-y-1/2 text-sm'}
					{error ? 'text-status-absent' : focused ? 'text-primary' : 'text-text-muted'}"
			>
				{label}{#if required}<span class="ml-0.5 text-status-absent">*</span>{/if}
			</label>
		{/if}

		{#if isNumber && !disabled}
			<div class="absolute right-2 flex flex-col opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
				<button type="button" tabindex="-1" aria-label="Increase" onclick={() => step(1)} class="flex h-5 w-7 items-center justify-center rounded text-text-muted hover:bg-inset hover:text-text-primary">
					<Plus class="h-3 w-3" strokeWidth={2.5} />
				</button>
				<button type="button" tabindex="-1" aria-label="Decrease" onclick={() => step(-1)} class="flex h-5 w-7 items-center justify-center rounded text-text-muted hover:bg-inset hover:text-text-primary">
					<Minus class="h-3 w-3" strokeWidth={2.5} />
				</button>
			</div>
		{:else if trailingIcon}
			<div class="absolute right-4 flex items-center text-text-muted">
				{@render trailingIcon()}
			</div>
		{/if}
	</div>

	{#if error}
		<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{error}</p>
	{:else if helperText}
		<p class="mt-1.5 text-xs text-text-muted">{helperText}</p>
	{/if}
</div>
