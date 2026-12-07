<script lang="ts">
	import Input from './Input.svelte';
	import Checkbox from './Checkbox.svelte';

	interface Props {
		/** Name the typed signature must match (case-insensitive) */
		expectedName: string;
		typedName?: string;
		consent?: boolean;
		statement: string;
		nameError?: string;
		consentError?: string;
		class?: string;
	}

	let {
		expectedName,
		typedName = $bindable(''),
		consent = $bindable(false),
		statement,
		nameError,
		consentError,
		class: className = ''
	}: Props = $props();

	const matches = $derived(typedName.trim() !== '' && typedName.trim().toLowerCase() === expectedName.trim().toLowerCase());
</script>

<div class="space-y-4 {className}">
	<Checkbox bind:checked={consent} label={statement} error={consentError} />
	<Input
		label="Type your full name to sign"
		required
		placeholder={expectedName}
		bind:value={typedName}
		error={nameError}
		helperText={matches ? 'Signature matches your profile name.' : `Must match "${expectedName}".`}
	/>
</div>
