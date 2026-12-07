<!-- One certificate (?cert=): the certificate itself, its details and tamper check, its history, and the actions its status allows -->
<script lang="ts">
	import { ArrowLeft, Download, RefreshCw, ShieldCheck, ShieldAlert, Ban } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { certificateStore as certs } from '$lib/data/learning-development/certificates/store.svelte';
	import { CERT_STATUS_LABEL, DESIGNS, EVENT_LABEL, type Certificate } from '$lib/data/learning-development/certificates/types';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import CertificateArt from './CertificateArt.svelte';
	import ReasonModal from './ReasonModal.svelte';

	let { c, back }: { c: Certificate; back: string } = $props();

	const e = $derived(employeeById(c.employeeId));
	const t = $derived(store.byId(c.trainingId));
	const intact = $derived(certs.intact(c));
	const history = $derived(certs.events.filter((x) => x.certificateId === c.id).reverse());
	let revoking = $state(false);

	const facts = $derived<[string, string][]>([
		['Learner', `${e?.name ?? c.employeeId} · ${c.employeeId}`],
		['Training', t?.title ?? '—'],
		['Completed', formatDate(c.completedAt)],
		['Issued', c.issuedAt ? formatDate(c.issuedAt) : '—'],
		['Design', DESIGNS.find((d) => d.id === c.design)?.label ?? c.design],
		['Verification code', c.code ?? '—']
	]);

	function reissue() {
		if (confirm(`Reissue ${c.number}? It gets a new number; the old one will verify as replaced.`)) certs.reissue(c.id);
	}
</script>

<div class="space-y-8">
	<a href={back} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />All certificates</a>

	<div class="flex flex-wrap items-start justify-between gap-4">
		<div>
			<div class="flex flex-wrap items-center gap-2">
				<h2 class="font-mono text-lg font-bold text-text-primary">{c.number}</h2>
				<span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {c.status === 'issued' ? 'bg-status-present-bg text-status-present-text' : 'bg-status-absent-bg text-status-absent-text'}">{CERT_STATUS_LABEL[c.status]}</span>
			</div>
			<p class="mt-0.5 text-xs text-text-muted">{c.replaced.length ? `Replaces ${c.replaced.join(', ')}` : 'First issue'}{c.reason ? ` · ${c.reason}` : ''}</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button variant="outline" size="sm" onclick={() => window.open(`/learning-development/certificates/print?id=${c.id}`, '_blank')}>
				{#snippet leadingIcon()}<Download class="h-3.5 w-3.5" />{/snippet}
				Download
			</Button>
			<Button variant="outline" size="sm" onclick={reissue}>
				{#snippet leadingIcon()}<RefreshCw class="h-3.5 w-3.5" />{/snippet}
				Reissue
			</Button>
			{#if c.status === 'issued'}
				<Button variant="danger" size="sm" onclick={() => (revoking = true)}>
					{#snippet leadingIcon()}<Ban class="h-3.5 w-3.5" />{/snippet}
					Revoke
				</Button>
			{/if}
		</div>
	</div>

	<!-- The certificate as issued -->
	<div class="overflow-x-auto rounded-xl border border-border-default bg-inset p-4">
		<div class="mx-auto w-fit shadow-[0_10px_30px_rgba(15,23,42,0.12)]"><CertificateArt {c} scale={0.6} /></div>
	</div>

	<div class="grid gap-8 xl:grid-cols-[1fr_320px]">
		<section>
			<h3 class="mb-3 text-sm font-bold text-text-primary">Details</h3>
			<CellGrid as="dl" cols="sm:grid-cols-2 xl:grid-cols-3">
				{#each facts as [label, value] (label)}
					<div class="bg-surface p-4">
						<dt class="text-xs text-text-muted">{label}</dt>
						<dd class="mt-0.5 text-sm font-semibold text-text-primary {label === 'Verification code' ? 'font-mono' : ''}">{value}</dd>
					</div>
				{/each}
			</CellGrid>
			<p class="mt-3 flex items-center gap-2 text-xs font-semibold {intact ? 'text-status-present-text' : 'text-status-absent-text'}">
				{#if intact}<ShieldCheck class="h-4 w-4" /> Details match the verification code{:else}<ShieldAlert class="h-4 w-4" /> Details no longer match the code (altered){/if}
			</p>
		</section>

		<section>
			<h3 class="mb-3 text-sm font-bold text-text-primary">History</h3>
			<ol class="relative space-y-3 border-l-2 border-border-default pl-5">
				{#each history as h (h.id)}
					<li class="relative">
						<span class="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-surface bg-primary"></span>
						<p class="text-xs font-semibold text-text-muted">{formatDateTime(h.at)} · {h.by}</p>
						<p class="text-sm text-text-primary">{EVENT_LABEL[h.type]}{h.note ? ` · ${h.note}` : ''}</p>
					</li>
				{:else}
					<li class="text-xs text-text-muted">No events yet.</li>
				{/each}
			</ol>
		</section>
	</div>
</div>

{#if revoking}
	<ReasonModal title="Revoke {c.number}" subtitle="It will verify as revoked and print with a watermark." action="Revoke" onconfirm={(reason) => certs.revoke(c.id, reason)} onclose={() => (revoking = false)} />
{/if}
