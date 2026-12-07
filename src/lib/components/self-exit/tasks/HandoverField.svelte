<!-- Renders one declarative handover field (text, textarea, list or file) as a controlled input -->
<script lang="ts">
	import { FileInput, Input, ListInput, Textarea } from '$lib/components/ui';
	import type { FileMeta, ListRow } from '$lib/components/ui';
	import type { HandoverField } from '$lib/data/self-exit/handover';
	import type { HandoverValue } from '$lib/data/self-exit/types';

	interface Props {
		field: HandoverField;
		value: HandoverValue | undefined;
		onchange: (value: HandoverValue) => void;
		error?: string;
		disabled?: boolean;
	}
	let { field: f, value, onchange, error, disabled = false }: Props = $props();

	const text = $derived(typeof value === 'string' ? value : '');
	const rows = $derived(Array.isArray(value) ? value : ([] as ListRow[]));
	const file = $derived(value && !Array.isArray(value) && typeof value === 'object' ? (value as FileMeta) : null);
</script>

{#if f.kind === 'text'}
	<Input label={f.label} required={f.required} {disabled} placeholder={f.placeholder} value={text} oninput={(e) => onchange(e.currentTarget.value)} {error} helperText={f.helper} />
{:else if f.kind === 'textarea'}
	<Textarea label={f.label} required={f.required} {disabled} rows={3} placeholder={f.placeholder} value={text} oninput={(e) => onchange(e.currentTarget.value)} {error} />
{:else if f.kind === 'list'}
	<ListInput
		label={f.label}
		required={f.required}
		{disabled}
		placeholder={f.placeholder}
		extraPlaceholder={f.extraPlaceholder}
		addLabel={f.addLabel}
		helperText={f.helper}
		{error}
		bind:value={() => rows, (v) => onchange(v)}
	/>
{:else}
	<FileInput label={f.label} required={f.required} {disabled} {error} bind:value={() => file, (v) => onchange(v)} />
{/if}
