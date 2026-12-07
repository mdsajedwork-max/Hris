<script lang="ts" module>
	/** Only metadata is kept: the file itself is not uploaded anywhere (no backend yet) */
	export interface FileMeta {
		name: string;
		size: number;
		type: string;
	}

	export function formatBytes(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	}
</script>

<script lang="ts">
	import { FileText, Paperclip, X } from '@lucide/svelte';
	import FormField from './FormField.svelte';

	interface Props {
		value?: FileMeta | null;
		label?: string;
		error?: string;
		helperText?: string;
		required?: boolean;
		disabled?: boolean;
		/** Value for the native accept attribute, e.g. '.pdf,.png' */
		accept?: string;
		/** Return an error message to reject the file, or null to accept it */
		validate?: (file: FileMeta) => string | null;
		buttonLabel?: string;
		/** Label inside the box, like Input and Select, so it lines up with them in a row */
		floating?: boolean;
		class?: string;
	}

	let {
		value = $bindable(null),
		label,
		error,
		helperText,
		required = false,
		disabled = false,
		accept,
		validate,
		buttonLabel = 'Attach file',
		floating = false,
		class: className = ''
	}: Props = $props();

	const uid = $props.id();
	let input = $state<HTMLInputElement>();
	let localError = $state('');
	const shown = $derived(localError || error);

	function pick(e: Event) {
		const f = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!f) return;
		const meta: FileMeta = { name: f.name, size: f.size, type: f.type };
		const problem = validate?.(meta) ?? null;
		localError = problem ?? '';
		if (!problem) value = meta;
		if (input) input.value = '';
	}

	function clear() {
		value = null;
		localError = '';
	}
</script>

<FormField label={floating ? undefined : label} error={shown} {helperText} {required} id="file-{uid}" class={className}>
	<input bind:this={input} id="file-{uid}" type="file" class="sr-only" {accept} {disabled} onchange={pick} aria-invalid={!!shown} />
	{#if value}
		<div class="flex items-center gap-3 rounded-xl border border-border-default/70 bg-surface-alt px-4 {floating ? 'h-14' : 'py-3'}">
			<FileText class="h-4 w-4 shrink-0 text-primary" />
			<div class="min-w-0 flex-1">
				{#if floating}<p class="text-[11px] font-semibold text-text-muted">{label}</p>{/if}
				<p class="truncate text-sm font-semibold text-text-primary">{value.name}{#if floating}<span class="ml-1.5 text-xs font-normal text-text-muted">{formatBytes(value.size)}</span>{/if}</p>
				{#if !floating}<p class="text-xs text-text-muted">{formatBytes(value.size)}</p>{/if}
			</div>
			{#if !disabled}
				<button
					type="button"
					onclick={clear}
					aria-label="Remove {value.name}"
					class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted outline-none transition-colors hover:bg-inset hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/25"
				>
					<X class="h-4 w-4" />
				</button>
			{/if}
		</div>
	{:else if floating}
		<label
			for="file-{uid}"
			class="flex h-14 flex-col justify-center rounded-xl border bg-surface-alt px-4 transition-colors
				{shown ? 'border-status-absent' : 'border-border-default/70 hover:border-primary'}
				{disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}"
		>
			<span class="text-[11px] font-semibold {shown ? 'text-status-absent' : 'text-text-muted'}">{label}{#if required}<span class="ml-0.5 text-status-absent">*</span>{/if}</span>
			<span class="flex items-center gap-1.5 text-sm text-text-secondary"><Paperclip class="h-3.5 w-3.5" />{buttonLabel}</span>
		</label>
	{:else}
		<label
			for="file-{uid}"
			class="flex h-14 items-center gap-2.5 rounded-xl border border-dashed px-4 text-sm font-semibold transition-colors
				{shown ? 'border-status-absent text-status-absent' : 'border-border-default text-text-secondary hover:border-primary hover:text-primary'}
				{disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}"
		>
			<Paperclip class="h-4 w-4" />{buttonLabel}
		</label>
	{/if}
</FormField>
