<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label?: string;
		error?: string;
		helperText?: string;
		required?: boolean;
		id?: string;
		class?: string;
		children: Snippet;
	}

	let { label, error, helperText, required = false, id, class: className = '', children }: Props = $props();
</script>

<div class="flex flex-col w-full {className}">
	{#if label}
		<label for={id} class="block text-[13px] font-semibold text-text-primary mb-1.5">
			{label}
			{#if required}<span class="text-status-absent ml-0.5">*</span>{/if}
		</label>
	{/if}
	{@render children()}
	{#if error}
		<p class="mt-1 text-xs text-status-absent font-medium" role="alert">{error}</p>
	{:else if helperText}
		<p class="mt-1 text-xs text-text-muted">{helperText}</p>
	{/if}
</div>
