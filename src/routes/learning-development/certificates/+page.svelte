<!-- Certificates (ld-certificates): Pending, Issued, Reports, Templates and Verify as Learn-style tabs flush under the hero, as on
	 Enrollment, with edge-to-edge tables. Certificates whose details were changed show as an alert above the tab's content. -->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { BarChart3, Clock, LayoutTemplate, ShieldCheck, Award } from '@lucide/svelte';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import CertificateView from '$lib/components/learning-development/certificates/CertificateView.svelte';
	import IssuedTab from '$lib/components/learning-development/certificates/IssuedTab.svelte';
	import PendingTab from '$lib/components/learning-development/certificates/PendingTab.svelte';
	import ReportsTab from '$lib/components/learning-development/certificates/ReportsTab.svelte';
	import TemplatesTab from '$lib/components/learning-development/certificates/TemplatesTab.svelte';
	import VerifyTab from '$lib/components/learning-development/certificates/VerifyTab.svelte';
	import '$lib/components/learning-development/overview/viz.css';
	import { certificateStore as certs } from '$lib/data/learning-development/certificates/store.svelte';

	const BASE = '/learning-development/certificates';
	const TABS = [
		{ id: 'pending', label: 'Pending', icon: Clock },
		{ id: 'issued', label: 'Issued', icon: Award },
		{ id: 'reports', label: 'Reports', icon: BarChart3 },
		{ id: 'templates', label: 'Templates', icon: LayoutTemplate },
		{ id: 'verify', label: 'Verify', icon: ShieldCheck }
	] as const;

	// Completions since the last visit become certificates
	onMount(() => certs.ensure());

	const certId = $derived(page.url.searchParams.get('cert'));
	const selected = $derived(certId ? certs.byId(certId) : undefined);
	const tab = $derived(certId ? 'issued' : (TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'pending'));

	const pending = $derived(certs.certs.filter((c) => c.status === 'pending'));
	const altered = $derived(certs.certs.filter((c) => (c.status === 'issued' || c.status === 'revoked') && !certs.intact(c)));
	const events = (t: string) => certs.events.filter((e) => e.type === t).length;
	// Release all, on the Pending tab: confirmed in place (a browser confirm can be blocked)
	let releasing = $state(false);
	function releaseAll() {
		certs.releaseAll(pending.map((c) => c.id));
		releasing = false;
	}
	const count = (id: string) => (id === 'pending' ? pending.length : id === 'issued' ? certs.certs.filter((c) => c.status === 'issued' || c.status === 'revoked').length : null);
</script>

<svelte:head>
	<title>{selected ? `${selected.number} · Certificates` : 'Certificates'} — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero
		title="Certificates"
		eyebrow="Learning &amp; Development · Manage"
		sub="Release certificates waiting for review, look one up, or check it is genuine."
		stats={[
			{ label: 'Need you', value: pending.length, tone: pending.length ? 'late' : 'plain' },
			{ label: 'Issued', value: certs.certs.filter((c) => c.status === 'issued').length },
			{ label: 'Revoked', value: certs.certs.filter((c) => c.status === 'revoked').length },
			{ label: 'Verified', value: events('verified') },
			{ label: 'Downloads', value: events('downloaded') }
		]}
	/>

	<div class="viz -mt-12 overflow-hidden rounded-b-xl bg-surface">
		<section class="min-w-0 p-6 pt-6" aria-label="Certificates" data-guide="page-main">
			<!-- Main tabs in the Learn style, flush under the hero -->
			<nav class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" aria-label="Views">
				{#each TABS as t (t.id)}
					{@const n = count(t.id)}
					<a href="{BASE}?tab={t.id}" aria-current={tab === t.id ? 'page' : undefined} class={mainTab(tab === t.id)}>
						<t.icon class="mr-1 h-4 w-4" />{t.label}{#if n !== null} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === t.id)}>{n}</span>{/if}
					</a>
				{/each}
				{#if tab === 'pending' && !certId && pending.length}
					<!-- Full height of the tab row, flush right, square -->
					{#if releasing}
						<span class="ml-auto flex items-stretch">
							<span class="flex items-center px-4 text-xs text-text-secondary">Release all {pending.length}?</span>
							<button type="button" class="inline-flex h-14 items-center bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90" onclick={releaseAll}>Yes, release</button>
							<button type="button" class="inline-flex h-14 items-center border-l border-border-default px-5 text-sm font-semibold text-text-secondary transition-colors hover:bg-inset" onclick={() => (releasing = false)}>Cancel</button>
						</span>
					{:else}
						<button type="button" class="ml-auto inline-flex h-14 items-center bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90" onclick={() => (releasing = true)}>Release all</button>
					{/if}
				{/if}
			</nav>

			{#each altered as c (c.id)}
				<a href="{BASE}?tab=issued&cert={c.id}" class="-mx-6 flex items-center gap-2 border-b border-status-absent-text/20 bg-status-absent-bg px-6 py-2.5 text-sm font-medium text-status-absent-text hover:underline">Altered · {c.number}: its details no longer match its verification code. Open it</a>
			{/each}

			<div class="mt-6">
				{#if certId}
					{#if selected && (selected.status === 'issued' || selected.status === 'revoked')}
						<CertificateView c={selected} back="{BASE}?tab=issued" />
					{:else}
						<p class="text-sm font-semibold text-text-primary">Certificate not found.</p>
						<a href="{BASE}?tab=issued" class="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Back to the register</a>
					{/if}
				{:else if tab === 'pending'}<PendingTab />
				{:else if tab === 'issued'}<IssuedTab base={BASE} />
				{:else if tab === 'reports'}<ReportsTab base={BASE} />
				{:else if tab === 'templates'}<TemplatesTab />
				{:else}<VerifyTab base={BASE} />{/if}
			</div>
		</section>
	</div>
</div>
