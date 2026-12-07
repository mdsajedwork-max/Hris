<!-- FRD step 5: read the employee's handover and sign that you have received it -->
<script lang="ts">
	import { Button, ConsentField } from '$lib/components/ui';
	import { acknowledge } from '$lib/data/exit-cases/supervisorActions';
	import { SUPERVISOR_NAME } from '$lib/data/exit-cases/roles';
	import { handoverSections, isFilled } from '$lib/data/self-exit/handover';
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';
	import type { ExitRequest, HandoverValue } from '$lib/data/self-exit/types';
	import StatusMark from '$lib/components/self-exit/shared/StatusMark.svelte';

	let { c }: { c: ExitRequest } = $props();

	let typed = $state('');
	let agreed = $state(false);
	let errors = $state<{ signedName?: string; consent?: string }>({});
	const h = $derived(c.handover);
	const sections = $derived(handoverSections(c.route, c.profile.managementGrade));

	function show(v: HandoverValue | undefined): string {
		if (!isFilled(v)) return 'Not provided';
		if (typeof v === 'string') return v;
		if (Array.isArray(v)) return v.filter((r) => r.text.trim()).map((r) => (r.extra ? `${r.text} (${r.extra})` : r.text)).join(', ');
		return (v as { name: string }).name;
	}

	function sign() {
		errors = {
			signedName: typed.trim().toLowerCase() === SUPERVISOR_NAME.toLowerCase() ? undefined : 'Type your full name exactly as shown.',
			consent: agreed ? undefined : 'Please confirm to sign.'
		};
		if (!errors.signedName && !errors.consent) acknowledge(c.ownerId);
	}
</script>

{#if c.exitType === 'Death'}
	<p class="text-sm text-text-muted">Handover is waived for a death case. HR handles the nominee's documents.</p>
{:else if !c.accepted}
	<p class="text-sm text-text-muted">The handover opens after HR accepts the resignation.</p>
{:else if !h.submittedAt}
	<p class="text-sm text-text-muted">{c.profile.fullName} has not submitted the handover yet. It is due in their last three working days, by {formatDate(c.lastDay)}.</p>
{:else}
	<div class="space-y-5">
		<div class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default md:grid-cols-2">
			{#each sections as s (s.id)}
				<div class="space-y-3 bg-surface p-5">
					<h4 class="text-sm font-bold text-text-primary">{s.title}</h4>
					{#each s.fields as f (f.id)}
						<div>
							<p class="text-xs text-text-muted">{f.label}</p>
							<p class="text-sm text-text-primary">{show(h.draft[f.id])}</p>
						</div>
					{/each}
				</div>
			{/each}
		</div>
		<p class="text-xs text-text-muted">Signed by {c.profile.fullName} on {formatDateTime(h.submittedAt)}.</p>

		{#if h.supervisorAck}
			<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text"><StatusMark status="confirmed" />Acknowledged by {h.supervisorAck.name} on {formatDate(h.supervisorAck.at)}</p>
		{:else}
			<ConsentField expectedName={SUPERVISOR_NAME} bind:typedName={typed} bind:consent={agreed} statement="I have received this handover and the information is complete." nameError={errors.signedName} consentError={errors.consent} />
			<Button size="lg" onclick={sign}>Sign and acknowledge</Button>
		{/if}
	</div>
{/if}
