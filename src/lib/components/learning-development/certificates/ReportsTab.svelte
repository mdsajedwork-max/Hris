<!-- FR-5.3 certificate reports: counters, issued per month, and the full activity log -->
<script lang="ts">
	import { Select } from '$lib/components/ui';
	import Columns from '$lib/components/learning-development/overview/Columns.svelte';
	import { formatDateTime, todayIso } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { certificateStore as certs } from '$lib/data/learning-development/certificates/store.svelte';
	import { EVENT_LABEL, type CertEventType } from '$lib/data/learning-development/certificates/types';

	let { base }: { base: string } = $props();

	let type = $state('');
	const count = (t: CertEventType) => certs.events.filter((e) => e.type === t).length;
	const counters = $derived([
		['Issued', certs.certs.filter((c) => c.status === 'issued').length],
		['Pending', certs.certs.filter((c) => c.status === 'pending').length],
		['Revoked', certs.certs.filter((c) => c.status === 'revoked').length],
		['Reissued', count('reissued')],
		['Verified', count('verified')],
		['Downloaded', count('downloaded')]
	] as [string, number][]);

	/** Certificates issued in each of the last six months */
	const months = $derived.by(() => {
		const now = new Date(`${todayIso()}T00:00:00`);
		return Array.from({ length: 6 }, (_, i) => {
			const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
			const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
			const n = certs.certs.filter((c) => c.issuedAt?.startsWith(key)).length;
			return { key, label: d.toLocaleString('en', { month: 'short' }), value: n, color: 'var(--viz-1)', note: `${n} issued` };
		});
	});
	const log = $derived([...certs.events].reverse().filter((e) => !type || e.type === type));
</script>

<div class="space-y-10">
	<dl class="-mx-6 grid grid-cols-2 gap-px border-y border-border-default bg-border-default sm:grid-cols-3 xl:grid-cols-6">
		{#each counters as [label, value] (label)}
			<div class="bg-surface p-4">
				<dt class="text-xs text-text-muted">{label}</dt>
				<dd class="mt-0.5 text-2xl font-bold text-text-primary">{value}</dd>
			</div>
		{/each}
	</dl>

	<section>
		<h3 class="text-sm font-bold text-text-primary">Issued per month</h3>
		<p class="mb-4 text-xs text-text-muted">The last six months, by issue date.</p>
		<Columns cols={months} height={150} />
	</section>

	<section>
		<div class="mb-3 flex flex-wrap items-end justify-between gap-3">
			<div>
				<h3 class="text-sm font-bold text-text-primary">Activity log</h3>
				<p class="text-xs text-text-muted">Every issue, release, rejection, revocation, reissue, verification and download.</p>
			</div>
			<div class="w-48"><Select options={[{ value: '', label: 'All events' }, ...Object.entries(EVENT_LABEL).map(([value, label]) => ({ value, label }))]} bind:value={type} aria-label="Event type" /></div>
		</div>
		{#if log.length}
			<div class="-mx-6 overflow-x-auto border-y border-border-default">
				<table class="w-full min-w-[700px] text-sm">
					<thead class="bg-surface-alt text-left text-xs text-text-muted">
						<tr>
							<th class="px-4 py-2.5 font-semibold">When</th>
							<th class="px-3 py-2.5 font-semibold">Event</th>
							<th class="px-3 py-2.5 font-semibold">Certificate</th>
							<th class="px-3 py-2.5 font-semibold">Learner</th>
							<th class="px-3 py-2.5 font-semibold">By</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border-default">
						{#each log.slice(0, 200) as ev (ev.id)}
							{@const c = certs.byId(ev.certificateId)}
							<tr>
								<td class="px-4 py-2.5 text-xs whitespace-nowrap text-text-secondary">{formatDateTime(ev.at)}</td>
								<td class="px-3 py-2.5 text-text-primary">{EVENT_LABEL[ev.type]}{#if ev.note}<span class="text-xs text-text-muted"> · {ev.note}</span>{/if}</td>
								<td class="px-3 py-2.5 whitespace-nowrap"><a href="{base}?tab=issued&cert={ev.certificateId}" class="font-mono text-xs font-semibold text-primary hover:underline">{ev.number || '—'}</a></td>
								<td class="px-3 py-2.5 text-text-primary">{c ? (employeeById(c.employeeId)?.name ?? c.employeeId) : '—'}</td>
								<td class="px-3 py-2.5 text-xs text-text-secondary">{ev.by}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="-mx-6 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">No activity yet.</p>
		{/if}
	</section>
</div>
