<!-- Handover and clearance form (FR-CLR-09): opens in the last three working days, signed and submitted by the employee -->
<script lang="ts">
	import { Button, ConsentField } from '$lib/components/ui';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { autoPersist } from '$lib/data/self-exit/persist.svelte';
	import { clearanceFormRecipient, handoverSections, isFilled, validateHandover } from '$lib/data/self-exit/handover';
	import type { HandoverValue } from '$lib/data/self-exit/types';
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';
	import { EDGE_BOX } from '../shared/edge';
	import Section from '../shared/Section.svelte';
	import StatusMark from '../shared/StatusMark.svelte';
	import HandoverField from './HandoverField.svelte';

	/** readonly (Overview): status only; the form itself is worked on the Progress tab */
	let { readonly = false }: { readonly?: boolean } = $props();
	const req = $derived(x.current!);
	const h = $derived(req.handover);
	const win = $derived(x.window!);
	const sections = $derived(handoverSections(req.route, req.profile.managementGrade));
	const done = $derived(win.state === 'done');
	let errors = $state<Record<string, string>>({});
	// Testing aid: the first submit shows errors, the second goes through
	let warned = false;

	const required = $derived(sections.flatMap((sec) => sec.fields.filter((f) => f.required)));
	const filled = $derived(required.filter((f) => isFilled(h.draft[f.id])).length);
	const stateText = $derived(
		win.state === 'before' ? `Opens ${formatDate(win.opensOn)}` : win.state === 'overdue' ? `Overdue, was due ${formatDate(win.dueOn)}` : `Submit by ${formatDate(win.dueOn)}`
	);

	autoPersist(() => req.handover, () => x.persist());

	function submit() {
		errors = validateHandover(h, req.route, req.profile.managementGrade, req.profile.fullName);
		if (Object.keys(errors).length && !warned) {
			warned = true;
			return;
		}
		x.submitHandover();
	}

	const setter = (id: string) => (v: HandoverValue) => {
		h.draft[id] = v;
		delete errors[id];
	};
</script>

<div id="handover" class="scroll-mt-6">
	<Section title="Handover and clearance form" sub={done ? undefined : 'Your last three working days. Your draft is saved as you type.'}>
		{#if done}
			<div class="space-y-2 bg-surface px-6 py-5 {EDGE_BOX}">
				<p class="flex items-center gap-1.5 text-sm font-semibold text-status-present-text"><StatusMark status="confirmed" />Submitted to {clearanceFormRecipient(req.route)}</p>
				<p class="text-xs text-text-secondary">Signed {formatDateTime(h.submittedAt)} by {req.profile.fullName}.</p>
				<p class="flex items-center gap-1.5 text-xs text-text-secondary">
					<StatusMark status={h.successorAck ? 'confirmed' : 'estimate'} />
					{h.successorAck ? `${h.successorAck.name} acknowledged on ${formatDate(h.successorAck.at)}` : 'Waiting for your successor to acknowledge'}
				</p>
			</div>
		{:else if readonly}
			<div class="flex flex-wrap items-center justify-between gap-3 bg-inset px-6 py-4 {EDGE_BOX}">
				<div>
					<p class="text-sm font-bold {win.state === 'overdue' ? 'text-status-absent-text' : 'text-text-primary'}">{stateText}</p>
					<p class="text-xs text-text-secondary">{required.length - filled} of {required.length} required fields left. Fill it in on the Progress tab.</p>
				</div>
				<a href="?tab=progress" class="text-xs font-semibold text-primary hover:underline">Open in Progress</a>
			</div>
		{:else}
			<div class="overflow-hidden bg-surface {EDGE_BOX}">
				<!-- Status strip -->
				<div class="flex flex-wrap items-center justify-between gap-3 bg-inset px-6 py-4">
					<div>
						<p class="text-sm font-bold {win.state === 'overdue' ? 'text-status-absent-text' : 'text-text-primary'}">{stateText}</p>
						<p class="text-xs text-text-secondary">{required.length - filled} of {required.length} required fields left</p>
					</div>
					<div class="h-1.5 w-40 overflow-hidden bg-primary/15" role="img" aria-label="{filled} of {required.length} required fields done">
						<div class="h-full bg-primary transition-all duration-500" style="width: {required.length ? (filled / required.length) * 100 : 0}%"></div>
					</div>
				</div>

				<!-- Sections side by side; an odd last section spans both columns -->
				<div class="grid gap-px border-y border-border-default bg-border-default md:grid-cols-2">
					{#each sections as section, i (section.id)}
						<div class="space-y-4 bg-surface px-6 py-5 {sections.length % 2 === 1 && i === sections.length - 1 ? 'md:col-span-2' : ''}">
							<div class="flex items-start gap-3">
								<span class="text-3xl font-extrabold leading-none text-text-muted/40">{String(i + 1).padStart(2, '0')}</span>
								<div>
									<h4 class="text-sm font-bold text-text-primary">{section.title}</h4>
									{#if section.note}<p class="mt-0.5 text-xs text-text-muted">{section.note}</p>{/if}
								</div>
							</div>
							<div class="grid gap-4 {sections.length % 2 === 1 && i === sections.length - 1 ? 'lg:grid-cols-2' : ''}">
								{#each section.fields as f (f.id)}
									<HandoverField field={f} value={h.draft[f.id]} onchange={setter(f.id)} error={errors[f.id]} disabled={req.closed} />
								{/each}
							</div>
						</div>
					{/each}
				</div>

				<!-- Sign-off -->
				<div class="grid items-end gap-5 px-6 py-5 md:grid-cols-[1fr_auto]">
					{#if win.state === 'before'}
						<p class="text-xs text-text-muted">You can sign and submit from {formatDate(win.opensOn)}. Until then you can keep editing.</p>
					{:else}
						<ConsentField
							expectedName={req.profile.fullName}
							bind:typedName={h.signedName}
							bind:consent={h.consent}
							statement="I confirm the handover is complete and I sign my clearance form."
							nameError={errors.signedName}
							consentError={errors.consent}
						/>
						<Button size="lg" disabled={req.closed} onclick={submit}>Sign and submit to {clearanceFormRecipient(req.route)}</Button>
					{/if}
				</div>
			</div>
		{/if}
	</Section>
</div>
