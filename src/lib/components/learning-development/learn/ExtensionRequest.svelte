<!-- "Request more time" on a course (FR-3.4): a later finish date and a reason, one pending at a time -->
<script lang="ts">
	import { CalendarPlus } from '@lucide/svelte';
	import { Button, Modal } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { addCalendarDays, formatDate, todayIso } from '$lib/data/offboardingDates';
	import { requestStore } from '$lib/data/learning-development/requests/store.svelte';

	let { trainingId, personId, due }: { trainingId: string; personId: string; due?: string } = $props();

	const pending = $derived(requestStore.pendingFor('extend-batch', trainingId, personId));
	const min = $derived(addCalendarDays(due && due > todayIso() ? due : todayIso(), 1));
	let open = $state(false);
	let date = $state('');
	let reason = $state('');

	function send() {
		if (requestStore.requestExtension(trainingId, personId, date, reason)) open = false;
	}
</script>

{#if pending}
	<span class="text-xs text-text-muted">More time asked until {formatDate(pending.requestedDate)} · waiting for L&D</span>
{:else}
	<Button
		size="sm"
		variant="outline"
		onclick={() => {
			date = addCalendarDays(min, 13);
			reason = '';
			open = true;
		}}
	>
		{#snippet leadingIcon()}<CalendarPlus class="h-3.5 w-3.5" />{/snippet}
		Request more time
	</Button>
{/if}

<Modal {open} title="Request more time" subtitle={due ? `Now due ${formatDate(due)}` : 'No due date yet'} maxWidth="sm" reveal="dots" onclose={() => (open = false)}>
	<div class="space-y-4">
		<label class="block text-sm font-semibold text-text-primary">
			New finish date
			<input type="date" class="{FIELD} mt-1 w-full" {min} bind:value={date} />
		</label>
		<label class="block text-sm font-semibold text-text-primary">
			Reason
			<textarea class="{FIELD} mt-1 h-auto w-full py-2 font-normal" rows="3" placeholder="Why you need more time" bind:value={reason}></textarea>
		</label>
	</div>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (open = false)}>Cancel</Button>
		<GlowCta size="sm" disabled={!date || date < min || !reason.trim()} onclick={send}>Send request</GlowCta>
	{/snippet}
</Modal>
