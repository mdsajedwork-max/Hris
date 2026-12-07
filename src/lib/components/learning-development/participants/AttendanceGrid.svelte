<!-- People x sessions for one live training (FR-6.3). Click a cell to cycle Present -> Late -> Absent -> not marked;
	 "All present" marks everyone left in a held session. Upcoming sessions are shown but locked. -->
<script lang="ts">
	import Avatar from '../enrolled/Avatar.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { attendedSessions, cycle, held, isMarked, markOf } from '$lib/data/learning-development/attendance/rules';
	import { attendanceStore as att } from '$lib/data/learning-development/attendance/store.svelte';
	import { MARK_LABEL, type Mark } from '$lib/data/learning-development/attendance/types';
	import type { IltTraining } from '$lib/data/learning-development/training/types';
	import { requestStore } from '$lib/data/learning-development/requests/store.svelte';
	import { RSVP_LABEL } from '$lib/data/learning-development/requests/types';

	let { t, today }: { t: IltTraining; today: string } = $props();

	/** The invitation answer each participant sent (Responses) */
	const RSVP_TONE = { accept: 'bg-status-present-bg text-status-present-text', decline: 'bg-status-absent-bg text-status-absent-text', propose: 'bg-status-late-bg text-status-late-text' } as const;

	const sheet = $derived(att.sheet(t.id));
	const open = $derived(new Set(held(t, today)));
	// Assessed trainings (ld-tna-delivery): blank -> Pass -> Fail -> blank; completion needs Pass
	const nextResult = (r?: 'pass' | 'fail') => (!r ? 'pass' : r === 'pass' ? 'fail' : null);
	const RESULT_TONE = { pass: 'bg-status-present-bg text-status-present-text', fail: 'bg-status-absent-bg text-status-absent-text' } as const;
	const TONE: Record<Mark, string> = {
		present: 'bg-status-present-bg text-status-present-text',
		late: 'bg-status-late-bg text-status-late-text',
		absent: 'bg-status-absent-bg text-status-absent-text'
	};
</script>

<div class="overflow-x-auto rounded-lg border border-border-default" data-guide="attendance-grid">
	<table class="w-full border-collapse text-sm">
		<thead class="bg-surface-alt text-xs text-text-muted">
			<tr>
				<th class="sticky left-0 z-10 min-w-52 bg-surface-alt px-4 py-2.5 text-left font-semibold">Participant</th>
				{#each t.sessions as s, i (i)}
					<th class="min-w-28 px-2 py-2 text-center font-semibold">
						<p class="text-text-primary">Session {i + 1}</p>
						<p class="font-normal">{s.date ? formatDate(s.date) : 'No date'} · {s.start}</p>
						{#if open.has(i)}
							<button type="button" class="mt-1.5 rounded-lg border border-border-default px-2 py-0.5 text-[11px] font-semibold text-primary outline-none hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => att.allPresent(t.id, i)}>All present</button>
						{:else}
							<p class="mt-1.5 text-[11px] font-semibold text-text-muted">Upcoming</p>
						{/if}
					</th>
				{/each}
				<th class="px-3 py-2.5 text-right font-semibold">Attended</th>
				{#if t.assessed}<th class="px-3 py-2.5 text-center font-semibold">Result</th>{/if}
			</tr>
		</thead>
		<tbody class="divide-y divide-border-default">
			{#each t.participants as id (id)}
				{@const e = employeeById(id)}
				{@const n = attendedSessions(t, sheet, id).length}
				{@const rsvp = requestStore.rsvpFor(t.id, id)}
				<tr>
					<td class="sticky left-0 z-10 bg-surface px-4 py-2.5">
						<div class="flex items-center gap-3">
							<Avatar name={e?.name ?? id} />
							<div class="min-w-0">
								<p class="font-semibold text-text-primary">{e?.name ?? id}</p>
								<p class="text-[11px] text-text-muted">{id}{e ? ` · ${e.department}` : ''}</p>
								{#if rsvp}<span class="mt-0.5 inline-block rounded-full px-1.5 py-px text-[10px] font-semibold {RSVP_TONE[rsvp]}">{RSVP_LABEL[rsvp]}</span>{/if}
							</div>
						</div>
					</td>
					{#each t.sessions as _, i (i)}
						{@const m = markOf(sheet, i, id)}
						<td class="px-2 py-2.5 text-center">
							<button
								type="button"
								disabled={!open.has(i)}
								onclick={() => att.mark(t.id, i, id, cycle(m))}
								class="h-8 w-20 rounded-full text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-40 {m ? TONE[m] : 'border border-dashed border-border-default text-text-muted hover:bg-inset'}"
								aria-label="{e?.name ?? id}, session {i + 1}: {m ? MARK_LABEL[m] : 'not marked'}"
								title={m ? MARK_LABEL[m] : open.has(i) ? 'Not marked: click to mark' : 'Upcoming'}
							>
								{m ? MARK_LABEL[m] : '—'}
							</button>
						</td>
					{/each}
					<td class="px-3 py-2 text-right tabular-nums font-semibold {n >= t.sessionCount ? 'text-status-present-text' : 'text-text-primary'}">{n} / {t.sessionCount}</td>
					{#if t.assessed}
						{@const r = sheet?.results?.[id]}
						<td class="px-3 py-2.5 text-center">
							<button type="button" onclick={() => att.setResult(t.id, id, nextResult(r))} class="h-8 w-16 rounded-full text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-primary/30 {r ? RESULT_TONE[r] : 'border border-dashed border-border-default text-text-muted hover:bg-inset'}" aria-label="{e?.name ?? id}, result: {r ?? 'not marked'}">{r === 'pass' ? 'Pass' : r === 'fail' ? 'Fail' : '—'}</button>
						</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
<p class="mt-2 text-[11px] text-text-muted">Click a cell to cycle Present, Late (counts as attended), Absent.{t.assessed ? ' Result cycles Pass, Fail; completing needs Pass.' : ''} {[...open].filter((i) => isMarked(sheet, i)).length} of {open.size} held sessions marked.</p>
