<!-- HR starts a case the employee does not: death, dismissal, discharge, termination, retirement (FRD 4.2) -->
<script lang="ts">
	import { Button, Input, Modal, Select } from '$lib/components/ui';
	import EmployeePicker from '$lib/components/exit-cases/EmployeePicker.svelte';
	import { start } from '$lib/data/exit-cases/hrActions';
	import { profileOf } from '$lib/data/exit-cases/roster';
	import { START_FIELDS, START_TYPES } from '$lib/data/exit-cases/variants';
	import { todayIso } from '$lib/data/offboardingDates';
	import type { ExitType } from '$lib/data/self-exit/types';

	let { open = $bindable(false), onstarted }: { open?: boolean; onstarted: (id: string) => void } = $props();

	let person = $state('');
	let type = $state<string>('Dismissal');
	let values = $state<Record<string, string>>({ date: todayIso(), nominee: '', orderRef: '' });
	let errors = $state<Record<string, string>>({});
	const fields = $derived(START_FIELDS[type] ?? []);

	function submit() {
		errors = {};
		if (!person) errors.person = 'Select the employee.';
		for (const f of fields) if (f.required && !values[f.id]?.trim()) errors[f.id] = 'This is required.';
		if (Object.keys(errors).length) return;
		const { profile, route } = profileOf(person);
		const id = start({ type: type as ExitType, profile, route, date: values.date, nominee: values.nominee?.trim(), orderRef: values.orderRef?.trim() });
		open = false;
		person = '';
		onstarted(id);
	}
</script>

<Modal bind:open title="Start a case" subtitle="For exits the employee does not start. Employee steps 1 to 3 are skipped." maxWidth="md">
	<div class="space-y-4">
		<Select label="Exit type" required options={START_TYPES} bind:value={type} />
		<EmployeePicker bind:value={person} error={errors.person} />
		{#each fields as f (f.id)}
			<Input label={f.label} type={f.type} required={f.required} bind:value={values[f.id]} error={errors[f.id]} helperText={f.help} />
		{/each}
		{#if type === 'Death'}<p class="text-xs text-text-muted">The employee's signature and exit interview are waived. HR collects the nominee's documents.</p>{/if}
	</div>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>Cancel</Button>
		<Button onclick={submit}>Start case</Button>
	{/snippet}
</Modal>
