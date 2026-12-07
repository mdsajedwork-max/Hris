<script lang="ts">
	interface Props {
		checked?: boolean;
		label?: string;
		helperText?: string;
		disabled?: boolean;
		class?: string;
	}

	let { checked = $bindable(false), label, helperText, disabled = false, class: className = '' }: Props = $props();
</script>

<div class="flex items-start justify-between gap-4 {className}">
	<div>
		{#if label}<p class="text-sm font-semibold text-text-primary">{label}</p>{/if}
		{#if helperText}<p class="text-xs text-text-muted mt-0.5">{helperText}</p>{/if}
	</div>
	<button
		type="button"
		role="switch"
		aria-checked={checked}
		aria-label={label}
		{disabled}
		onclick={() => (checked = !checked)}
		class="relative h-6 w-11 shrink-0 rounded-full outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50
			{checked ? 'bg-primary' : 'bg-border-default'}"
	>
		<span class="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 {checked ? 'translate-x-5' : ''}"></span>
	</button>
</div>
