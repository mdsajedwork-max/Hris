<!-- Add or edit a library item in the dot-build modal: details, image, audience with live reach, attachment.
	 The parent unmounts it in onclose, once the dissolve has played. -->
<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { ImagePlus } from '@lucide/svelte';
	import { Button, Checkbox, Input, Modal, RadioGroup, Select, Textarea } from '$lib/components/ui';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import { CATEGORIES, DEPARTMENTS, DESIGNATIONS, EMPLOYEES } from '$lib/data/learning-development/employees';
	import { putFile } from '$lib/data/learning-development/media';
	import { FILE_ACCEPT, fileError, imageError, isEveryone, itemErrors, mimeOf, reach } from '$lib/data/learning-development/library/rules';
	import { libraryStore as store } from '$lib/data/learning-development/library/store.svelte';
	import { emptyAudience, type LibraryAttachment, type LibraryAudience, type LibraryItem } from '$lib/data/learning-development/library/types';

	interface Props {
		/** The item to edit, or null for a new one */
		item: LibraryItem | null;
		onsaved: (id: string) => void;
		onclose: () => void;
	}
	let { item, onsaved, onclose }: Props = $props();

	// The editor works on a copy taken when it opens
	const start = untrack(() => (item ? (JSON.parse(JSON.stringify(item)) as LibraryItem) : null));
	let title = $state(start?.title ?? '');
	let shortDesc = $state(start?.shortDesc ?? '');
	let description = $state(start?.description ?? '');
	let categoryId = $state(start?.categoryId ?? '');
	let audience = $state<LibraryAudience>(start?.audience ?? emptyAudience());
	let attachMode = $state<'file' | 'link' | 'none'>(start?.attachment?.kind ?? 'none');
	let linkUrl = $state(start?.attachment?.kind === 'link' ? start.attachment.url : '');
	let pickedFile = $state<File | null>(null);
	let pickedImage = $state<{ file: File; url: string } | null>(null);
	let removeImage = $state(false);
	let errors = $state<Record<string, string>>({});
	let saving = $state(false);
	let open = $state(true);

	const keptFile = $derived(start?.attachment?.kind === 'file' ? start.attachment : null);
	const categories = $derived(store.categories.filter((c) => c.active || c.id === categoryId).map((c) => ({ value: c.id, label: c.active ? c.name : `${c.name} (inactive)` })));
	const people = $derived(reach(audience, EMPLOYEES));
	onDestroy(() => pickedImage && URL.revokeObjectURL(pickedImage.url));

	const GROUPS = [
		{ key: 'departments', label: 'Departments', values: DEPARTMENTS },
		{ key: 'categories', label: 'Employee categories', values: CATEGORIES },
		{ key: 'designations', label: 'Designations', values: DESIGNATIONS }
	] as const;

	function toggle(key: keyof LibraryAudience, v: string, on: boolean) {
		audience[key] = on ? [...audience[key], v] : audience[key].filter((x) => x !== v);
	}

	function pickImage(f: File) {
		const err = imageError(f);
		errors = { ...errors, image: err };
		if (err) return;
		if (pickedImage) URL.revokeObjectURL(pickedImage.url);
		pickedImage = { file: f, url: URL.createObjectURL(f) };
		removeImage = false;
	}

	function pickFile(f: File) {
		const err = fileError(f);
		errors = { ...errors, attachment: err };
		if (!err) pickedFile = f;
	}

	async function save(publish: boolean) {
		errors = itemErrors({ title, shortDesc, description, categoryId, audience, attachMode, linkUrl }, store.categories, !!pickedFile || !!keptFile);
		if (Object.keys(errors).length) return;
		saving = true;
		try {
			const imageId = pickedImage ? await putFile(pickedImage.file) : removeImage ? undefined : start?.imageId;
			let attachment: LibraryAttachment = null;
			if (attachMode === 'link') attachment = { kind: 'link', url: linkUrl.trim() };
			else if (attachMode === 'file')
				attachment = pickedFile ? { kind: 'file', fileId: await putFile(pickedFile), name: pickedFile.name, size: pickedFile.size, mime: mimeOf(pickedFile) } : keptFile;
			const id = store.saveItem({
				id: start?.id,
				title: title.trim(),
				shortDesc: shortDesc.trim(),
				description: description.trim(),
				...(imageId ? { imageId } : {}),
				categoryId,
				audience: $state.snapshot(audience),
				attachment,
				status: publish ? 'published' : (start?.status ?? 'draft')
			});
			onsaved(id);
			open = false;
		} catch {
			errors = { attachment: 'Not enough browser storage for this file' };
		} finally {
			saving = false;
		}
	}

	const sizeText = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);
</script>

<Modal bind:open title={item ? 'Edit library item' : 'New library item'} maxWidth="xl" closeOnClickOutside={false} reveal="dots" onclosed={onclose}>
	<div class="space-y-5">
		<Input label="Title" required bind:value={title} error={errors.title} />
		<Textarea label="Short description" required rows={2} maxlength={200} bind:value={shortDesc} error={errors.shortDesc} helperText="{shortDesc.length}/200 · shown on the card" />
		<Textarea label="Description" rows={4} bind:value={description} />

		<div class="grid gap-4 sm:grid-cols-[1fr_180px]">
			<Select label="Library category" required options={categories} bind:value={categoryId} error={errors.categoryId} />
			<div>
				<p class="mb-1.5 text-xs font-semibold text-text-secondary">Image</p>
				<div class="flex items-center gap-2">
					{#if pickedImage}<img src={pickedImage.url} alt="" class="aspect-video w-16 rounded object-cover" />
					{:else if start?.imageId && !removeImage}<MediaImg id={start.imageId} class="aspect-video w-16 rounded object-cover" />{/if}
					<label class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-default px-2.5 py-1.5 text-xs font-semibold text-text-secondary hover:bg-inset">
						<ImagePlus class="h-3.5 w-3.5" />{pickedImage || (start?.imageId && !removeImage) ? 'Replace' : 'Add'}
						<input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange={(e) => e.currentTarget.files?.[0] && pickImage(e.currentTarget.files[0])} />
					</label>
					{#if pickedImage || (start?.imageId && !removeImage)}
						<button type="button" class="text-[11px] text-text-muted hover:text-status-absent" onclick={() => ((pickedImage = null), (removeImage = true))}>Remove</button>
					{/if}
				</div>
				{#if errors.image}<p class="mt-1 text-xs font-medium text-status-absent">{errors.image}</p>{/if}
			</div>
		</div>

		<!-- Audience: anyone matching a ticked value; nothing ticked means everyone -->
		<div>
			<div class="mb-2 flex items-end justify-between gap-3">
				<p class="text-sm font-bold text-text-primary">Audience</p>
				<p class="text-xs text-text-secondary">{isEveryone(audience) ? 'Everyone' : `${people} of ${EMPLOYEES.length} people`}</p>
			</div>
			<div class="grid gap-4 sm:grid-cols-3">
				{#each GROUPS as g (g.key)}
					<fieldset class="space-y-1.5">
						<legend class="mb-1 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{g.label}</legend>
						{#each g.values as v (v)}
							<Checkbox label={v} bind:checked={() => audience[g.key].includes(v), (on) => toggle(g.key, v, on)} />
						{/each}
					</fieldset>
				{/each}
			</div>
		</div>

		<div class="space-y-3">
			<RadioGroup
				label="Attachment"
				options={[
					{ value: 'file', label: 'Upload a file' },
					{ value: 'link', label: 'Paste a link' },
					{ value: 'none', label: 'None' }
				]}
				bind:value={() => attachMode, (v) => ((attachMode = v as typeof attachMode), (errors = { ...errors, attachment: '' }))}
			/>
			{#if attachMode === 'file'}
				<div class="flex flex-wrap items-center gap-3">
					<label class="inline-flex cursor-pointer items-center rounded-lg border border-border-default px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-inset">
						{pickedFile || keptFile ? 'Replace file' : 'Choose file'}
						<input type="file" accept={FILE_ACCEPT} class="hidden" onchange={(e) => e.currentTarget.files?.[0] && pickFile(e.currentTarget.files[0])} />
					</label>
					<span class="text-xs text-text-secondary">
						{#if pickedFile}{pickedFile.name} · {sizeText(pickedFile.size)}{:else if keptFile}{keptFile.name} · {sizeText(keptFile.size)}{:else}PDF, Word or PowerPoint, up to 25 MB{/if}
					</span>
				</div>
			{:else if attachMode === 'link'}
				<Input label="Link" type="url" bind:value={linkUrl} />
			{/if}
			{#if errors.attachment}<p class="text-xs font-medium text-status-absent" role="alert">{errors.attachment}</p>{/if}
		</div>
	</div>

	{#snippet footer()}
		<div class="flex flex-wrap justify-end gap-2">
			<Button variant="outline" size="sm" disabled={saving} onclick={() => (open = false)}>Cancel</Button>
			<Button variant="secondary" size="sm" disabled={saving} onclick={() => save(false)}>{start?.status === 'published' ? 'Save changes' : 'Save as draft'}</Button>
			{#if start?.status !== 'published'}<Button size="sm" loading={saving} disabled={saving} onclick={() => save(true)}>Save and publish</Button>{/if}
		</div>
	{/snippet}
</Modal>
