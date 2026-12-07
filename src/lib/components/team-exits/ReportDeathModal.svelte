<!-- Supervisor reports an employee's death: opens an HR-initiated case (FRD 6.2) -->
<script lang="ts">
	import { Button, Input, Modal } from '$lib/components/ui';
	import EmployeePicker from '$lib/components/exit-cases/EmployeePicker.svelte';
	import { reportDeath } from '$lib/data/exit-cases/supervisorActions';
	import { SUPERVISOR_NAME } from '$lib/data/exit-cases/roles';
	import { profileOf } from '$lib/data/exit-cases/roster';
	import { todayIso } from '$lib/data/offboardingDates';

	let { open = $bindable(false), onreported }: { open?: boolean; onreported: (id: string) => void } = $props();

	let person = $state('');
	let date = $state(todayIso());
	let nominee = $state('');
	let errors = $state<{ person?: string; nominee?: string }>({});

	function submit() {
		errors = { person: person ? undefined : 'Select the employee.', nominee: nominee.trim() ? undefined : 'Enter the nominee or legal heir.' };
		if (errors.person || errors.nominee) return;
		const { profile, route } = profileOf(person);
		const id = reportDeath({ profile, route, date, nominee: nominee.trim() });
		open = false;
		person = '';
		nominee = '';
		onreported(id);
	}
</script>

<Modal bind:open title="Report a death" subtitle="HR opens the case at once. The employee's signature and exit interview are waived." maxWidth="md">
	<div class="space-y-4">
		<EmployeePicker bind:value={person} error={errors.person} onlyManager={SUPERVISOR_NAME} />
		<Input label="Date of death" type="date" required bind:value={date} />
		<Input label="Nominee or legal heir" required bind:value={nominee} error={errors.nominee} helperText="Payment goes to the nominee. HR collects their documents." />
	</div>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>Cancel</Button>
		<Button variant="danger" onclick={submit}>Report death</Button>
	{/snippet}
</Modal>
