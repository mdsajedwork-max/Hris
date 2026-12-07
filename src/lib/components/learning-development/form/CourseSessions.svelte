<!-- Course section (instructor-led): one delivery for all sessions, with a row override where a session differs.
	 Each session has one location: a venue in person, or a meeting link online (ld-session-delivery).
	 Laid out as one quiet list: column labels once, thin row lines, and the row's delivery as an icon at the start of "Where". -->
<script lang="ts">
	import { MapPin, Video } from '@lucide/svelte';
	import DeliveryToggle from './DeliveryToggle.svelte';
	import { untrack } from 'svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import { applyAllDelivery, applyRowDelivery, resizeSessions } from '$lib/data/learning-development/training/draft';
	import type { SessionMode } from '$lib/data/learning-development/training/types';

	let { form }: { form: TrainingForm } = $props();
	const d = $derived(form.draft);
	const e = $derived(form.errors);

	// Rows follow the session count as it changes; new rows take the default delivery
	$effect(() => {
		const n = d.sessionCount;
		const mode = d.delivery;
		// While the count is being typed (empty or 0) keep the rows already entered
		if (!(n >= 1)) return;
		d.sessions = resizeSessions(untrack(() => d.sessions), n, mode);
	});

	const setAll = (mode: SessionMode) => applyAllDelivery(d, mode);
	const setRow = (i: number, mode: SessionMode) => applyRowDelivery(d, i, mode);
	const flip = (m: SessionMode): SessionMode => (m === 'online' ? 'in-person' : 'online');

	const COLS = 'grid grid-cols-[28px_150px_110px_minmax(0,1fr)] items-start gap-3';
	const ERR = 'mt-1 text-[11px] text-status-absent-text';
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex items-center gap-3">
			<span class="text-xs text-text-muted">All sessions</span>
			<DeliveryToggle label="Delivery for all sessions" value={d.delivery} onchange={setAll} />
		</div>
		<p class="text-xs text-text-muted">
			{d.sessionCount || 0} × {d.sessionHours || 0} h = <span class="font-semibold text-text-primary">{(d.sessionCount || 0) * (d.sessionHours || 0)} training hours</span>
		</p>
	</div>

	{#if d.sessions.length}
		<div>
			<div class="{COLS} border-b border-border-default pb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted" aria-hidden="true">
				<span>#</span><span>Date</span><span>Start</span><span>Where</span>
			</div>
			<ol class="divide-y divide-border-default">
				{#each d.sessions as s, i (i)}
					{@const online = s.delivery.mode === 'online'}
					{@const err = e[`sessions.${i}.${online ? 'link' : 'venue'}`]}
					<li class="{COLS} py-3">
						<span class="pt-2.5 text-xs font-bold tabular-nums text-text-muted">{i + 1}</span>
						<div>
							<input type="date" class="{FIELD} w-full {e[`sessions.${i}.date`] ? 'border-status-absent-text' : ''}" aria-label="Session {i + 1} date" bind:value={s.date} />
							{#if e[`sessions.${i}.date`]}<p class={ERR}>{e[`sessions.${i}.date`]}</p>{/if}
						</div>
						<input type="time" class="{FIELD} w-full" aria-label="Session {i + 1} start" bind:value={s.start} />
						<div class="min-w-0">
							<div class="flex items-center gap-2">
								<!-- The row's delivery: one click switches in person / online for this session -->
								<button
									type="button"
									class="inline-flex h-10 w-[112px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary-soft px-3 text-xs font-semibold text-primary outline-none transition-colors hover:bg-primary/20 focus-visible:ring-3 focus-visible:ring-primary/25"
									aria-label="Session {i + 1}: {online ? 'online' : 'in person'}. Switch to {online ? 'in person' : 'online'}"
									title={online ? 'Online · click for in person' : 'In person · click for online'}
									onclick={() => setRow(i, flip(s.delivery.mode))}
								>
									{#if online}<Video class="h-3.5 w-3.5" />Online{:else}<MapPin class="h-3.5 w-3.5" />In person{/if}
								</button>
								{#if s.delivery.mode === 'online'}
									<input type="url" class="{FIELD} min-w-0 flex-1 {err ? 'border-status-absent-text' : ''}" placeholder="https://zoom.us/j/…" aria-label="Session {i + 1} meeting link" bind:value={s.delivery.link} />
								{:else}
									<input class="{FIELD} min-w-0 flex-1 {err ? 'border-status-absent-text' : ''}" placeholder="Room or address" aria-label="Session {i + 1} venue" bind:value={s.delivery.venue} />
								{/if}
								{#if s.overridden}
									<button type="button" class="shrink-0 rounded-md bg-inset px-2 py-1 text-[11px] font-semibold text-text-muted hover:text-primary" title="This session differs from All sessions. Click to follow All sessions." onclick={() => setRow(i, d.delivery)}>Own · reset</button>
								{/if}
							</div>
							{#if err}<p class="{ERR} pl-[120px]">{err}</p>{/if}
						</div>
					</li>
				{/each}
			</ol>
			<p class="border-t border-border-default pt-2 text-[11px] text-text-muted">Dates can stay empty in a draft. Click a session's In person / Online to switch just that session.</p>
		</div>
	{:else}
		<p class="text-sm text-text-muted">Set the number of sessions above.</p>
	{/if}
</div>
