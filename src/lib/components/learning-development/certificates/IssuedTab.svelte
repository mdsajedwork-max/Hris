<!-- FR-5.2 issued register: search by number or learner, filter by status, type and issue date -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { Input, Select } from '$lib/components/ui';
	import { formatDate } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { certificateStore as certs } from '$lib/data/learning-development/certificates/store.svelte';
	import { CERT_STATUS_LABEL } from '$lib/data/learning-development/certificates/types';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';

	let { base }: { base: string } = $props();

	let q = $state('');
	let status = $state('');
	let kind = $state('');
	let from = $state('');
	let to = $state('');

	const rows = $derived.by(() => {
		const s = q.trim().toLowerCase();
		return certs.certs
			.filter((c) => c.status === 'issued' || c.status === 'revoked')
			.filter((c) => {
				const e = employeeById(c.employeeId);
				const day = (c.issuedAt ?? '').slice(0, 10);
				return (
					(!s || c.number.toLowerCase().includes(s) || c.replaced.some((n) => n.toLowerCase().includes(s)) || c.employeeId.toLowerCase().includes(s) || (e?.name.toLowerCase().includes(s) ?? false)) &&
					(!status || c.status === status) &&
					(!kind || c.kind === kind) &&
					(!from || day >= from) &&
					(!to || day <= to)
				);
			})
			.sort((a, b) => (b.issuedAt ?? '').localeCompare(a.issuedAt ?? ''));
	});
	const PILL = { issued: 'bg-status-present-bg text-status-present-text', revoked: 'bg-status-absent-bg text-status-absent-text' } as const;
</script>

<div class="space-y-4">
	<!-- Wraps as a row instead of squeezing a fixed grid on laptop widths -->
	<div class="flex flex-wrap gap-3">
		<div class="min-w-56 flex-1"><Input placeholder="Certificate number, learner name or ID" aria-label="Search certificates" bind:value={q} /></div>
		<div class="w-36"><Select options={[{ value: '', label: 'Any status' }, { value: 'issued', label: 'Issued' }, { value: 'revoked', label: 'Revoked' }]} bind:value={status} aria-label="Status" /></div>
		<div class="w-36"><Select options={[{ value: '', label: 'Any type' }, { value: 'elearning', label: KIND_LABEL.elearning }, { value: 'ilt', label: 'Live training' }]} bind:value={kind} aria-label="Type" /></div>
		<div class="w-40"><Input label="Issued from" type="date" bind:value={from} /></div>
		<div class="w-40"><Input label="Issued to" type="date" bind:value={to} /></div>
	</div>
	<p class="text-xs text-text-muted">{rows.length} certificate{rows.length === 1 ? '' : 's'}</p>

	{#if rows.length}
		<div class="-mx-6 overflow-x-auto border-y border-border-default">
			<table class="w-full min-w-[760px] text-sm">
				<thead class="bg-surface-alt text-left text-xs text-text-muted">
					<tr>
						<th class="px-4 py-2.5 font-semibold">Number</th>
						<th class="px-3 py-2.5 font-semibold">Learner</th>
						<th class="px-3 py-2.5 font-semibold">Training</th>
						<th class="px-3 py-2.5 font-semibold">Type</th>
						<th class="px-3 py-2.5 font-semibold">Issued</th>
						<th class="px-3 py-2.5 font-semibold">Status</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border-default">
					{#each rows as c (c.id)}
						{@const e = employeeById(c.employeeId)}
						<tr class="cursor-pointer hover:bg-inset" onclick={() => goto(`${base}?tab=issued&cert=${c.id}`)}>
							<td class="px-4 py-2.5 font-mono text-xs font-semibold whitespace-nowrap text-primary">{c.number}</td>
							<td class="px-3 py-2.5">
								<p class="font-semibold text-text-primary">{e?.name ?? c.employeeId}</p>
								<p class="text-[11px] text-text-muted">{c.employeeId}</p>
							</td>
							<td class="min-w-48 px-3 py-2.5 text-text-primary">{store.byId(c.trainingId)?.title ?? '—'}</td>
							<td class="px-3 py-2.5 text-xs whitespace-nowrap text-text-secondary">{c.kind === 'ilt' ? 'Live training' : KIND_LABEL.elearning}</td>
							<td class="px-3 py-2.5 text-xs whitespace-nowrap text-text-secondary">{c.issuedAt ? formatDate(c.issuedAt) : '—'}</td>
							<td class="px-3 py-2.5 whitespace-nowrap"><span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {PILL[c.status as 'issued' | 'revoked']}">{CERT_STATUS_LABEL[c.status]}</span></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<p class="-mx-6 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">No certificates match.</p>
	{/if}
</div>
