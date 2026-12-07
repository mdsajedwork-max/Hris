<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Check } from '@lucide/svelte';

	interface Props {
		checked?: boolean;
		label?: string;
		error?: string;
		helperText?: string;
		disabled?: boolean;
		id?: string;
		class?: string;
		children?: Snippet;
	}

	let {
		checked = $bindable(false),
		label,
		error,
		helperText,
		disabled = false,
		id,
		class: className = '',
		children
	}: Props = $props();

	const uid = $props.id();
	const boxId = $derived(id || `checkbox-${uid}`);
</script>

<div class="flex flex-col {className}">
	<label for={boxId} class="flex items-start gap-3 {disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}">
		<span class="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
			<input
				id={boxId}
				type="checkbox"
				bind:checked
				{disabled}
				aria-invalid={!!error}
				class="peer absolute inset-0 h-full w-full cursor-[inherit] appearance-none rounded-[7px] border bg-surface-alt outline-none transition-all duration-150
					checked:border-primary checked:bg-primary focus-visible:ring-3 focus-visible:ring-primary/20
					{error ? 'border-status-absent' : 'border-border-default hover:border-slate-400'}"
			/>
			<Check class="pointer-events-none relative h-3.5 w-3.5 text-white scale-50 opacity-0 transition-all duration-150 peer-checked:scale-100 peer-checked:opacity-100" strokeWidth={3} />
		</span>
		<span class="text-sm text-text-primary">
			{#if children}{@render children()}{:else}{label}{/if}
		</span>
	</label>
	{#if error}
		<p class="mt-1 ml-8 text-xs text-status-absent font-medium" role="alert">{error}</p>
	{:else if helperText}
		<p class="mt-1 ml-8 text-xs text-text-muted">{helperText}</p>
	{/if}
</div>
