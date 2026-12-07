<script lang="ts">
	import { replaceState } from '$app/navigation';
	import { fade } from 'svelte/transition';
	import { Button, Card, Stepper } from '$lib/components/ui';
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import DotRipple from '$lib/components/offboarding/DotRipple.svelte';
	import CaseSummary from '$lib/components/exit-desk/CaseSummary.svelte';
	import CaseWorkspace from '$lib/components/exit-desk/CaseWorkspace.svelte';
	import StepExit from '$lib/components/self-exit/form/StepExit.svelte';
	import StepReview from '$lib/components/self-exit/form/StepReview.svelte';
	import StepYou from '$lib/components/self-exit/form/StepYou.svelte';
	import SummaryPanel from '$lib/components/self-exit/form/SummaryPanel.svelte';
	import { SubmitTransition } from '$lib/components/self-exit/submitTransition.svelte';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { createResignationForm } from '$lib/data/self-exit/form.svelte';
	import { provideResignation } from '$lib/data/self-exit/formContext';
	import { paper } from '$lib/transitions';

	const BASE = '/offboarding-management/exit-desk';
	const STEPS = ['Employee', 'Exit', 'Review'];
	const COPY = [
		{ title: 'Choose the employee', sub: 'Pick who is resigning. Their details come from the employee master.' },
		{ title: 'Their exit', sub: 'The notice period decides the last working day, as it does for the employee.' },
		{ title: 'Review and submit', sub: 'Confirm the employee asked you to submit this on their behalf.' }
	];

	// The same three steps as the employee form, filled in by HR through a separate form
	const form = createResignationForm(true);
	provideResignation(form);
	const t = new SubmitTransition();

	let createdId = $state('');
	const created = $derived(createdId ? registry.byId(createdId) : null);
	const covered = $derived(t.animating && t.flood.current > 0.9);
	const inverted = $derived(t.animating && t.flood.current > 0.55);
	const last = STEPS.length - 1;

	function create() {
		return t.run(
			() => {
				const id = form.submitOnBehalf();
				if (id) createdId = id;
				return id;
			},
			// The address becomes the case link without leaving the page
			() => replaceState(`${BASE}?case=${createdId}`, {})
		);
	}
</script>

<svelte:head>
	<title>Create an exit — HRIS Enterprise</title>
</svelte:head>

{#if roleContext.role !== 'hr' && roleContext.role !== 'superadmin'}
	<div class="rounded-xl border border-border-default bg-surface p-8">
		<h1 class="text-lg font-bold text-text-primary">Create an exit is for HR</h1>
		<p class="mt-1 text-sm text-text-secondary">Use the Dev simulator (bottom right) to act as HR.</p>
	</div>
{:else}
	<div class="space-y-6">
		<Card
			variant="elevated"
			padding="none"
			class="relative z-10 min-h-[220px] overflow-hidden px-16 py-14 !shadow-[0_3px_12px_rgba(15,23,42,0.05)] transition-colors duration-500 {covered ? '!bg-primary' : ''}"
		>
			<DotRipple flood={t.animating ? t.flood.current : undefined} />
			<div class="relative z-10 max-w-4xl transition-colors duration-[400ms] {inverted ? 'text-white' : 'text-text-primary'}">
				{#if t.heroMode === 'form'}
					<div out:fade={{ duration: 200 }}>
						<a href={BASE} class="inline-flex items-center gap-1.5 text-xs font-semibold {inverted ? 'text-white/80' : 'text-text-muted hover:text-text-primary'}"><ArrowLeft class="h-3.5 w-3.5" /> Back to Exit Desk</a>
						<h1 class="mt-4 text-[clamp(1.5rem,3vw,2.5rem)] font-bold leading-tight">Create an exit</h1>
						<p class="mt-3 max-w-xl text-base {inverted ? 'text-white/90' : 'text-text-secondary'}">
							Submit a resignation for an employee who cannot do it themselves. It goes straight to HR acceptance.
						</p>
					</div>
				{:else if t.heroMode === 'result' && created}
					<div in:fade={{ duration: 300 }}>
						<h1 class="text-[clamp(1.5rem,3vw,2.5rem)] font-bold leading-tight">Exit created for {created.profile.fullName}</h1>
						<p class="mt-3 text-base {inverted ? 'text-white/90' : 'text-text-secondary'}">Reference {created.reference} · Waiting for HR acceptance</p>
					</div>
				{/if}
			</div>
		</Card>

		{#if t.showForm}
			<div out:paper={{ duration: 380, drift: 48 }} class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
				<section class="min-w-0 p-6 pt-12" aria-live="polite">
					<div class="mb-6"><SummaryPanel /></div>
					<Stepper steps={STEPS} current={form.step} reached={form.reached} title={COPY[form.step].title} subtitle={COPY[form.step].sub} onselect={(i) => form.goTo(i)} />

					<div class="mt-6 min-w-0">
						{#if form.step === 0}<StepYou />
						{:else if form.step === 1}<StepExit />
						{:else}<StepReview />{/if}
					</div>

					<div class="mt-8 flex items-center justify-between border-t border-border-default pt-5">
						<Button variant="outline" size="lg" disabled={form.step === 0 || t.busy} onclick={() => form.back()}>
							{#snippet leadingIcon()}<ArrowLeft class="h-4 w-4" />{/snippet}
							Back
						</Button>
						{#if form.step < last}
							<Button size="lg" onclick={() => form.next()}>
								Continue
								{#snippet trailingIcon()}<ArrowRight class="h-4 w-4" />{/snippet}
							</Button>
						{:else}
							<Button size="lg" disabled={t.busy} onclick={create}>Create exit</Button>
						{/if}
					</div>
				</section>
			</div>
		{/if}

		{#if t.showResult && created}
			<div in:paper={{ duration: 560, drift: 16 }} class="-mt-12 grid overflow-hidden rounded-b-xl bg-surface lg:grid-cols-[var(--desk-panel-w)_1fr]">
				<CaseSummary c={created} />
				<section class="min-w-0 p-6 pt-12" aria-label="Case"><CaseWorkspace c={created} today={registry.today} back={BASE} /></section>
			</div>
		{/if}
	</div>
{/if}
