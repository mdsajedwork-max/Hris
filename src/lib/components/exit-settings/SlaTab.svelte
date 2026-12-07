<!-- Working-day SLAs for the process steps and each department clearance (FR-NTF-01, SOP 6.6) -->
<script lang="ts">
	import { CLEARANCE_CATALOG } from '$lib/data/self-exit/config';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import { NUMBER_FIELD } from './fieldClass';
	import SettingRow from './SettingRow.svelte';
	import SettingsTab from './SettingsTab.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';

	const STEP_LABELS: Record<string, [string, string]> = {
		routing: ['Routing to HR', 'Working days from submission'],
		routingSales: ['Routing to HR, Sales', 'Working days from submission, through Sales Admin'],
		acceptance: ['HR acceptance', 'Working days after routing'],
		handoverWindow: ['Employee handover window', 'Last working days before the last working day'],
		settlement: ['HR Top Sheet', 'Working days after the clearances'],
		iac: ['IAC review', 'Working days after the Top Sheet'],
		payment: ['Payment', 'Working days after the instruction']
	};

	let draft = $state(structuredClone($state.snapshot(settings.values.sla)));
	let errors = $state<Errors>({});
	let saved = $state(false);

	function save() {
		// Empty clearance fields mean "no SLA"
		for (const k of Object.keys(draft.clearance)) if ((draft.clearance[k] as unknown) === '' || draft.clearance[k] === undefined) draft.clearance[k] = null;
		errors = settings.save('sla', draft);
		saved = !Object.keys(errors).length;
	}
	function restore() {
		settings.restore('sla');
		draft = structuredClone($state.snapshot(settings.values.sla));
		errors = {};
		saved = true;
	}
</script>

<SettingsTab title="SLAs" sub="Working days for each step. Weekends and holidays are skipped." {errors} {saved} onsave={save} onrestore={restore}>
	<div class="space-y-6">
		<CellGrid cols="grid-cols-1">
			<div class="bg-surface">
				{#each Object.entries(STEP_LABELS) as [key, [label, hint]] (key)}
					<SettingRow {label} {hint} error={errors[`wd.${key}`]}>
						<input class={NUMBER_FIELD} type="number" min="0" aria-label={label} bind:value={draft.wd[key as keyof typeof draft.wd]} />
					</SettingRow>
				{/each}
			</div>
		</CellGrid>

		<div>
			<p class="mb-2 text-sm font-bold text-text-primary">Department clearances</p>
			<CellGrid cols="grid-cols-1">
				<div class="bg-surface">
					{#each CLEARANCE_CATALOG as d (d.id)}
						<SettingRow label={d.label} hint="Working days from the last working day. Leave empty for none." error={errors[`clearance.${d.id}`]}>
							<input class={NUMBER_FIELD} type="number" min="0" aria-label="{d.label} SLA" bind:value={draft.clearance[d.id]} />
						</SettingRow>
					{/each}
				</div>
			</CellGrid>
		</div>
	</div>
</SettingsTab>
