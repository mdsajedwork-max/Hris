<script lang="ts">
	import { Plus } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import type { TopicTemplate } from '$lib/data/appraisalMockData';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { cloneTopics, topicsValid } from '$lib/appraisal/topics';
	import { inputClass } from '../styles';
	import TopicListEditor from './TopicListEditor.svelte';

	interface Props {
		editable: boolean;
		onToast: (message: string) => void;
	}

	let { editable, onToast }: Props = $props();

	// Draft of the template being edited (new or existing)
	let draft = $state<TopicTemplate | null>(null);
	let isNew = $state(false);
	let attempted = $state(false);

	const usage = $derived(draft ? store.templateUsage(draft.id) : { total: 0, synced: 0 });

	function edit(tpl: TopicTemplate) {
		draft = { id: tpl.id, name: tpl.name, topics: cloneTopics(tpl.topics) };
		isNew = false;
		attempted = false;
	}

	function create() {
		draft = { id: `tpl-${Math.random().toString(36).slice(2, 8)}`, name: '', topics: [] };
		isNew = true;
		attempted = false;
	}

	function save() {
		attempted = true;
		if (!draft) return;
		if (store.saveTemplate(draft)) {
			onToast(`Template saved: ${draft.name.trim()}${usage.synced ? ` · ${usage.synced} employee${usage.synced === 1 ? '' : 's'} updated` : ''}`);
			draft = null;
		}
	}

	function remove() {
		if (draft && store.deleteTemplate(draft.id)) {
			onToast(`Template deleted: ${draft.name}`);
			draft = null;
		}
	}
</script>

<div class="space-y-4">
	{#if draft}
		{@const nameErr = attempted && !draft.name.trim()}
		<div class="space-y-4">
			<div class="max-w-md">
				<label for="tpl-name" class="block text-[13px] font-semibold text-text-primary mb-1.5">Template name<span class="text-status-absent ml-0.5">*</span></label>
				<input id="tpl-name" bind:value={draft.name} aria-invalid={nameErr} placeholder="e.g. Sales Executive" class={inputClass(nameErr)} />
				{#if nameErr}<p class="mt-1 text-xs text-status-absent font-medium">A name is required.</p>{/if}
			</div>

			<TopicListEditor bind:topics={draft.topics} idPrefix="tpl" showErrors={attempted} />

			{#if !isNew && usage.total > 0}
				<p class="text-xs text-text-muted">
					Used by {usage.total} employee{usage.total === 1 ? '' : 's'}. Saving updates {usage.synced}; customised employees keep their topics.
				</p>
			{/if}

			<div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle">
				<div>
					{#if !isNew}
						<Button
							size="sm"
							variant="ghost"
							disabled={usage.total > 0}
							title={usage.total > 0 ? 'Templates in use cannot be deleted' : undefined}
							onclick={remove}
							class="text-status-absent-text">Delete template</Button
						>
					{/if}
				</div>
				<div class="flex gap-2">
					<Button size="sm" variant="outline" onclick={() => (draft = null)}>Cancel</Button>
					<Button size="sm" disabled={attempted && (!draft.name.trim() || !topicsValid(draft.topics))} onclick={save}>Save template</Button>
				</div>
			</div>
		</div>
	{:else}
		{#if editable}
			<div class="flex items-center justify-between gap-3">
				<p class="text-sm text-text-secondary">Reusable topic sets by role. Weights must total 100%.</p>
				<Button size="sm" onclick={create}>
					{#snippet leadingIcon()}<Plus class="w-4 h-4" />{/snippet}
					New template
				</Button>
			</div>
		{/if}
		<ul class="divide-y divide-border-subtle border border-border-default rounded-xl">
			{#each store.templates as tpl (tpl.id)}
				{@const u = store.templateUsage(tpl.id)}
				<li class="flex items-center justify-between gap-3 px-4 py-3">
					<div class="min-w-0">
						<p class="text-sm font-semibold text-text-primary">{tpl.name}</p>
						<p class="text-xs text-text-muted truncate">
							{tpl.topics.length} topics · {tpl.topics.map((t) => t.title).join(', ')}
						</p>
					</div>
					<div class="flex items-center gap-3 shrink-0">
						<span class="text-xs text-text-muted">{u.total} assigned</span>
						<Button size="sm" variant="outline" onclick={() => edit(tpl)}>{editable ? 'Edit' : 'View'}</Button>
					</div>
				</li>
			{:else}
				<li class="px-4 py-6 text-center text-sm text-text-muted">No templates yet. Create one to start assigning topics.</li>
			{/each}
		</ul>
	{/if}
</div>
