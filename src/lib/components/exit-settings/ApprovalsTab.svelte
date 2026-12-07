<!-- Delegation of Authority: order and owners of the approval chain, alternates for absent signers, optional amount thresholds (FR-APR-03, O-4) -->
<script lang="ts">
	import { ArrowDown, ArrowUp } from '@lucide/svelte';
	import { Checkbox } from '$lib/components/ui';
	import { ROLE_LABEL, type Role } from '$lib/data/exit-cases/roles';
	import { APPROVAL_CHAIN } from '$lib/data/self-exit/config';
	import { reconcileOpenFiles } from '$lib/data/exit-cases/reconcile';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import { FIELD, NUMBER_FIELD } from './fieldClass';
	import SettingsTab from './SettingsTab.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';

	/** Roles that can hold a signing lane; Head of HR signs as HR */
	const SIGNERS: Role[] = ['iac', 'headIac', 'hr', 'cfo', 'gcpo', 'accounts'];
	const roleName = (r: Role) => (r === 'hr' ? 'Head of HR' : ROLE_LABEL[r]);
	const labelOf = (id: string) => APPROVAL_CHAIN.find((a) => a.id === id)?.label ?? id;

	let draft = $state(structuredClone($state.snapshot(settings.values.approvals)));
	let errors = $state<Errors>({});
	let saved = $state(false);

	function move(i: number, d: -1 | 1) {
		const j = i + d;
		// Payment stays last
		if (j < 0 || j >= draft.lanes.length - 1 || draft.lanes[i].stepId === 'payment') return;
		[draft.lanes[i], draft.lanes[j]] = [draft.lanes[j], draft.lanes[i]];
	}

	function toggleRole(i: number, role: Role, on: boolean) {
		const roles = draft.lanes[i].roles;
		draft.lanes[i].roles = on ? [...roles, role] : roles.filter((r) => r !== role);
	}

	function setMinNet(i: number, v: string) {
		draft.lanes[i].minNet = v === '' ? undefined : Number(v);
	}

	function setAbsent(role: Role, on: boolean) {
		draft.absent = on ? [...draft.absent, role] : draft.absent.filter((r) => r !== role);
	}

	function setAlternate(role: Role, v: string) {
		if (v) draft.alternates[role] = v as Role;
		else delete draft.alternates[role];
	}

	function save() {
		errors = settings.save('approvals', draft);
		saved = !Object.keys(errors).length;
		if (saved) reconcileOpenFiles();
	}
	function restore() {
		settings.restore('approvals');
		draft = structuredClone($state.snapshot(settings.values.approvals));
		errors = {};
		saved = true;
	}
</script>

<SettingsTab title="Delegation of Authority" sub="Who signs each step and in what order, and who covers for an absent signer. The sequence is an open issue (O-4), so it is yours to set." {errors} {saved} onsave={save} onrestore={restore}>
	<div class="space-y-8">
		<div>
			<p class="mb-1 text-sm font-bold text-text-primary">Approval chain</p>
			<p class="mb-2 text-xs text-text-muted">HR's own Top Sheet step always comes first and payment always last. A minimum net payable makes a step required only for larger settlements; leave it empty to require it always.</p>
			{#if errors.lanes}<p class="mb-2 text-xs font-medium text-status-absent" role="alert">{errors.lanes}</p>{/if}
			<CellGrid cols="grid-cols-1">
				<ol class="bg-surface">
					{#each draft.lanes as lane, i (lane.stepId)}
						<li class="space-y-3 border-b border-border-default px-5 py-4 last:border-b-0">
							<div class="flex items-center justify-between gap-3">
								<p class="text-sm font-semibold text-text-primary"><span class="mr-2 text-text-muted">{i + 1}</span>{labelOf(lane.stepId)}</p>
								{#if lane.stepId !== 'payment'}
									<div class="flex gap-1">
										<button type="button" class="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-text-primary disabled:opacity-30" disabled={i === 0} onclick={() => move(i, -1)} aria-label="Move up"><ArrowUp class="h-4 w-4" /></button>
										<button type="button" class="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-text-primary disabled:opacity-30" disabled={i >= draft.lanes.length - 2} onclick={() => move(i, 1)} aria-label="Move down"><ArrowDown class="h-4 w-4" /></button>
									</div>
								{/if}
							</div>
							<div class="flex flex-wrap items-center gap-x-5 gap-y-2">
								{#each SIGNERS as role (role)}
									<Checkbox bind:checked={() => lane.roles.includes(role), (v) => toggleRole(i, role, v)} label={roleName(role)} />
								{/each}
							</div>
							{#if errors[`lane.${i}.roles`]}<p class="text-xs font-medium text-status-absent" role="alert">{errors[`lane.${i}.roles`]}</p>{/if}
							<div class="flex flex-wrap items-center gap-4">
								{#if lane.roles.length > 1}
									<label class="flex items-center gap-2 text-xs text-text-secondary">
										Signing
										<select class="{FIELD} w-36" bind:value={lane.needs}><option value="all">All must sign</option><option value="any">Any one signs</option></select>
									</label>
								{/if}
								<label class="flex items-center gap-2 text-xs text-text-secondary">
									Required from net payable of
									<input class="{NUMBER_FIELD} w-32" type="number" min="0" placeholder="always" value={lane.minNet ?? ''} oninput={(e) => setMinNet(i, e.currentTarget.value)} aria-label="Minimum net payable" />
								</label>
							</div>
							{#if errors[`lane.${i}.minNet`]}<p class="text-xs font-medium text-status-absent" role="alert">{errors[`lane.${i}.minNet`]}</p>{/if}
						</li>
					{/each}
				</ol>
			</CellGrid>
		</div>

		<div>
			<p class="mb-1 text-sm font-bold text-text-primary">Alternates</p>
			<p class="mb-2 text-xs text-text-muted">While a role is marked absent, its alternate may sign that role's step. The chain records that it was signed as an alternate.</p>
			<CellGrid cols="grid-cols-1">
				<div class="bg-surface">
					{#each SIGNERS as role (role)}
						<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border-default px-5 py-3 last:border-b-0">
							<p class="text-sm font-semibold text-text-primary">{roleName(role)}</p>
							<div class="flex flex-wrap items-center gap-4">
								<label class="flex items-center gap-2 text-xs text-text-secondary">
									Alternate
									<select class="{FIELD} w-40" value={draft.alternates[role] ?? ''} onchange={(e) => setAlternate(role, e.currentTarget.value)} aria-label="Alternate for {roleName(role)}">
										<option value="">None</option>
										{#each SIGNERS.filter((r) => r !== role) as other (other)}<option value={other}>{roleName(other)}</option>{/each}
									</select>
								</label>
								<Checkbox bind:checked={() => draft.absent.includes(role), (v) => setAbsent(role, v)} label="Absent" />
							</div>
						</div>
						{#if errors[`alt.${role}`]}<p class="px-5 pb-2 text-xs font-medium text-status-absent" role="alert">{errors[`alt.${role}`]}</p>{/if}
					{/each}
				</div>
			</CellGrid>
		</div>
	</div>
</SettingsTab>
