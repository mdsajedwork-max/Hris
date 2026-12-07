<!-- §6 tamper-evident check: look up a number, an old number or a code, and say whether it is genuine -->
<script lang="ts">
	import { ShieldAlert, ShieldCheck, ShieldQuestion, ShieldX } from '@lucide/svelte';
	import { Button, Input } from '$lib/components/ui';
	import { formatDate } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import type { Verdict } from '$lib/data/learning-development/certificates/rules';
	import { certificateStore as certs } from '$lib/data/learning-development/certificates/store.svelte';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';

	let { base }: { base: string } = $props();

	let query = $state('');
	let result = $state<Verdict | null>(null);
	let asked = $state('');

	function check(e: SubmitEvent) {
		e.preventDefault();
		asked = query.trim().toUpperCase();
		result = certs.verify(query);
	}

	const who = (id: string) => employeeById(id)?.name ?? id;
	const what = (id: string) => store.byId(id)?.title ?? 'a training';
</script>

<div class="max-w-2xl space-y-6">
	<form class="flex flex-wrap items-end gap-3" onsubmit={check}>
		<div class="min-w-64 flex-1"><Input label="Certificate number or verification code" bind:value={query} helperText="For example CERT-2026-00001 or an 8-character code" /></div>
		<Button type="submit" disabled={!query.trim()}>Verify</Button>
	</form>

	{#if result}
		{@const r = result}
		{#if r.kind === 'valid'}
			<div class="flex gap-4 rounded-xl border border-status-present/40 bg-status-present-bg p-5">
				<ShieldCheck class="h-8 w-8 shrink-0 text-status-present-text" />
				<div>
					<p class="text-base font-bold text-status-present-text">Valid certificate</p>
					<p class="mt-1 text-sm text-text-primary">Issued to <b>{who(r.c.employeeId)}</b> for <b>{what(r.c.trainingId)}</b> on {r.c.issuedAt ? formatDate(r.c.issuedAt) : '—'}.</p>
					<a href="{base}?tab=issued&cert={r.c.id}" class="mt-2 inline-block font-mono text-xs font-semibold text-primary hover:underline">{r.c.number}</a>
				</div>
			</div>
		{:else if r.kind === 'revoked'}
			<div class="flex gap-4 rounded-xl border border-status-absent/40 bg-status-absent-bg p-5">
				<ShieldX class="h-8 w-8 shrink-0 text-status-absent-text" />
				<div>
					<p class="text-base font-bold text-status-absent-text">Revoked</p>
					<p class="mt-1 text-sm text-text-primary">{r.c.number} for {who(r.c.employeeId)} was revoked{r.c.revokedAt ? ` on ${formatDate(r.c.revokedAt)}` : ''}{r.c.reason ? `: ${r.c.reason}` : ''}.</p>
				</div>
			</div>
		{:else if r.kind === 'replaced'}
			<div class="flex gap-4 rounded-xl border border-status-late/40 bg-status-late-bg p-5">
				<ShieldQuestion class="h-8 w-8 shrink-0 text-status-late-text" />
				<div>
					<p class="text-base font-bold text-status-late-text">Replaced</p>
					<p class="mt-1 text-sm text-text-primary">{asked} was reissued. The current certificate for {who(r.c.employeeId)} is <a href="{base}?tab=issued&cert={r.c.id}" class="font-mono font-semibold text-primary hover:underline">{r.by}</a>.</p>
				</div>
			</div>
		{:else if r.kind === 'altered'}
			<div class="flex gap-4 rounded-xl border border-status-absent/40 bg-status-absent-bg p-5">
				<ShieldAlert class="h-8 w-8 shrink-0 text-status-absent-text" />
				<div>
					<p class="text-base font-bold text-status-absent-text">Altered</p>
					<p class="mt-1 text-sm text-text-primary">{r.c.number} exists, but its details no longer match its verification code. Treat it as not genuine.</p>
				</div>
			</div>
		{:else}
			<div class="flex gap-4 rounded-xl border border-border-default bg-inset p-5">
				<ShieldQuestion class="h-8 w-8 shrink-0 text-text-muted" />
				<div>
					<p class="text-base font-bold text-text-primary">Not found</p>
					<p class="mt-1 text-sm text-text-secondary">No issued certificate has the number or code {asked}.</p>
				</div>
			</div>
		{/if}
	{/if}
</div>
