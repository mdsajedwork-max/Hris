<!-- Outside trainers: a clean list (initials, name and role, contact, expertise, use, active) and a pop-up to add or edit -->
<script lang="ts">
	import { Mail, Pencil, Phone, Plus, Search, Trash2 } from '@lucide/svelte';
	import { Button, Input, Modal, Toggle } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import type { Facilitator } from '$lib/data/learning-development/training/types';
	import { isEmail } from '$lib/data/learning-development/training/validation';

	const blank = (): Facilitator => ({ id: '', name: '', designation: '', organization: '', phone: '', email: '', expertise: '', active: true });

	/** The facilitator being added or edited; null when the pop-up is closed */
	let editing = $state<Facilitator | null>(null);
	let errors = $state<Record<string, string>>({});
	let rowError = $state<Record<string, string>>({});
	let query = $state('');

	const shown = $derived(
		store.facilitators.filter((f) => {
			const q = query.trim().toLowerCase();
			return !q || [f.name, f.organization, f.expertise, f.designation].some((v) => v?.toLowerCase().includes(q));
		})
	);
	const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

	function open(f?: Facilitator) {
		editing = f ? { ...f } : blank();
		errors = {};
	}

	function save() {
		if (!editing) return;
		const e: Record<string, string> = {};
		if (!editing.name.trim()) e.name = 'Enter a name';
		if (!editing.designation.trim()) e.designation = 'Enter a designation';
		if (!editing.organization.trim()) e.organization = 'Enter an organization';
		if (!isEmail(editing.email)) e.email = 'Enter a valid email address';
		errors = e;
		if (Object.keys(e).length) return;
		store.saveFacilitator($state.snapshot(editing));
		editing = null;
	}
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-center gap-3">
		<label class="relative min-w-56 flex-1 sm:max-w-sm">
			<span class="sr-only">Search trainers</span>
			<Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
			<input class="{FIELD} w-full pl-9" placeholder="Search by name, organization or expertise" bind:value={query} />
		</label>
		<p class="hidden text-xs text-text-muted lg:block">Anyone in the company can be picked as a trainer directly; this list is for people from outside.</p>
		<Button size="sm" class="ml-auto" onclick={() => open()}>
			{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
			Add outside trainer
		</Button>
	</div>

	{#if shown.length}
		<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
			{#each shown as f (f.id)}
				<li class="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 odd:bg-surface even:bg-surface-alt {f.active ? '' : 'opacity-70'}">
					<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">{initials(f.name)}</span>
					<div class="min-w-48 flex-1">
						<p class="text-sm font-semibold text-text-primary">{f.name}</p>
						<p class="text-xs text-text-secondary">{f.designation} · {f.organization}</p>
					</div>
					<div class="hidden min-w-52 space-y-0.5 text-xs text-text-secondary md:block">
						<p class="inline-flex items-center gap-1.5"><Mail class="h-3.5 w-3.5 text-text-muted" />{f.email}</p>
						{#if f.phone}<p class="flex items-center gap-1.5"><Phone class="h-3.5 w-3.5 text-text-muted" />{f.phone}</p>{/if}
					</div>
					{#if f.expertise}<span class="hidden max-w-48 truncate rounded-full bg-inset px-2.5 py-1 text-[11px] font-semibold text-text-secondary xl:inline-block">{f.expertise}</span>{/if}
					<span class="w-24 shrink-0 text-right text-xs text-text-muted">{store.facilitatorUse(f.id)} training{store.facilitatorUse(f.id) === 1 ? '' : 's'}</span>
					<Toggle bind:checked={() => f.active, () => store.toggleFacilitator(f.id)} label={f.active ? 'Active' : 'Inactive'} />
					<div class="flex gap-1">
						<button type="button" class="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Edit {f.name}" onclick={() => open(f)}><Pencil class="h-4 w-4" /></button>
						<button type="button" class="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-status-absent" aria-label="Delete {f.name}" onclick={() => (rowError[f.id] = store.deleteFacilitator(f.id) ?? '')}><Trash2 class="h-4 w-4" /></button>
					</div>
					{#if rowError[f.id]}<p class="w-full text-xs font-medium text-status-absent" role="alert">{rowError[f.id]}</p>{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="text-sm text-text-muted">{store.facilitators.length ? 'No trainer matches.' : 'No outside trainers yet.'}</p>
	{/if}
</div>

<Modal open={!!editing} title={editing?.id ? 'Edit outside trainer' : 'New outside trainer'} maxWidth="lg" reveal="dots" onclose={() => (editing = null)}>
	{#if editing}
		<div class="grid gap-4 md:grid-cols-2">
			<Input label="Name" required bind:value={editing.name} error={errors.name} />
			<Input label="Designation" required bind:value={editing.designation} error={errors.designation} />
			<Input label="Organization" required bind:value={editing.organization} error={errors.organization} />
			<Input label="Area of expertise" bind:value={editing.expertise} />
			<Input label="Email" type="email" required bind:value={editing.email} error={errors.email} />
			<Input label="Phone" type="tel" bind:value={editing.phone} />
			<Toggle label="Active" bind:checked={editing.active} />
		</div>
	{/if}
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (editing = null)}>Cancel</Button>
		<Button size="sm" onclick={save}>Save trainer</Button>
	{/snippet}
</Modal>
