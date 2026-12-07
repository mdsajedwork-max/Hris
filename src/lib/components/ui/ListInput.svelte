<script lang="ts" module>
	export interface ListRow {
		text: string;
		extra?: string;
	}
</script>

<script lang="ts">
	import { Plus, X } from '@lucide/svelte';
	import FormField from './FormField.svelte';

	interface Props {
		value?: ListRow[];
		label?: string;
		error?: string;
		helperText?: string;
		required?: boolean;
		disabled?: boolean;
		placeholder?: string;
		/** Placeholder for an optional second column (e.g. an amount); the column is hidden when omitted */
		extraPlaceholder?: string;
		extraType?: 'text' | 'number';
		addLabel?: string;
		class?: string;
	}

	let {
		value = $bindable([]),
		label,
		error,
		helperText,
		required = false,
		disabled = false,
		placeholder = '',
		extraPlaceholder,
		extraType = 'text',
		addLabel = 'Add row',
		class: className = ''
	}: Props = $props();

	const inputClass =
		'h-12 w-full rounded-xl border border-border-default/70 bg-surface-alt px-4 text-sm text-text-primary outline-none transition-all placeholder:text-text-muted hover:border-slate-300 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-primary/15 disabled:opacity-60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';

	function add() {
		value = [...value, { text: '', extra: extraPlaceholder !== undefined ? '' : undefined }];
	}
	function remove(i: number) {
		value = value.filter((_, idx) => idx !== i);
	}
</script>

<FormField {label} {error} {helperText} {required} class={className}>
	<div class="space-y-2">
		{#each value as row, i (i)}
			<div class="flex items-center gap-2">
				<input class={inputClass} {placeholder} {disabled} aria-label="{label ?? 'Item'} {i + 1}" bind:value={row.text} />
				{#if extraPlaceholder !== undefined}
					<input class="{inputClass} max-w-[150px]" type={extraType} placeholder={extraPlaceholder} {disabled} aria-label="{extraPlaceholder} {i + 1}" bind:value={row.extra} />
				{/if}
				<button
					type="button"
					{disabled}
					onclick={() => remove(i)}
					aria-label="Remove row {i + 1}"
					class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-text-muted outline-none transition-colors hover:bg-inset hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/25"
				>
					<X class="h-4 w-4" />
				</button>
			</div>
		{/each}
		<button
			type="button"
			{disabled}
			onclick={add}
			class="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-primary outline-none transition-colors hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-primary/25"
		>
			<Plus class="h-4 w-4" />
			{addLabel}
		</button>
	</div>
</FormField>
