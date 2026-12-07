<!-- The cycle-open banner on the Learn pages (ld-tna-admin-notices; doc §8): while the person can still submit, "<period> TNA is open
	 until <date>", urgent in the last week as a countdown. Dismissed for the rest of the day. Not shown on My MDP itself. -->
<script lang="ts">
	import { page } from '$app/state';
	import { X } from '@lucide/svelte';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { groupStore } from '$lib/data/learning-development/tna/groups.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { eligibleFor } from '$lib/data/learning-development/tna/cycle';
	import { cycleBanner } from '$lib/data/learning-development/tna/notices';
	import { whoOf } from '$lib/data/learning-development/training/seenBy';
	import { readJson, writeJson } from '$lib/data/self-exit/storage';
	import { todayIso } from '$lib/data/offboardingDates';

	const KEY = 'ld-tna-banner-dismissed';
	const today = todayIso();
	let dismissed = $state(readJson<string>(KEY) === today);

	const banner = $derived.by(() => {
		const c = cycleStore.published;
		const p = ldRole.person;
		if (!cycleStore.ready || !groupStore.ready || !c || !p) return null;
		const ok = eligibleFor(c, p, whoOf(p.id, groupStore.levelAssignment, groupStore.clusterAssignment).level);
		return cycleBanner(c, cycleStore.mdpOf(c.id, p.id), ok, today);
	});
	const onMdp = $derived(page.url.pathname.startsWith('/learning-development/learn/mdp'));

	function dismiss() {
		dismissed = true;
		writeJson(KEY, today);
	}
</script>

{#if banner && !dismissed && !onMdp}
	<!-- Edge to edge across the page (cancels the 18px page padding), square; green (amber in the last week) with a faint dot matrix -->
	<div data-guide="tna-banner" class="tna-banner relative -mx-[18px] -mt-[18px] mb-[18px] flex items-center gap-3 overflow-hidden px-[18px] py-3 text-sm text-white {banner.urgent ? 'bg-status-late-text' : 'bg-status-present-text'}" role="status">
		<span class="relative min-w-0 flex-1 truncate font-semibold">{banner.text}</span>
		<a href="/learning-development/learn/mdp" class="relative shrink-0 rounded-md bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25">Open My MDP</a>
		<button type="button" class="relative flex size-7 shrink-0 items-center justify-center rounded-lg text-white opacity-80 transition hover:bg-white/15 hover:opacity-100" aria-label="Dismiss for today" title="Dismiss for today" onclick={dismiss}><X class="h-4 w-4" /></button>
	</div>
{/if}

<style>
	/* Faint white dot matrix, strongest on the right and fading out to the left */
	.tna-banner::before {
		content: '';
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1.5px);
		background-size: 10px 10px;
		mask-image: linear-gradient(to left, black, transparent 70%);
		pointer-events: none;
	}
</style>
