<!-- Who is told when a task is late, by working days overdue (FR-NTF-02) -->
<script lang="ts">
	import { Plus, X } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import { FIELD, NUMBER_FIELD } from './fieldClass';
	import SettingsTab from './SettingsTab.svelte';

	let draft = $state(structuredClone($state.snapshot(settings.values.escalation)));
	let errors = $state<Errors>({});
	let saved = $state(false);

	const add = () => draft.push({ afterWd: (draft.at(-1)?.afterWd ?? 0) + 2, to: '' });

	function save() {
		errors = settings.save('escalation', draft);
		saved = !Object.keys(errors).length;
	}
	function restore() {
		settings.restore('escalation');
		draft = structuredClone($state.snapshot(settings.values.escalation));
		errors = {};
		saved = true;
	}
</script>

<SettingsTab title="Escalation" sub="When a task is this many working days late, the person named is told. Levels must go in ascending order. These thresholds are placeholders." {errors} {saved} onsave={save} onrestore={restore}>
	<div class="space-y-2">
		{#each draft as level, i (i)}
			<div class="grid items-start gap-2 md:grid-cols-[150px_1fr_36px]">
				<div>
					<input class="{NUMBER_FIELD} w-full" type="number" min="1" aria-label="Working days late, level {i + 1}" bind:value={level.afterWd} />
					<p class="mt-1 text-[11px] text-text-muted">working days late</p>
					{#if errors[`level.${i}.afterWd`]}<p class="text-xs font-medium text-status-absent" role="alert">{errors[`level.${i}.afterWd`]}</p>{/if}
				</div>
				<div>
					<input class="{FIELD} w-full" placeholder="Who is told, e.g. Head of HR" aria-label="Who is told, level {i + 1}" bind:value={level.to} />
					{#if errors[`level.${i}.to`]}<p class="mt-1 text-xs font-medium text-status-absent" role="alert">{errors[`level.${i}.to`]}</p>{/if}
				</div>
				<button type="button" class="flex h-10 w-9 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-text-primary" onclick={() => draft.splice(i, 1)} aria-label="Remove level {i + 1}"><X class="h-4 w-4" /></button>
			</div>
		{/each}
		{#if errors.list}<p class="text-xs font-medium text-status-absent" role="alert">{errors.list}</p>{/if}
		<Button size="sm" variant="outline" onclick={add}>
			{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
			Add a level
		</Button>
	</div>
</SettingsTab>
