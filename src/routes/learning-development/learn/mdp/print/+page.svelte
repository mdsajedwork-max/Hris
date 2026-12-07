<!-- Printable approved MDP (?id=; ld-tna-mdp-approvals, LMS_TNA_Workflow_Plan §4.9; ld-tna-mdp-record): employee and supervisor blocks
	 as recorded, every training from HR approval on with its status, deferred ones apart, and the three digital acknowledgments. Our own A4 layout until the sample form is shared.
	 Opens for the employee, their approver or the L&D Admin. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { Printer } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { isAdmin, ldRole } from '$lib/data/learning-development/role.svelte';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { TNA_CATEGORIES, type MdpLine } from '$lib/data/learning-development/tna/types';
	import { formatDate, formatDateTime } from '$lib/data/offboardingDates';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import { acknowledgments, printedLines } from '$lib/data/learning-development/tna/mdp';

	onMount(() => cycleStore.ensure());
	const id = page.url.searchParams.get('id') ?? '';
	const m = $derived(cycleStore.mdps.find((x) => x.id === id));
	const cycle = $derived(m ? cycleStore.byId(m.cycleId) : undefined);
	const allowed = $derived(!!m && m.status === 'approved' && (isAdmin(ldRole.role) || ldRole.personId === m.employeeId || ldRole.personId === m.snapshot?.supervisorId));
	const titleOf = (l: MdpLine) => (l.category === 'Additional' ? (l.title ?? '') : (cycle?.offerings.find((o) => o.id === l.offeringId)?.title ?? ''));
	const acks = $derived(m ? acknowledgments(m) : null);
	const nameOf = (id?: string) => (id ? (employeeById(id)?.name ?? id) : '—');
	const person = $derived(m ? employeeById(m.employeeId) : undefined);
	const sup = $derived(m?.snapshot ? employeeById(m.snapshot.supervisorId) : undefined);
	const cell = 'border border-slate-300 px-3 py-1.5 text-left align-top';
</script>

<svelte:head>
	<title>MDP {cycle?.period ?? ''} — HRIS Enterprise</title>
</svelte:head>

{#if !cycleStore.ready}
	<p class="text-sm text-text-muted">Loading…</p>
{:else if allowed && m && m.snapshot && cycle}
	{@const sn = m.snapshot}
	<div class="no-print mb-4 flex items-center justify-between gap-3">
		<p class="text-sm text-text-secondary">Choose "Save as PDF" in the print dialog to keep a copy.</p>
		<Button size="sm" onclick={() => window.print()}>
			{#snippet leadingIcon()}<Printer class="h-3.5 w-3.5" />{/snippet}
			Print
		</Button>
	</div>
	<article data-guide="print-sheet" class="print-area mx-auto max-w-[210mm] bg-white p-8 text-[13px] text-slate-900 shadow-[0_10px_30px_rgba(15,23,42,0.12)]">
		<header class="mb-6 border-b border-slate-300 pb-4">
			<p class="text-xs uppercase tracking-wide text-slate-500">Learning &amp; Development</p>
			<h1 class="text-xl font-bold">Management Development Plan · {cycle.period}</h1>
		</header>
		<h2 class="mb-2 font-bold">Employee</h2>
		<table class="mb-5 w-full border-collapse">
			<tbody>
				<tr><th class={cell}>Name</th><td class={cell}>{sn.name ?? person?.name ?? m.employeeId}</td><th class={cell}>Staff ID</th><td class={cell}>{m.employeeId}</td></tr>
				<tr><th class={cell}>Designation</th><td class={cell}>{sn.designation}</td><th class={cell}>Department</th><td class={cell}>{sn.department}</td></tr>
				<tr><th class={cell}>Level</th><td class={cell}>{sn.levelName}</td><th class={cell}>Cluster</th><td class={cell}>{sn.clusterName || '—'}</td></tr>
				<tr><th class={cell}>Business</th><td class={cell}>{sn.business}</td><th class={cell}>Location</th><td class={cell}>{sn.location}</td></tr>
				<tr><th class={cell}>Date of birth</th><td class={cell}>{formatDate(sn.dob ?? person?.dob)}</td><th class={cell}>Joining date</th><td class={cell}>{formatDate(sn.joiningDate ?? person?.joiningDate)}</td></tr>
				<tr><th class={cell}>Current position</th><td class={cell}>{sn.currentPosition ?? person?.currentPosition ?? '—'}</td><th class={cell}>Present job started on</th><td class={cell}>{formatDate(sn.jobStartedOn ?? person?.jobStartedOn)}</td></tr>
				<tr><th class={cell}>Email</th><td class={cell}>{sn.email || '—'}</td><th class={cell}>Mobile</th><td class={cell}>{sn.mobile || '—'}</td></tr>
				<tr><th class={cell}>Qualification</th><td class={cell} colspan="3">{sn.qualification || '—'}</td></tr>
			</tbody>
		</table>
		<h2 class="mb-2 font-bold">Supervisor</h2>
		<table class="mb-5 w-full border-collapse">
			<tbody>
				<tr><th class={cell}>Name</th><td class={cell}>{sup?.name ?? sn.supervisorId}</td><th class={cell}>Staff ID</th><td class={cell}>{sn.supervisorId}</td></tr>
				<tr><th class={cell}>Designation</th><td class={cell}>{sup?.designation ?? '—'}</td><th class={cell}>Department</th><td class={cell}>{sup?.department ?? '—'}</td></tr>
				<tr><th class={cell}>Email</th><td class={cell}>{sn.supervisorEmail ?? sup?.email ?? '—'}</td><th class={cell}>Mobile</th><td class={cell}>{sn.supervisorMobile ?? sup?.mobile ?? '—'}{sn.manualSupervisor ? ' · Manual supervisor' : ''}</td></tr>
			</tbody>
		</table>
		<h2 class="mb-2 font-bold">Approved trainings</h2>
		<table class="mb-5 w-full border-collapse">
			<thead><tr><th class={cell}>Category</th><th class={cell}>Training</th><th class={cell}>Type</th><th class={cell}>Status</th></tr></thead>
			<tbody>
				{#each TNA_CATEGORIES as k (k)}
					{#each printedLines(m).filter((l) => l.category === k) as l (l.id)}
						<tr><td class={cell}>{k}</td><td class={cell}>{titleOf(l)}{l.newCourse ? ' (new course)' : ''}</td><td class={cell}>{l.category === 'Additional' ? l.type : (cycle.offerings.find((o) => o.id === l.offeringId)?.defaultType ?? '')}</td><td class={cell}>{l.status}</td></tr>
					{/each}
				{/each}
			</tbody>
		</table>
		{#if m.courses?.length}
			<h2 class="mb-2 font-bold">Approved courses</h2>
			<table class="mb-5 w-full border-collapse">
				<thead><tr><th class={cell}>Category</th><th class={cell}>Course</th><th class={cell}>Status</th></tr></thead>
				<tbody>
					{#each m.courses as c (c.id)}
						<tr><td class={cell}>{c.category}</td><td class={cell}>{c.title || trainingStore.byId(c.trainingId ?? '')?.title || '—'}</td><td class={cell}>{c.trainingId ? 'Enrolled' : 'Approved'}</td></tr>
					{/each}
				</tbody>
			</table>
		{/if}
		{#if m.lines.some((l) => l.status === 'Deferred')}
			<h2 class="mb-2 font-bold">Deferred to a later cycle</h2>
			<ul class="mb-5 list-disc pl-5">
				{#each m.lines.filter((l) => l.status === 'Deferred') as l (l.id)}<li>{titleOf(l)}: {l.reason}</li>{/each}
			</ul>
		{/if}
		<h2 class="mb-2 font-bold">Acknowledgments</h2>
		<p class="mb-2 text-[11px] text-slate-500">Digitally acknowledged by signing in; no handwritten signature is needed.</p>
		<table class="w-full border-collapse">
			<tbody>
				<tr><th class={cell}>Employee</th><td class={cell}>{nameOf(acks?.employee?.by ?? m.submittedBy)}</td><td class={cell}>{formatDateTime(acks?.employee?.at ?? m.submittedAt)}</td></tr>
				<tr><th class={cell}>Supervisor (sent to HR)</th><td class={cell}>{nameOf(acks?.supervisor?.by ?? sn.supervisorId)}</td><td class={cell}>{formatDateTime(acks?.supervisor?.at ?? m.sentAt)}</td></tr>
				<tr><th class={cell}>HR (approved)</th><td class={cell}>{acks?.hr?.by ?? 'L&D Admin'}</td><td class={cell}>{formatDateTime(acks?.hr?.at ?? m.approvedAt)}</td></tr>
			</tbody>
		</table>
	</article>
{:else}
	<p class="text-sm font-semibold text-text-primary">This MDP can't be printed: it isn't approved, or it isn't yours to print.</p>
{/if}

<style>
	@media print {
		@page {
			size: A4 portrait;
			margin: 12mm;
		}
		/* Only the MDP prints: hide the app around it */
		:global(body *) {
			visibility: hidden;
		}
		.print-area,
		.print-area :global(*) {
			visibility: visible;
		}
		.print-area {
			position: absolute;
			inset: 0;
			box-shadow: none;
			max-width: none;
		}
	}
</style>
