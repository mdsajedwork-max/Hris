<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto, replaceState } from '$app/navigation';
	import { fade } from 'svelte/transition';
	import { Button, Card, Stepper } from '$lib/components/ui';
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import DotRipple from '$lib/components/offboarding/DotRipple.svelte';
	import SummaryPanel from '$lib/components/self-exit/form/SummaryPanel.svelte';
	import StepYou from '$lib/components/self-exit/form/StepYou.svelte';
	import StepExit from '$lib/components/self-exit/form/StepExit.svelte';
	import StepReview from '$lib/components/self-exit/form/StepReview.svelte';
	import TrackerHeroContent from '$lib/components/self-exit/tracker/TrackerHeroContent.svelte';
	import TrackerBody from '$lib/components/self-exit/tracker/TrackerBody.svelte';
	import { SubmitTransition, sleep } from '$lib/components/self-exit/submitTransition.svelte';
	import { paper } from '$lib/transitions';
	import { resignation as r, STEP_LABELS } from '$lib/data/self-exit/form.svelte';
	import { exitRequest } from '$lib/data/self-exit/request.svelte';

	const COPY = [
		{ title: 'Confirm your details', sub: 'Pulled from your profile. Just check they are right.' },
		{ title: 'Your exit', sub: 'Your notice period decides your last working day.' },
		{ title: 'Review and sign', sub: 'One last look, then sign to submit.' }
	];

	const OVERVIEW = '/offboarding-management/self-exit-process';
	const APPLY = '/offboarding-management/self-exit-process/apply';

	onMount(() => {
		exitRequest.load();
		// An existing request is followed in the tracker; the form only reopens to fix a returned one
		if (exitRequest.current && !r.editMode) goto(OVERVIEW);
		else if (!exitRequest.current) r.restoreDraft();
	});

	const locked = $derived(r.editMode ? !r.editMode.steps.includes(r.step) : false);
	const note = $derived(r.editMode?.notes[r.step]);
	const last = STEP_LABELS.length - 1;

	// --- Submit handover: the hero stays, the form leaves, the tracker unrolls in place (shared with HR) ---
	const t = new SubmitTransition();
	let announce = $state('');
	const covered = $derived(t.animating && t.flood.current > 0.9);
	const settled = $derived(exitRequest.success && !t.animating);
	const inverted = $derived(settled || (t.animating && t.flood.current > 0.55));

	// After the handover, reaching the Accounts stage floods the hero green with the same sweep
	let greenRun = $state(false);
	let wasSuccess = exitRequest.success;
	$effect(() => {
		const now = exitRequest.success;
		if (now && !wasSuccess && !t.busy && t.heroMode === 'result') celebrateAccounts();
		wasSuccess = now;
	});
	async function celebrateAccounts() {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		greenRun = true;
		t.animating = true;
		await t.flood.set(1);
		await sleep(500);
		t.animating = false;
		await t.flood.set(0, { duration: 0 });
		greenRun = false;
	}

	function finish() {
		// Reload shows the tracker and Back leaves the flow
		replaceState(OVERVIEW, {});
		announce = 'Your request has been submitted';
		tick().then(() => document.getElementById('tracker-heading')?.focus({ preventScroll: true }));
	}

	const submit = () => t.run(() => r.submit(), finish);

	// Update request while on this page after a submit: reopen the form in place
	function reopenForm() {
		const fix = exitRequest.openFixes[0];
		if (!fix) return;
		r.startEdit(fix);
		t.reopen();
		replaceState(APPLY, {});
	}
</script>

<svelte:head>
	<title>Submit resignation — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header: same card language as the overview hero; it persists through the handover -->
	<Card
		variant="elevated"
		padding="none"
		class="relative z-10 overflow-hidden !rounded-b-none px-12 py-8 !shadow-[0_3px_12px_rgba(15,23,42,0.05)] transition-colors duration-500
			{settled || (covered && greenRun) ? '!bg-[#059669]' : covered ? '!bg-primary' : ''}"
	>
		<DotRipple flood={t.animating ? t.flood.current : undefined} cover={settled} tint={greenRun ? '5, 150, 105' : undefined} />
		<p class="sr-only" role="status">{announce}</p>
		<div class="relative z-10 max-w-4xl transition-colors duration-[400ms] {inverted ? 'text-white' : 'text-text-primary'}">
			{#if t.heroMode === 'form'}
				<div out:fade={{ duration: 200 }}>
					<h1 class="text-[clamp(1.5rem,2.4vw,2.25rem)] font-bold leading-tight">Submit your resignation</h1>
					<p class="mt-2 max-w-xl text-sm {inverted ? 'text-white/90' : 'text-text-secondary'}">
						Three short steps. Your progress is saved, and nothing is final until you sign on the last one.
					</p>
				</div>
			{:else if t.heroMode === 'result'}
				<div in:fade={{ duration: 300 }}>
					<TrackerHeroContent {inverted} />
				</div>
			{/if}
		</div>
	</Card>

	{#if t.showForm}
		<div
			out:paper={{ duration: 380, drift: 48 }}
			class="-mt-12 overflow-hidden rounded-b-xl bg-surface"
		>
			<section class="min-w-0 p-6 pt-6" aria-live="polite">
								<div class="mb-5"><SummaryPanel class="!border-t-0" /></div>

				<Stepper
					steps={STEP_LABELS}
					current={r.step}
					reached={r.reached}
					title={COPY[r.step].title}
					subtitle={COPY[r.step].sub}
					onselect={(i) => r.goTo(i)}
				/>

				{#if note}
					<div class="mt-5 border-l-2 border-status-late py-1 pl-4">
						<p class="text-xs font-semibold text-status-late-text">Asked of you</p>
						<p class="mt-0.5 text-sm text-text-primary">{note}</p>
					</div>
				{:else if locked}
					<p class="mt-5 border-l-2 border-border-default py-1 pl-4 text-xs text-text-muted">This step is locked while you fix your request. You can still review it.</p>
				{/if}

				<fieldset disabled={locked} class="m-0 mt-4 min-w-0 border-0 p-0 {locked ? 'opacity-70' : ''}">
					{#if r.step === 0}<StepYou />
					{:else if r.step === 1}<StepExit />
					{:else}<StepReview />{/if}
				</fieldset>

				<div class="mt-6 flex items-center justify-between border-t border-border-default pt-4">
					<Button variant="outline" disabled={t.busy} onclick={() => r.step === 0 ? goto(OVERVIEW) : r.back()}>
						{#snippet leadingIcon()}<ArrowLeft class="h-4 w-4" />{/snippet}
						Back
					</Button>
					{#if r.step < last}
						<Button onclick={() => r.next()}>
							Continue
							{#snippet trailingIcon()}<ArrowRight class="h-4 w-4" />{/snippet}
						</Button>
					{:else}
						<Button disabled={t.busy} onclick={submit}>{r.editMode ? 'Resubmit request' : 'Submit resignation'}</Button>
					{/if}
				</div>
			</section>
		</div>
	{/if}

	{#if t.showResult}
		<div in:paper={{ duration: 560, drift: 16 }} class="-mt-12">
			<TrackerBody onupdate={reopenForm} />
		</div>
	{/if}
</div>
