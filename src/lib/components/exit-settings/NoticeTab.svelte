<!-- Notice period days by job type (FR-NTC-01, FRD open issue O-1) -->
<script lang="ts">
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import { NUMBER_FIELD } from './fieldClass';
	import SettingRow from './SettingRow.svelte';
	import SettingsTab from './SettingsTab.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';

	let draft = $state(structuredClone($state.snapshot(settings.values.notice)));
	let errors = $state<Errors>({});
	let saved = $state(false);
	const types = $derived(Object.keys(draft) as (keyof typeof draft)[]);

	function save() {
		errors = settings.save('notice', draft);
		saved = !Object.keys(errors).length;
	}
	function restore() {
		settings.restore('notice');
		draft = structuredClone($state.snapshot(settings.values.notice));
		errors = {};
		saved = true;
	}
</script>

<SettingsTab title="Notice rules" sub="Calendar days of notice an employee must give, by job type. The SOP gives no numbers, so these are open for HR and Legal to confirm." {errors} {saved} onsave={save} onrestore={restore}>
	<CellGrid cols="grid-cols-1">
		<div class="bg-surface">
			{#each types as t (t)}
				<SettingRow label={t} hint="Days of notice" error={errors[`notice.${t}`]} pending={draft[t]?.pending}>
					<input class={NUMBER_FIELD} type="number" min="0" aria-label="{t} notice days" bind:value={draft[t]!.days} />
				</SettingRow>
			{/each}
		</div>
	</CellGrid>
</SettingsTab>
