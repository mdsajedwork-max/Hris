<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	interface Props extends HTMLTextareaAttributes {
		label?: string;
		error?: string;
		helperText?: string;
		required?: boolean;
		class?: string;
		value?: string;
	}

	let {
		label,
		error,
		helperText,
		required = false,
		class: className = '',
		value = $bindable(''),
		id,
		disabled = false,
		rows = 4,
		...restProps
	}: Props = $props();

	const uid = $props.id();
	const fieldId = $derived(id || `textarea-${uid}`);

	let focused = $state(false);
	let touched = $state(false);
	const attention = $derived(required && !touched && !disabled && (value ?? '') === '');
	const floated = $derived(!label || focused || (value ?? '') !== '');
</script>

<div class="flex w-full flex-col">
	<div class="relative w-full">
		<textarea
			id={fieldId}
			bind:value
			{disabled}
			{rows}
			aria-invalid={!!error}
			onfocus={() => ((focused = true), (touched = true))}
			onblur={() => (focused = false)}
			class="w-full resize-y rounded-xl border bg-surface-alt px-4 text-sm text-text-primary outline-none transition-all duration-150
				{label ? 'pb-3 pt-6 placeholder:text-transparent focus:placeholder:text-text-muted' : 'py-3 placeholder:text-text-muted'}
				{disabled ? 'cursor-not-allowed bg-inset text-text-muted opacity-75' : ''}
				{error
				? 'border-status-absent focus:ring-3 focus:ring-red-500/15'
				: 'border-border-default/70 hover:border-slate-300 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-primary/15 dark:hover:border-slate-600'}
				{className}"
			{...restProps}
		></textarea>

		{#if attention}
			<span class="attn-border rounded-xl" aria-hidden="true"></span>
		{/if}

		{#if label}
			<label
				for={fieldId}
				class="pointer-events-none absolute left-4 origin-left transition-all duration-150
					{floated ? 'top-2 text-[11px] font-semibold' : 'top-4 text-sm'}
					{error ? 'text-status-absent' : focused ? 'text-primary' : 'text-text-muted'}"
			>
				{label}{#if required}<span class="ml-0.5 text-status-absent">*</span>{/if}
			</label>
		{/if}
	</div>

	{#if error}
		<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{error}</p>
	{:else if helperText}
		<p class="mt-1.5 text-xs text-text-muted">{helperText}</p>
	{/if}
</div>
