<script lang="ts">
	import FormField from './FormField.svelte';

	interface Option {
		value: string;
		label: string;
		description?: string;
	}

	interface Props {
		options: Option[];
		value?: string;
		label?: string;
		error?: string;
		helperText?: string;
		required?: boolean;
		disabled?: boolean;
		name?: string;
		class?: string;
	}

	let {
		options,
		value = $bindable(''),
		label,
		error,
		helperText,
		required = false,
		disabled = false,
		name,
		class: className = ''
	}: Props = $props();

	const uid = $props.id();
	const groupName = $derived(name || `radio-${uid}`);
</script>

<FormField {label} {error} {helperText} {required} class={className}>
	<div role="radiogroup" aria-label={label} class="flex flex-wrap gap-x-6 gap-y-2">
		{#each options as opt (opt.value)}
			<label class="flex items-start gap-2.5 {disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}">
				<input
					type="radio"
					name={groupName}
					value={opt.value}
					bind:group={value}
					{disabled}
					class="mt-0.5 h-[18px] w-[18px] shrink-0 appearance-none rounded-full border border-border-default bg-surface-alt outline-none transition-all duration-150
						checked:border-[5px] checked:border-primary hover:border-slate-400 focus-visible:ring-3 focus-visible:ring-primary/25"
				/>
				<span class="text-sm text-text-primary">
					{opt.label}
					{#if opt.description}<span class="block text-xs text-text-muted">{opt.description}</span>{/if}
				</span>
			</label>
		{/each}
	</div>
</FormField>
