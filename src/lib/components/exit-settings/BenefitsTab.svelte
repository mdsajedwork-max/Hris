<!-- PF, gratuity and WPPF eligibility (O-3), and the settlement rules: basic ratio, shortfall day basis, tax (O-6) -->
<script lang="ts">
	import { Checkbox } from '$lib/components/ui';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import { FIELD, NUMBER_FIELD } from './fieldClass';
	import SettingRow from './SettingRow.svelte';
	import SettingsTab from './SettingsTab.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';

	const pull = () => ({ benefits: structuredClone($state.snapshot(settings.values.benefits)), settlement: structuredClone($state.snapshot(settings.values.settlement)) });
	let draft = $state(pull());
	// The ratio and rate are shown as percentages
	const pct = (n: number) => Math.round(n * 1000) / 10;
	let basicPct = $state(pct(settings.values.settlement.basicRatio));
	let taxPct = $state(pct(settings.values.settlement.taxRateOnSalary));
	let errors = $state<Errors>({});
	let saved = $state(false);
	const types = $derived(Object.keys(draft.benefits) as (keyof typeof draft.benefits)[]);

	function save() {
		draft.settlement.basicRatio = basicPct / 100;
		draft.settlement.taxRateOnSalary = taxPct / 100;
		const a = settings.save('benefits', draft.benefits);
		const b = settings.save('settlement', draft.settlement);
		errors = { ...a, ...b };
		saved = !Object.keys(errors).length;
	}
	function restore() {
		settings.restore('benefits');
		settings.restore('settlement');
		draft = pull();
		basicPct = pct(draft.settlement.basicRatio);
		taxPct = pct(draft.settlement.taxRateOnSalary);
		errors = {};
		saved = true;
	}
</script>

<SettingsTab title="Benefits and settlement" sub="Gratuity, Provident Fund and WPPF eligibility by job type, and the rules the settlement estimate uses." {errors} {saved} onsave={save} onrestore={restore}>
	<div class="space-y-6">
		<div>
			<p class="mb-2 text-sm font-bold text-text-primary">Eligibility by job type</p>
			<CellGrid cols="grid-cols-1">
				<div class="bg-surface">
					{#each types as t (t)}
						<SettingRow label={t} hint="Eligible, years of service needed, gratuity factor" pending={draft.benefits[t].pending} error={errors[`${t}.minYears`] ?? errors[`${t}.factor`]}>
							<div class="flex items-center gap-3">
								<Checkbox bind:checked={draft.benefits[t].eligible} label="Eligible" />
								<input class="{NUMBER_FIELD} w-20" type="number" min="0" aria-label="{t} years of service" bind:value={draft.benefits[t].minYears} />
								<input class="{NUMBER_FIELD} w-20" type="number" min="0" step="0.1" aria-label="{t} gratuity factor" bind:value={draft.benefits[t].factor} />
							</div>
						</SettingRow>
					{/each}
				</div>
			</CellGrid>
		</div>

		<div>
			<p class="mb-2 text-sm font-bold text-text-primary">Settlement rules</p>
			<CellGrid cols="grid-cols-1">
				<div class="bg-surface">
					<SettingRow label="Basic as a share of gross (%)" hint="CR-01" error={errors.basicRatio}>
						<input class={NUMBER_FIELD} type="number" min="1" max="100" step="0.5" aria-label="Basic share" bind:value={basicPct} />
					</SettingRow>
					<SettingRow label="Notice shortfall day basis" hint="CR-08: gross divided by the days in the month, or by 30" pending={draft.settlement.pending.shortfallDayBasis} error={errors.shortfallDayBasis}>
						<select class="{FIELD} w-44" aria-label="Day basis" bind:value={draft.settlement.shortfallDayBasis}>
							<option value="daysInMonth">Days in the month</option>
							<option value="thirty">Flat 30 days</option>
						</select>
					</SettingRow>
					<SettingRow label="Tax on pro-rata salary (%)" pending={draft.settlement.pending.taxRate} error={errors.taxRateOnSalary}>
						<input class={NUMBER_FIELD} type="number" min="0" max="100" step="0.5" aria-label="Tax rate" bind:value={taxPct} />
					</SettingRow>
				</div>
			</CellGrid>
		</div>
	</div>
</SettingsTab>
