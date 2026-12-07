<!-- A live training's recordings (ld-training-recordings): add after a session ends (trainer or admin), delete and invite (admin only) -->
<script lang="ts">
	import { ExternalLink, Trash2, X } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { formatDate } from '$lib/data/offboardingDates';
	import { canAddRecording, canDeleteRecording, canInviteRecording, sessionEnded, sessionKeyOf } from '$lib/data/learning-development/recordings/rules';
	import { trainingStore as store, type Who } from '$lib/data/learning-development/training/store.svelte';
	import type { IltTraining } from '$lib/data/learning-development/training/types';
	import { recordingErrors, type Errors } from '$lib/data/learning-development/training/validation';
	import { EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { ldRole } from '$lib/data/learning-development/role.svelte';

	let { t }: { t: IltTraining } = $props();

	const who: Who = $derived({ role: ldRole.role, personId: ldRole.personId });
	const canAdd = $derived(canAddRecording(ldRole.role, ldRole.personId, t));
	/** Sessions a recording can be added for: only those that have ended */
	const ended = $derived(t.sessions.map((s, i) => ({ s, i, key: sessionKeyOf(s) })).filter(({ s }) => sessionEnded(s, t.sessionHours, new Date())));
	const recordings = $derived(t.recordings ?? []);

	let sessionKey = $state('');
	let title = $state('');
	let link = $state('');
	let errors = $state<Errors>({});
	let error = $state('');

	/** Who an admin can still invite: employees not enrolled and not already invited to the recording */
	const invitable = (invited: string[]) => EMPLOYEES.filter((e) => !t.participants.includes(e.id) && !invited.includes(e.id));

	function add() {
		errors = recordingErrors({ title, link });
		if (!ended.length) errors.session = 'No session has ended yet';
		else if (!sessionKey) errors.session = 'Choose the session';
		if (Object.keys(errors).length) return;
		const err = store.addRecording(t.id, who, { sessionKey, title, link });
		error = typeof err === 'string' ? err : '';
		if (!error) {
			title = '';
			link = '';
		}
	}

	function sessionLabel(key: string) {
		const i = t.sessions.findIndex((s) => sessionKeyOf(s) === key);
		return i < 0 ? 'Other session' : `Session ${i + 1} · ${formatDate(t.sessions[i].date)}`;
	}
</script>

<section>
	<h3 class="mb-2 text-sm font-bold text-text-primary">Recordings</h3>

	{#if recordings.length}
		<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
			{#each recordings as r (r.id)}
				<li class="bg-surface px-5 py-3">
					<div class="flex flex-wrap items-center justify-between gap-3">
						<div class="min-w-0">
							<p class="text-sm font-semibold text-text-primary">{r.title}</p>
							<p class="text-[11px] text-text-muted">{sessionLabel(r.sessionKey)} · added by {employeeById(r.addedBy)?.name ?? r.addedBy}</p>
						</div>
						<div class="flex items-center gap-2">
							<a href={r.link} target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"><ExternalLink class="h-3.5 w-3.5" /> Watch</a>
							{#if canDeleteRecording(ldRole.role)}
								<button type="button" class="inline-flex items-center gap-1 text-xs font-semibold text-status-late-text hover:underline" onclick={() => store.deleteRecording(t.id, who, r.id)}><Trash2 class="h-3.5 w-3.5" /> Delete</button>
							{/if}
						</div>
					</div>

					{#if canInviteRecording(ldRole.role)}
						<div class="mt-3 flex flex-wrap items-center gap-2">
							<span class="text-[11px] text-text-muted">Invited outside the training:</span>
							{#each r.invited as id (id)}
								<span class="inline-flex items-center gap-1 rounded-full bg-surface-alt px-2.5 py-0.5 text-xs text-text-primary">
									{employeeById(id)?.name ?? id}
									<button type="button" aria-label="Remove invite" class="text-text-muted hover:text-text-primary" onclick={() => store.setRecordingInvite(t.id, who, r.id, id, false)}><X class="h-3 w-3" /></button>
								</span>
							{:else}
								<span class="text-xs text-text-muted">none</span>
							{/each}
							<select class="{FIELD} h-8 w-56 text-xs" aria-label="Invite a person to this recording" onchange={(e) => { const v = e.currentTarget.value; e.currentTarget.value = ''; if (v) store.setRecordingInvite(t.id, who, r.id, v, true); }}>
								<option value="">Invite a person…</option>
								{#each invitable(r.invited) as e (e.id)}<option value={e.id}>{e.name} · {e.department}</option>{/each}
							</select>
						</div>
					{:else if r.invited.length}
						<p class="mt-2 text-[11px] text-text-muted">Also visible to {r.invited.length} invited {r.invited.length === 1 ? 'person' : 'people'}.</p>
					{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="text-sm text-text-muted">No recordings yet.</p>
	{/if}

	{#if canAdd}
		<div class="mt-4 rounded-xl border border-border-default p-5">
			<p class="mb-3 text-sm font-semibold text-text-primary">Add a recording</p>
			{#if ended.length}
				<div class="grid gap-3 md:grid-cols-[200px_1fr_1fr_auto] md:items-start">
					<div>
						<select class="{FIELD} w-full" aria-label="Session" bind:value={sessionKey}>
							<option value="">Choose session…</option>
							{#each ended as e (e.key)}<option value={e.key}>Session {e.i + 1} · {formatDate(e.s.date)}</option>{/each}
						</select>
						{#if errors.session}<p class="mt-1 text-xs text-status-late-text">{errors.session}</p>{/if}
					</div>
					<div>
						<input class="{FIELD} w-full" placeholder="Title, e.g. Session 1 recording" bind:value={title} />
						{#if errors.title}<p class="mt-1 text-xs text-status-late-text">{errors.title}</p>{/if}
					</div>
					<div>
						<input class="{FIELD} w-full" placeholder="https://…" bind:value={link} />
						{#if errors.link}<p class="mt-1 text-xs text-status-late-text">{errors.link}</p>{/if}
					</div>
					<Button size="sm" onclick={add}>Add recording</Button>
				</div>
				{#if error}<p class="mt-2 text-xs text-status-late-text">{error}</p>{/if}
			{:else}
				<p class="text-sm text-text-muted">Recordings can be added once a session has ended.</p>
			{/if}
		</div>
	{/if}
</section>
