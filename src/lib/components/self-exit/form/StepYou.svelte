<script lang="ts">
	import { Checkbox, Textarea } from '$lib/components/ui';
	import { useResignation } from '$lib/data/self-exit/formContext';
	import { profileFields, ROUTE_LABEL } from '$lib/data/self-exit/profile';
	import { formatDate } from '$lib/data/offboardingDates';
	import EmployeePicker from '$lib/components/exit-cases/EmployeePicker.svelte';
	import { EDGE_GRID } from '../shared/edge';

	const r = useResignation();

	const fields = $derived([
		...profileFields(r.profile).map(([k, v]): [string, string] => [k, k === 'Joining date' ? formatDate(v) : v]),
		['Date of submission', formatDate(r.submissionDate)] as [string, string]
	]);
	let reporting = $state(!!r.correctionNote);
</script>

<div class="space-y-4">
	{#if r.onBehalf}
		<EmployeePicker label="Employee" bind:value={r.employeeName} error={r.errors.employee} />
	{/if}
	{#if !r.onBehalf || r.employeeName}
	<dl class="{EDGE_GRID} sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
		{#each fields as [label, value] (label)}
			<div class="bg-surface px-6 py-3">
				<dt class="text-xs text-text-muted">{label}</dt>
				<dd class="mt-0.5 text-sm font-semibold text-text-primary">{value}</dd>
			</div>
		{/each}
	</dl>

	<p class="text-xs text-text-secondary">
		Your clearance form: <span class="font-semibold text-text-primary">{ROUTE_LABEL[r.route]}</span>{r.profile.managementGrade ? ', with a handover-takeover form (management grade)' : ''}. This follows your job station.
	</p>

	{#if !r.onBehalf}
	<Checkbox bind:checked={r.detailsConfirmed} label="These details are correct" error={r.errors.detailsConfirmed} />
	{/if}

	{#if r.onBehalf}
		<!-- HR corrects the master directly, so there is nothing to report -->
	{:else if reporting}
		<Textarea label="What should HR correct?" rows={3} placeholder="e.g. my joining date is wrong" bind:value={r.correctionNote} />
		<p class="text-xs text-text-muted">HR corrects your profile. You can keep going: nothing here is edited by this note.</p>
	{:else}
		<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => (reporting = true)}>Something not right? Report a correction</button>
	{/if}
	{/if}
</div>
