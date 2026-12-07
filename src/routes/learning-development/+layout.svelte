<!-- Every L&D screen: loads the training catalogue and the acting role first, gates by panel and role (design D2), and adds the dev simulator -->
<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { LD_ROLE_LABEL } from '$lib/data/learning-development/role.svelte';
	import { canOpen } from '$lib/data/learning-development/menu';
	import LdDevSimulator from '$lib/components/learning-development/LdDevSimulator.svelte';
	import GuideOverlay from '$lib/components/learning-development/guide/GuideOverlay.svelte';
	import { guide } from '$lib/data/learning-development/guide/guide.svelte';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { libraryStore } from '$lib/data/learning-development/library/store.svelte';
	import { attendanceStore } from '$lib/data/learning-development/attendance/store.svelte';
	import { requestStore } from '$lib/data/learning-development/requests/store.svelte';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { certificateStore } from '$lib/data/learning-development/certificates/store.svelte';
	import { engagementStore } from '$lib/data/learning-development/engagement/store.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { accessStore } from '$lib/data/learning-development/tna/access.svelte';
	import { assignmentStore } from '$lib/data/learning-development/assignments/store.svelte';
	import { applyDemo } from '$lib/data/learning-development/demo.svelte';

	let { children }: { children: Snippet } = $props();
	const RESET_ON_RELOAD = true;

	onMount(() => {
		ldRole.load();
		trainingStore.load();
		ldRole.ensurePerson();
		libraryStore.load();
		attendanceStore.load();
		engagementStore.load();
		// After the catalogue: every enrollment gets a progress record
		progressStore.ensure();
		// ponytail: testing aid while lesson checks are being tried out: in dev, a page reload starts the acting learner's
		// e-learning courses over (progress and assignment submissions). Set RESET_ON_RELOAD to false to keep progress.
		if (import.meta.env.DEV && RESET_ON_RELOAD) {
			assignmentStore.clearPerson(ldRole.personId);
			progressStore.resetPerson(ldRole.personId);
		}
		// After progress: completions on certificate trainings get their certificates
		certificateStore.ensure();
		// Employee input: RSVPs, enrollment and extension requests (sample ones simulated, plus what learners send)
		requestStore.ensure();
		// After the catalogue, levels and progress: TNA cycles and MDPs (ld-tna-cycle-mdp)
		cycleStore.ensure();
		// Who is an HR admin and for which businesses (ld-tna-roles-scope)
		accessStore.ensure();
		// Assignment submissions (ld-lesson-types-followups)
		assignmentStore.ensure();
		// The demo guide plays by itself on the first visit (ld-demo-guide), once the page has drawn
		guide.load();
		ready = true;
		if (!guide.seen() && !page.url.searchParams.has('demo')) setTimeout(() => guide.start(), 400);
	});

	// Mind-map demo states (ld-map-demo-states): `?demo=<id>` seeds that state once the stores (and the reset above) are in
	let ready = $state(false);
	let lastDemo = '';
	$effect(() => {
		const id = page.url.searchParams.get('demo') ?? '';
		if (!ready || !id || id === lastDemo) return;
		lastDemo = id;
		applyDemo(id);
	});
</script>

{#if trainingStore.ready}
	{#if !canOpen(ldRole.role, page.url.pathname)}
		<div class="rounded-xl border border-border-default bg-surface p-8">
			<h1 class="text-lg font-bold text-text-primary">This page is not part of your L&D access</h1>
			<p class="mt-1 text-sm text-text-secondary">
				You are acting as {LD_ROLE_LABEL[ldRole.role]}. Your own learning is in
				<a href="/learning-development/learn" class="font-semibold text-primary hover:underline">Learn</a>. Use the Dev simulator (bottom right) to switch role.
			</p>
		</div>
	{:else}
		{@render children()}
	{/if}
{/if}

<LdDevSimulator />
<GuideOverlay />
