<!-- Print-ready certificate (?id=): full A4 landscape, records the download, opens the print dialog (save as PDF there) -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { Printer } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import CertificateArt from '$lib/components/learning-development/certificates/CertificateArt.svelte';
	import { certificateStore as certs } from '$lib/data/learning-development/certificates/store.svelte';
	import { ldRole } from '$lib/data/learning-development/role.svelte';

	const id = page.url.searchParams.get('id') ?? '';
	const c = $derived(certs.byId(id));
	// Admins and trainers print any issued or revoked certificate; an employee only their own issued one
	const printable = $derived(!!c && (ldRole.role === 'employee' ? c.employeeId === ldRole.personId && c.status === 'issued' : c.status === 'issued' || c.status === 'revoked'));

	onMount(() => {
		certs.ensure();
		if (!printable) return;
		certs.download(id);
		// Let the certificate paint before the dialog opens
		setTimeout(() => window.print(), 300);
	});
</script>

<svelte:head>
	<title>{c?.number ?? 'Certificate'} — HRIS Enterprise</title>
</svelte:head>

{#if printable && c}
	<div class="no-print mb-4 flex items-center justify-between gap-3">
		<p class="text-sm text-text-secondary">Choose "Save as PDF" in the print dialog to keep a copy.</p>
		<Button size="sm" onclick={() => window.print()}>
			{#snippet leadingIcon()}<Printer class="h-3.5 w-3.5" />{/snippet}
			Print again
		</Button>
	</div>
	<div class="print-area overflow-x-auto">
		<div class="mx-auto w-fit shadow-[0_10px_30px_rgba(15,23,42,0.12)]"><CertificateArt {c} /></div>
	</div>
{:else}
	<p class="text-sm font-semibold text-text-primary">This certificate cannot be printed.</p>
{/if}

<style>
	@media print {
		@page {
			size: A4 landscape;
			margin: 0;
		}
		/* Only the certificate prints: hide the app around it */
		:global(body *) {
			visibility: hidden;
		}
		.print-area,
		.print-area :global(*) {
			visibility: visible;
		}
		.print-area {
			position: fixed;
			inset: 0;
			overflow: visible;
		}
		.print-area > div {
			box-shadow: none;
			margin: 0;
		}
		:global(.cert) {
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
	}
</style>
