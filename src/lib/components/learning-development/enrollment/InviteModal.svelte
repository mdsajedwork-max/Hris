<!-- Invite people (ld-enrollment-page): any published course or training, anyone by name or department, in its audience or not.
	 Sending enrolls those not already in it and records an invitation batch (trainingStore.addPeople). -->
<script lang="ts">
	import { X } from '@lucide/svelte';
	import { Button, Modal } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { DEPARTMENTS, EMPLOYEES } from '$lib/data/learning-development/employees';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';

	let { open, onclose, ondone }: { open: boolean; onclose: () => void; ondone: (text: string) => void } = $props();

	const published = $derived(store.trainings.filter((t) => t.status === 'published').sort((a, b) => a.title.localeCompare(b.title)));
	let trainingId = $state('');
	let query = $state('');
	let picked = $state<string[]>([]);
	const t = $derived(store.byId(trainingId));
	const matches = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		const depts = DEPARTMENTS.filter((d) => d.toLowerCase().includes(q)).map((d) => ({ key: `d:${d}`, label: `All of ${d}`, ids: EMPLOYEES.filter((e) => e.department === d).map((e) => e.id) }));
		const people = EMPLOYEES.filter((e) => e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q)).slice(0, 8).map((e) => ({ key: e.id, label: `${e.name} · ${e.department}`, ids: [e.id] }));
		return [...depts, ...people];
	});
	const fresh = $derived(t ? picked.filter((id) => !t.participants.includes(id)) : picked);
	const name = (id: string) => EMPLOYEES.find((e) => e.id === id)?.name ?? id;

	function add(ids: string[]) {
		picked = [...new Set([...picked, ...ids])];
		query = '';
	}
	function reset() {
		trainingId = '';
		query = '';
		picked = [];
	}
	function send() {
		if (!t || !fresh.length) return;
		const n = store.addPeople(t.id, fresh);
		progressStore.ensure();
		ondone(`${n} ${n === 1 ? 'person' : 'people'} invited to ${t.title}`);
		reset();
		onclose();
	}
</script>

<Modal {open} title="Invite people" subtitle="Add anyone to a published course or training, even outside its audience." maxWidth="lg" reveal="dots" onclose={() => (reset(), onclose())}>
	<div class="space-y-4">
		<label class="block text-sm font-semibold text-text-primary">
			Course or training
			<select class="{FIELD} mt-1 w-full font-normal" bind:value={trainingId}>
				<option value="">Choose…</option>
				{#each published as x (x.id)}<option value={x.id}>{x.title} · {KIND_LABEL[x.kind]}</option>{/each}
			</select>
		</label>

		<div>
			<label class="block text-sm font-semibold text-text-primary" for="invite-q">People</label>
			<input id="invite-q" class="{FIELD} mt-1 w-full" placeholder="Search a name, employee ID or department" bind:value={query} autocomplete="off" />
			{#if matches.length}
				<ul class="mt-1 max-h-52 divide-y divide-border-default overflow-y-auto rounded-lg border border-border-default">
					{#each matches as m (m.key)}
						<li><button type="button" class="w-full px-3 py-2 text-left text-sm hover:bg-inset" onclick={() => add(m.ids)}>{m.label}{m.ids.length > 1 ? ` (${m.ids.length})` : ''}</button></li>
					{/each}
				</ul>
			{/if}
			{#if picked.length}
				<div class="mt-2 flex flex-wrap gap-1.5">
					{#each picked as id (id)}
						<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold {t?.participants.includes(id) ? 'bg-inset text-text-muted line-through' : 'bg-primary-soft text-primary'}">
							{name(id)}
							<button type="button" aria-label="Remove {name(id)}" onclick={() => (picked = picked.filter((x) => x !== id))}><X class="h-3 w-3" /></button>
						</span>
					{/each}
				</div>
			{/if}
			{#if t && picked.length && !fresh.length}<p class="mt-2 text-xs font-semibold text-status-late-text">Everyone picked is already in it.</p>{/if}
		</div>
	</div>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (reset(), onclose())}>Cancel</Button>
		<GlowCta size="sm" disabled={!t || !fresh.length} onclick={send}>Send invite{fresh.length ? ` (${fresh.length})` : ''}</GlowCta>
	{/snippet}
</Modal>
