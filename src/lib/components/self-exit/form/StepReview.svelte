<script lang="ts">
	import { ConsentField } from '$lib/components/ui';
	import { useResignation } from '$lib/data/self-exit/formContext';
	import { formatDate } from '$lib/data/offboardingDates';
	import { plural } from '$lib/data/self-exit/format';
	import { Checkbox } from '$lib/components/ui';
	import { EDGE_GRID } from '../shared/edge';

	const r = useResignation();

	const sections = $derived([
		{ step: 0, title: 'You', lines: [`${r.profile.fullName} · ${r.profile.employeeCode}`, `${r.profile.designation}, ${r.profile.department}`] },
		{
			step: 1,
			title: 'Exit',
			lines: [
				`Last working day ${formatDate(r.lastDay)} (${plural(r.notice.served, 'day')} notice${r.notice.shortfall ? `, ${plural(r.notice.shortfall, 'day')} short` : ''})`,
				`Reason: ${r.reason || 'Not set'}`,
				`Letter: ${r.letter?.name ?? (r.onBehalf && r.paperLetter ? 'Paper letter on file' : 'Not attached')}`
			]
		}
	]);
</script>

<div class="space-y-6">
	<div class="{EDGE_GRID} sm:grid-cols-2">
		{#each sections as s (s.title)}
			<div class="bg-surface px-6 py-5">
				<div class="flex items-center justify-between">
					<h3 class="text-sm font-bold text-text-primary">{s.title}</h3>
					<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => r.goTo(s.step)}>Edit</button>
				</div>
				{#each s.lines as line (line)}
					<p class="mt-1 text-xs text-text-secondary">{line}</p>
				{/each}
			</div>
		{/each}
	</div>

	<p class="text-xs text-text-muted">Handover and your clearance form come after HR accepts your resignation, in your last three working days.</p>

	{#if r.onBehalf}
		<Checkbox bind:checked={r.attested} label="The employee asked me to submit this resignation on their behalf." error={r.errors.attested} />
	{:else}
	<ConsentField
		expectedName={r.profile.fullName}
		bind:typedName={r.signedName}
		bind:consent={r.consent}
		statement="I confirm the information above is accurate and I wish to resign from my position."
		nameError={r.errors.signedName}
		consentError={r.errors.consent}
	/>
	{/if}
</div>
