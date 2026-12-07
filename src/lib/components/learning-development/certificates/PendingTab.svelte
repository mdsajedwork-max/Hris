<!-- FR-5.1 review queue: completions on review-mode trainings, waiting to be released or rejected -->
<script lang="ts">
	import { Eye } from '@lucide/svelte';
	import { Input, Modal, Select } from '$lib/components/ui';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';
	import { diffDays, formatDate, todayIso } from '$lib/data/offboardingDates';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { pctOf } from '$lib/data/learning-development/progress/metrics';
	import { progressStore } from '$lib/data/learning-development/progress/store.svelte';
	import { certificateStore as certs } from '$lib/data/learning-development/certificates/store.svelte';
	import type { Certificate } from '$lib/data/learning-development/certificates/types';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import CertificateArt from './CertificateArt.svelte';
	import ReasonModal from './ReasonModal.svelte';

	const today = todayIso();
	const all = $derived(certs.certs.filter((c) => c.status === 'pending').sort((a, b) => a.completedAt.localeCompare(b.completedAt)));
	// Filters, as on the Issued register; the training and department lists only offer what is waiting
	let q = $state('');
	let kind = $state('');
	let training = $state('');
	let dept = $state('');
	let age = $state('');
	let from = $state('');
	let to = $state('');
	const opt = (v: string[]) => [...new Set(v)].sort().map((x) => ({ value: x, label: x }));
	const trainingOpts = $derived([{ value: '', label: 'Any course or training' }, ...[...new Set(all.map((c) => c.trainingId))].map((id) => ({ value: id, label: store.byId(id)?.title ?? id })).sort((a, b) => a.label.localeCompare(b.label))]);
	const deptOpts = $derived([{ value: '', label: 'Any department' }, ...opt(all.map((c) => employeeById(c.employeeId)?.department ?? '').filter(Boolean))]);
	const rows = $derived.by(() => {
		const s = q.trim().toLowerCase();
		return all.filter((c) => {
			const e = employeeById(c.employeeId);
			const day = c.completedAt.slice(0, 10);
			const wait = diffDays(day, today);
			return (
				(!s || c.employeeId.toLowerCase().includes(s) || (e?.name.toLowerCase().includes(s) ?? false) || (store.byId(c.trainingId)?.title.toLowerCase().includes(s) ?? false)) &&
				(!kind || c.kind === kind) &&
				(!training || c.trainingId === training) &&
				(!dept || e?.department === dept) &&
				(!age || (age === 'late' ? wait >= 7 : wait < 7)) &&
				(!from || day >= from) &&
				(!to || day <= to)
			);
		});
	});
	const filtered = $derived(!!(q || kind || training || dept || age || from || to));
	const clear = () => (q = kind = training = dept = age = from = to = '');
	let preview = $state<Certificate | null>(null);
	let rejecting = $state<Certificate | null>(null);

	/** Best final score, when the training had a final assessment */
	function score(c: Certificate) {
		const finals = progressStore.get(c.trainingId, c.employeeId).attempts.filter((a) => a.kind === 'final');
		return finals.length ? `${Math.round(Math.max(...finals.map(pctOf)))}%` : '—';
	}

</script>

<div class="space-y-4">
	<!-- Release all sits in the page's tab row -->
	<div class="flex flex-wrap items-end gap-3" data-guide="cert-filters">
		<div class="min-w-56 flex-1"><Input placeholder="Learner name, ID or training" aria-label="Search pending certificates" bind:value={q} /></div>
		<div class="w-56"><Select options={trainingOpts} bind:value={training} aria-label="Course or training" /></div>
		<div class="w-36"><Select options={[{ value: '', label: 'Any type' }, { value: 'elearning', label: KIND_LABEL.elearning }, { value: 'ilt', label: 'Live training' }]} bind:value={kind} aria-label="Type" /></div>
		<div class="w-44"><Select options={deptOpts} bind:value={dept} aria-label="Department" /></div>
		<div class="w-40"><Select options={[{ value: '', label: 'Any wait' }, { value: 'late', label: '7+ days waiting' }, { value: 'new', label: 'Under 7 days' }]} bind:value={age} aria-label="Waiting time" /></div>
		<div class="w-40"><Input label="Completed from" type="date" bind:value={from} /></div>
		<div class="w-40"><Input label="Completed to" type="date" bind:value={to} /></div>
	</div>
	<p class="text-sm text-text-secondary"><b class="text-text-primary">{rows.length}</b>{filtered ? ` of ${all.length}` : ''} waiting for release{#if filtered} · <button type="button" class="font-semibold text-primary hover:underline" onclick={clear}>Clear filters</button>{/if}</p>

	{#if rows.length}
		<div class="-mx-6 overflow-x-auto border-y border-border-default" data-guide="cert-pending">
			<table class="w-full min-w-[600px] text-sm">
				<thead class="bg-surface-alt text-left text-xs text-text-muted">
					<tr>
						<th class="px-4 py-2.5 font-semibold">Learner</th>
						<th class="px-3 py-2.5 font-semibold">Training</th>
						<th class="px-3 py-2.5 font-semibold">Completed</th>
						<th class="px-3 py-2.5 text-right font-semibold whitespace-nowrap">Best score</th>
						<th class="px-3 py-2.5 text-right font-semibold">Actions</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border-default">
					{#each rows as c (c.id)}
						{@const e = employeeById(c.employeeId)}
						{@const wait = Math.max(diffDays(c.completedAt.slice(0, 10), today), 0)}
						<tr class="hover:bg-inset">
							<td class="px-4 py-2.5">
								<p class="font-semibold text-text-primary">{e?.name ?? c.employeeId}</p>
								<p class="text-[11px] text-text-muted">{c.employeeId}{e ? ` · ${e.department}` : ''}</p>
							</td>
							<td class="px-3 py-2.5 text-text-primary">{store.byId(c.trainingId)?.title ?? '—'}</td>
							<td class="px-3 py-2.5 text-xs whitespace-nowrap text-text-secondary">{formatDate(c.completedAt)}<br /><span class={wait >= 7 ? 'font-semibold text-status-late-text' : 'text-text-muted'}>{wait} days waiting</span></td>
							<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{score(c)}</td>
							<td class="px-3 py-2.5">
								<div class="flex items-center justify-end gap-1.5 whitespace-nowrap">
									<!-- Icon only, so the three actions fit a laptop-width row -->
									<button type="button" class="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary outline-none hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25" aria-label="Preview certificate" title="Preview" onclick={() => (preview = c)}><Eye class="h-4 w-4" /></button>
									<!-- One joined, square pair like the Requests list: Release first -->
									<span class="flex">
										<button type="button" class="h-11 border border-primary bg-primary px-5 text-sm font-semibold text-white outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => certs.release(c.id)}>Release</button>
										<button type="button" class="h-11 border border-border-default bg-surface px-5 text-sm font-semibold text-text-secondary outline-none transition-colors hover:bg-inset hover:text-status-absent focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => (rejecting = c)}>Reject</button>
									</span>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else if all.length}
		<p class="-mx-6 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">No pending certificates match.</p>
	{:else}
		<p class="-mx-6 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">Nothing waiting. Completions on review-mode trainings appear here.</p>
	{/if}
</div>

{#if preview}
	{@const p = preview}
	<Modal open title="Certificate preview" subtitle="How it will look once released" maxWidth="xl" onclose={() => (preview = null)}>
		<div class="flex justify-center"><CertificateArt c={p} scale={0.46} /></div>
	</Modal>
{/if}

{#if rejecting}
	{@const r = rejecting}
	<ReasonModal title="Reject certificate" subtitle="{employeeById(r.employeeId)?.name ?? r.employeeId} · {store.byId(r.trainingId)?.title}" action="Reject" onconfirm={(reason) => certs.reject(r.id, reason)} onclose={() => (rejecting = null)} />
{/if}
