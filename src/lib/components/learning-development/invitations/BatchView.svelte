<!-- One batch (?batch=): who received it and where they are now, sending a reminder, then the email as sent and the reminder history -->
<script lang="ts">
	import { ArrowLeft, BellRing, ChevronDown } from '@lucide/svelte';
	import { Button, Input, Select } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { formatDateTime } from '$lib/data/offboardingDates';
	import { EMPLOYEES, employeeById } from '$lib/data/learning-development/employees';
	import { recipientRows, type BatchRow } from '$lib/data/learning-development/invitations';
	import { STATUS_TEXT, type Progress, type ProgressStatus } from '$lib/data/learning-development/progress/types';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL } from '$lib/data/learning-development/training/types';
	import EmailPreview from './EmailPreview.svelte';
	import Pager from './Pager.svelte';

	let { r, records, back }: { r: BatchRow; records: Record<string, Progress>; back: string } = $props();

	const SIZE = 25;
	const TABS: { id: 'all' | ProgressStatus; label: string }[] = [
		{ id: 'all', label: 'All' },
		{ id: 'not-started', label: STATUS_TEXT['not-started'] },
		{ id: 'in-progress', label: STATUS_TEXT['in-progress'] },
		{ id: 'completed', label: STATUS_TEXT.completed }
	];
	const PILL = {
		completed: 'bg-status-present-bg text-status-present-text',
		'in-progress': 'bg-primary-soft text-primary',
		'not-started': 'bg-inset text-text-muted'
	} as const;
	const H = 'text-sm font-bold text-text-primary';

	const rows = $derived(recipientRows(r.b, records, EMPLOYEES));
	let tab = $state<'all' | ProgressStatus>('all');
	let search = $state('');
	let pageNo = $state(1);
	let emailOpen = $state(false);
	let previewFor = $state('');
	const previewId = $derived(previewFor || r.b.recipients[0]);

	const count = (id: 'all' | ProgressStatus) => rows.filter((x) => id === 'all' || x.status === id).length;
	const filtered = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return rows.filter((x) => (tab === 'all' || x.status === tab) && (!q || x.id.toLowerCase().includes(q) || !!x.e?.name.toLowerCase().includes(q)));
	});
	const shown = $derived(filtered.slice((pageNo - 1) * SIZE, pageNo * SIZE));
	$effect(() => {
		[tab, search];
		pageNo = 1;
	});

	function preview(id: string) {
		previewFor = id;
		emailOpen = true;
	}

	function remind() {
		const n = r.notStarted.length;
		if (n && confirm(`Send a reminder to the ${n} ${n === 1 ? 'person' : 'people'} who have not started?`)) store.remind(r.b.id, r.notStarted);
	}
</script>

<div class="space-y-8">
	<a href={back} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />All invitations</a>

	<div class="flex flex-wrap items-start justify-between gap-4">
		<div>
			<h2 class="text-lg font-bold text-text-primary">{r.t.title}</h2>
			<p class="mt-0.5 text-xs text-text-muted">
				{KIND_LABEL[r.t.kind]} · {r.b.mandatory ? 'Mandatory' : 'Optional'}{r.sendCount > 1 ? ` · Send ${r.sendIndex} of ${r.sendCount}` : ''} · sent {formatDateTime(r.b.sentAt)} · {r.b.recipients.length} people
			</p>
		</div>
		<Button size="sm" disabled={!r.notStarted.length} onclick={remind}>
			{#snippet leadingIcon()}<BellRing class="h-3.5 w-3.5" />{/snippet}
			{r.notStarted.length ? `Send reminder to the ${r.notStarted.length} not started` : 'Everyone has started'}
		</Button>
	</div>

	<CellGrid as="dl" cols="grid-cols-2 sm:grid-cols-4">
		{#each [['Invited', r.b.recipients.length], ['Started', r.started], ['Not started', r.notStarted.length], ['Reminders sent', r.reminders]] as [label, value] (label)}
			<div class="bg-surface p-4">
				<dt class="text-xs text-text-muted">{label}</dt>
				<dd class="mt-0.5 text-2xl font-bold text-text-primary">{value}</dd>
			</div>
		{/each}
	</CellGrid>

	<section>
		<div class="mb-3 flex flex-wrap items-center gap-2">
			<h3 class="{H} mr-2">Recipients</h3>
			<div class="flex flex-wrap items-center gap-1" role="tablist" aria-label="Learning status">
				{#each TABS as c (c.id)}
					<button
						type="button"
						role="tab"
						aria-selected={tab === c.id}
						onclick={() => (tab = c.id)}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 {tab === c.id ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}"
					>
						{c.label} <span class="text-text-muted">{count(c.id)}</span>
					</button>
				{/each}
			</div>
			<div class="ml-auto w-full sm:w-64"><Input placeholder="Search name or ID" aria-label="Search recipients" bind:value={search} /></div>
		</div>
		{#if filtered.length}
			<div class="overflow-x-auto rounded-lg border border-border-default">
				<table class="w-full min-w-[600px] text-sm">
					<thead class="bg-surface-alt text-left text-xs text-text-muted">
						<tr>
							<th class="px-4 py-2.5 font-semibold">Employee</th>
							<th class="px-3 py-2.5 font-semibold">Department</th>
							<th class="px-3 py-2.5 font-semibold">Learning status</th>
							<th class="px-3 py-2.5 text-right font-semibold">Reminders</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border-default">
						{#each shown as x (x.id)}
							<tr class="cursor-pointer hover:bg-inset {emailOpen && previewId === x.id ? 'bg-inset' : ''}" onclick={() => preview(x.id)} title="Preview the email for {x.e?.name ?? x.id}">
								<td class="px-4 py-2.5">
									<p class="font-semibold text-text-primary">{x.e?.name ?? x.id}</p>
									<p class="text-[11px] text-text-muted">{x.id}{x.e ? ` · ${x.e.designation}` : ''}</p>
								</td>
								<td class="px-3 py-2.5 text-xs text-text-secondary">{x.e?.department ?? '—'}</td>
								<td class="px-3 py-2.5"><span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {PILL[x.status]}">{STATUS_TEXT[x.status]}</span></td>
								<td class="px-3 py-2.5 text-right tabular-nums text-text-primary">{x.reminders}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<Pager total={filtered.length} size={SIZE} bind:page={pageNo} />
		{:else}
			<p class="text-sm text-text-muted">No one matches.</p>
		{/if}
	</section>

	<details class="group rounded-lg border border-border-default" bind:open={emailOpen}>
		<summary class="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-primary/25">
			<span>
				<span class="{H} block">The email and reminders</span>
				<span class="text-xs text-text-muted">As written when this batch was sent, and every reminder since. Pick a recipient above to see it for them.</span>
			</span>
			<ChevronDown class="h-4 w-4 shrink-0 text-text-muted transition-transform group-open:rotate-180" />
		</summary>
		<div class="grid gap-6 border-t border-border-default p-4 xl:grid-cols-[1fr_320px]">
			<div>
				<div class="mb-3 w-64">
					<Select label="Preview for" options={rows.map((x) => ({ value: x.id, label: x.e?.name ?? x.id }))} bind:value={() => previewId, (v) => (previewFor = String(v))} />
				</div>
				<EmailPreview b={r.b} t={r.t} e={employeeById(previewId)} />
			</div>

			<div>
				<h3 class="{H} mb-3">Reminders</h3>
				{#if r.b.reminders.length}
					<ol class="relative space-y-3 border-l-2 pl-5" style="border-color: var(--viz-grid)">
						{#each [...r.b.reminders].reverse() as m, i (i)}
							<li class="relative">
								<span class="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-surface" style="background: var(--viz-warn)"></span>
								<p class="text-xs font-semibold text-text-muted">{formatDateTime(m.at)}</p>
								<p class="text-sm text-text-primary">Reminded {m.recipients.length} {m.recipients.length === 1 ? 'person' : 'people'}</p>
							</li>
						{/each}
					</ol>
				{:else}
					<p class="text-xs text-text-muted">No reminders sent yet.</p>
				{/if}
			</div>
		</div>
	</details>
</div>
