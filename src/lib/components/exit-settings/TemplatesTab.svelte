<!-- Wording of the four documents, with allowed placeholders and a preview filled with sample values -->
<script lang="ts">
	import { Textarea } from '$lib/components/ui';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import { PLACEHOLDERS, renderText, SAMPLE_VARS, TEMPLATE_META } from '$lib/data/exit-settings/templates';
	import SettingsTab from './SettingsTab.svelte';

	let draft = $state(structuredClone($state.snapshot(settings.values.templates)));
	let errors = $state<Errors>({});
	let saved = $state(false);

	function save() {
		errors = settings.save('templates', draft);
		saved = !Object.keys(errors).length;
	}
	function restore() {
		settings.restore('templates');
		draft = structuredClone($state.snapshot(settings.values.templates));
		errors = {};
		saved = true;
	}
</script>

<SettingsTab title="Templates" sub="The wording of each document. Use the placeholders below; they are filled from the case when the document is made." {errors} {saved} onsave={save} onrestore={restore}>
	<p class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-text-muted">
		{#each Object.entries(PLACEHOLDERS) as [key, what] (key)}<span><code class="font-semibold text-text-secondary">{`{${key}}`}</code> {what}</span>{/each}
	</p>

	<div class="space-y-8">
		{#each TEMPLATE_META as t (t.id)}
			<div class="grid items-start gap-4 lg:grid-cols-2">
				<Textarea label={t.label} rows={9} bind:value={draft[t.id]} error={errors[t.id]} />
				<div class="rounded-xl border border-border-default bg-surface-alt p-4">
					<p class="text-[11px] font-semibold uppercase tracking-wide text-text-muted">Preview with sample values</p>
					<pre class="mt-2 whitespace-pre-wrap break-words font-sans text-xs text-text-secondary">{renderText(draft[t.id], SAMPLE_VARS)}</pre>
				</div>
			</div>
		{/each}
	</div>
</SettingsTab>
