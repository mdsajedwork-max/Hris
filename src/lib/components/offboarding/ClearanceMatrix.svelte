<script lang="ts">
	import { untrack, tick } from 'svelte';
	import { slide } from 'svelte/transition';
	import Button from '$lib/components/ui/Button.svelte';
	import {
		Check,
		CheckCircle2,
		Building2,
		Laptop,
		Package,
		Utensils,
		ShoppingBag,
		FileSignature,
		BadgeDollarSign,
		Lock,
		ChevronDown,
		ArrowRight,
		Clock,
		UserCog,
		Truck,
		Users,
		ClipboardList,
		Layers
	} from '@lucide/svelte';
	import type { ClearanceResolution, DepartmentClearance, DeptId, SeparationRecord } from '$lib/data/offboardingMockData';
	import { clearanceAmount, clearanceAmountKind, clearanceChecklist, clearanceDue } from '$lib/data/offboardingSteps';
	import { clearanceLockedBy, clearanceMissing } from '$lib/data/offboardingLifecycle';
	import { formatDate, formatDateTime, isOverdue } from '$lib/data/offboardingDates';

	interface Props {
		record: SeparationRecord;
		onSetCheck: (deptId: DeptId, checkId: string, value: boolean) => void;
		onSetAmount: (deptId: DeptId, amount: number) => void;
		onSetResolution: (deptId: DeptId, resolution: ClearanceResolution) => void;
		onClear: (deptId: DeptId, signatory: string) => void;
	}

	let { record, onSetCheck, onSetAmount, onSetResolution, onClear }: Props = $props();

	let clearances = $derived(record.clearances);
	let editable = $derived(record.status === 'Active' && record.steps.clearance.status === 'in-progress');
	let clearedCount = $derived(clearances.filter((c) => c.status === 'Cleared').length);

	// Signatory name per department (optional, recorded with the clearance)
	let signatories = $state<Record<string, string>>({});
	$effect(() => {
		record.enroll;
		untrack(() => (signatories = {}));
	});

	// Focus accordion: one open row; follows "next up" on case switch and after each clearance
	let openId = $state<string | null>(null);
	let nextUp = $derived(clearances.find((c) => c.status !== 'Cleared' && !clearanceLockedBy(record, c.deptId).length));

	$effect(() => {
		record.enroll;
		clearedCount;
		untrack(() => (openId = editable ? (nextUp?.deptId ?? null) : null));
	});

	let headers: HTMLButtonElement[] = [];

	function toggle(id: string) {
		openId = openId === id ? null : id;
	}

	async function jumpTo(id: string) {
		openId = id;
		await tick();
		document.getElementById(`dept-${id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	}

	function onHeaderKey(e: KeyboardEvent, i: number) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		headers[e.key === 'ArrowDown' ? i + 1 : i - 1]?.focus();
	}

	type Tone = 'ok' | 'ready' | 'warn' | 'danger' | 'muted';
	const toneTile: Record<Tone, string> = {
		ok: 'bg-status-present-bg text-status-present-text',
		ready: 'bg-primary-soft text-primary',
		warn: 'bg-status-late-bg text-status-late-text',
		danger: 'bg-status-absent-bg text-status-absent-text',
		muted: 'bg-inset text-text-muted'
	};
	const toneAccent: Record<Tone, string> = {
		ok: 'bg-status-present',
		ready: 'bg-primary',
		warn: 'bg-status-late',
		danger: 'bg-status-absent',
		muted: 'bg-text-muted/40'
	};

	const fmt = (v: number) => '৳ ' + Math.round(v).toLocaleString('en-IN');

	// The single fact a collapsed row shows
	function factOf(dept: DepartmentClearance): { tone: Tone; text: string } {
		if (dept.status === 'Cleared') return { tone: 'ok', text: `Cleared ${formatDate(dept.clearedAt)}` };
		const locked = clearanceLockedBy(record, dept.deptId);
		if (locked.length) return { tone: 'muted', text: `Locked · ${locked.length} left` };
		const amount = clearanceAmount(dept);
		if (amount > 0 && !dept.resolution) return { tone: 'danger', text: `${fmt(amount)} to resolve` };
		const due = clearanceDue(record, dept);
		if (editable && isOverdue(due)) return { tone: 'danger', text: `Overdue · due ${formatDate(due)}` };
		const left = clearanceMissing(record, dept.deptId).length;
		if (left === 0) return { tone: 'ready', text: 'Ready to clear' };
		return { tone: 'warn', text: `${left} item${left > 1 ? 's' : ''} left · due ${formatDate(due)}` };
	}

	const ICONS: Record<DeptId, typeof Building2> = {
		supervisor: FileSignature,
		admin: Building2,
		store: Package,
		canteen: Utensils,
		aefps: ShoppingBag,
		it: Laptop,
		finance: BadgeDollarSign,
		others: Layers,
		rsm_asm: Users,
		distributor: Truck,
		sales_admin: ClipboardList
	};
</script>

<div class="rounded-xl border border-border-default/90 bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none p-5">
	<!-- Header: title, count and unit rail -->
	<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
		<div class="min-w-0">
			<h3 class="text-sm font-black text-text-primary tracking-tight">Department Clearance · Step 4</h3>
			<p class="text-xs text-text-muted mt-0.5" title="AVG SOP 6.6.2 · 7.1–7.9">
				<strong class="font-black tabular-nums {clearedCount === clearances.length ? 'text-status-present-text' : 'text-text-primary'}">{clearedCount}/{clearances.length}</strong>
				units cleared · {record.route} form · Finance signs last
			</p>
		</div>
		<div class="flex items-center gap-1 flex-wrap" role="group" aria-label="Jump to department">
			{#each clearances as dept (dept.deptId)}
				{@const Icon = dept.status === 'Cleared' ? Check : ICONS[dept.deptId]}
				{@const fact = factOf(dept)}
				<button
					type="button"
					onclick={() => jumpTo(dept.deptId)}
					class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-all hover:-translate-y-0.5 {toneTile[fact.tone]} {openId === dept.deptId ? 'ring-2 ring-primary/40 ring-offset-1 ring-offset-surface' : ''}"
					title="{dept.name} · {fact.text}"
					aria-label="{dept.name}: {fact.text}"
				>
					<Icon class="w-3.5 h-3.5" strokeWidth={dept.status === 'Cleared' ? 3 : 2} />
				</button>
			{/each}
		</div>
	</div>

	{#if record.status === 'Active' && record.steps.clearance.status === 'upcoming'}
		<p class="mt-4 text-xs text-text-muted flex items-center gap-2"><Lock class="w-4 h-4" /> Clearances open after HR acceptance (Step 2).</p>
	{/if}

	<ul class="mt-4 space-y-2">
		{#each clearances as dept, i (dept.deptId)}
			{@const Icon = dept.status === 'Cleared' ? Check : ICONS[dept.deptId]}
			{@const fact = factOf(dept)}
			{@const open = openId === dept.deptId}
			{@const items = clearanceChecklist(dept.deptId)}
			{@const checked = items.filter((it) => dept.checks[it.id]).length}
			{@const amountKind = clearanceAmountKind(dept.deptId)}
			{@const amount = clearanceAmount(dept)}
			{@const locked = clearanceLockedBy(record, dept.deptId)}
			{@const missing = clearanceMissing(record, dept.deptId)}
			{@const rowEditable = editable && dept.status !== 'Cleared'}
			<li
				class="relative overflow-hidden rounded-xl border bg-surface transition-all duration-150 {open
					? 'border-border-default shadow-[0_4px_16px_rgba(15,23,42,0.07)] dark:shadow-none'
					: 'border-border-default/80 hover:border-border-default hover:shadow-xs'}"
			>
				{#if open}
					<span class="absolute left-0 inset-y-0 w-1 {toneAccent[fact.tone]}" aria-hidden="true"></span>
				{/if}

				<button
					type="button"
					id="dept-{dept.deptId}"
					bind:this={headers[i]}
					onclick={() => toggle(dept.deptId)}
					onkeydown={(e) => onHeaderKey(e, i)}
					aria-expanded={open}
					aria-controls="dept-body-{dept.deptId}"
					class="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-primary/25"
				>
					<span class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 {toneTile[fact.tone]}">
						<Icon class="w-4.5 h-4.5" strokeWidth={dept.status === 'Cleared' ? 3 : 2} />
					</span>
					<span class="min-w-0 flex-1">
						<span class="block text-sm font-bold text-text-primary truncate">{dept.name}</span>
						<span class="block text-xs text-text-muted truncate">{dept.responsible}</span>
					</span>
					<span class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap tabular-nums {toneTile[fact.tone]}">
						{#if fact.tone === 'muted'}<Lock class="w-3 h-3" />{:else}<span class="w-1.5 h-1.5 rounded-full {toneAccent[fact.tone]}"></span>{/if}
						{fact.text}
					</span>
					<ChevronDown class="w-4 h-4 text-text-muted shrink-0 transition-transform duration-150 {open ? 'rotate-180' : ''}" />
				</button>

				{#if open}
					<div id="dept-body-{dept.deptId}" transition:slide={{ duration: 150 }}>
						<dl class="mx-4 grid grid-cols-3 gap-4 py-3 border-t border-border-subtle">
							<div class="min-w-0">
								<dt class="text-[10px] font-bold uppercase tracking-wider text-text-muted">SLA</dt>
								<dd class="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-text-primary">
									<Clock class="w-3.5 h-3.5 text-text-muted" />{dept.slaDays} WD · due {formatDate(clearanceDue(record, dept))}
								</dd>
							</div>
							<div class="min-w-0">
								<dt class="text-[10px] font-bold uppercase tracking-wider text-text-muted">{dept.status === 'Cleared' ? 'Cleared by' : 'Sign-off by'}</dt>
								<dd class="mt-0.5 text-xs font-semibold text-text-primary truncate" title={dept.clearedBy}>{dept.status === 'Cleared' ? dept.clearedBy : dept.responsible}</dd>
							</div>
							<div class="min-w-0">
								<dt class="text-[10px] font-bold uppercase tracking-wider text-text-muted">{dept.status === 'Cleared' ? 'Cleared on' : 'Note'}</dt>
								<dd class="mt-0.5 text-xs font-semibold text-text-primary truncate" title={dept.remarks}>
									{dept.status === 'Cleared' ? formatDateTime(dept.clearedAt) : dept.remarks}
								</dd>
							</div>
						</dl>

						{#if dept.status === 'Cleared'}
							<p class="mx-4 mb-4 text-xs text-text-secondary">{dept.remarks}</p>
						{:else}
							<!-- Verification items -->
							<div class="px-4 pb-3">
								<div class="flex items-center justify-between mb-2">
									<p class="text-[10px] font-bold uppercase tracking-wider text-text-muted">Verification</p>
									<span class="text-[11px] font-bold tabular-nums {checked === items.length ? 'text-status-present-text' : 'text-text-secondary'}">{checked}/{items.length}</span>
								</div>
								<div class="space-y-1.5">
									{#each items as item}
										{@const on = !!dept.checks[item.id]}
										<button
											type="button"
											role="checkbox"
											aria-checked={on}
											disabled={!rowEditable}
											onclick={() => onSetCheck(dept.deptId, item.id, !on)}
											class="group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left cursor-pointer select-none transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/25 disabled:cursor-not-allowed {on
												? 'bg-primary-soft border-primary-soft-border'
												: 'bg-surface border-border-default hover:border-primary/40 hover:bg-primary-soft/40'}"
										>
											<span
												class="w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-150 group-active:scale-90 {on
													? 'bg-primary border-primary text-white'
													: 'bg-surface border-border-default group-hover:border-primary/60 text-transparent'}"
											>
												<Check class="w-3 h-3" strokeWidth={3.5} />
											</span>
											<span class="flex-1 text-xs font-semibold {on ? 'text-primary' : 'text-text-primary'}">{item.label}</span>
											<span class="text-[10px] font-semibold tabular-nums text-text-muted">SOP {item.clause}</span>
										</button>
									{/each}
								</div>
							</div>

							<!-- Dues / damage amount -->
							{#if amountKind}
								<div class="px-4 pb-3 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
									<label class="block">
										<span class="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">
											{amountKind === 'damage' ? 'Damage value (৳)' : dept.deptId === 'finance' ? 'Loan / advance / TA-DA dues (৳)' : 'Dues amount (৳)'}
										</span>
										<input
											type="number"
											min="0"
											disabled={!rowEditable}
											value={amount}
											onchange={(e) => onSetAmount(dept.deptId, Number(e.currentTarget.value) || 0)}
											class="w-full h-9 px-3 text-xs tabular-nums bg-inset border border-border-default rounded-lg text-text-primary outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-70"
										/>
									</label>
									{#if amount === 0}
										<p class="text-[11px] text-text-muted pb-2">No dues: leave at 0.</p>
									{/if}
								</div>
								{#if amount > 0}
									<div class="px-4 pb-3">
										<p class="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-2">Resolve {fmt(amount)}</p>
										<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
											{#each [{ v: 'deduct', t: 'Deduct from final settlement', d: 'Posts to the HR top sheet' }, { v: 'cash', t: 'Settled in cash', d: 'Money receipt reference required' }] as opt}
												{@const sel = dept.resolution?.method === opt.v}
												<label class="flex items-start gap-2.5 px-3 py-2.5 rounded-lg border cursor-pointer transition-all {sel ? 'bg-primary-soft border-primary-soft-border' : 'bg-surface border-border-default hover:border-primary/40'}">
													<input
														type="radio"
														name="res-{record.enroll}-{dept.deptId}"
														checked={sel}
														disabled={!rowEditable}
														onchange={() => onSetResolution(dept.deptId, { method: opt.v as 'deduct' | 'cash', receiptRef: dept.resolution?.receiptRef })}
														class="mt-0.5 w-4 h-4 accent-[var(--primary)]"
													/>
													<span>
														<span class="block text-xs font-bold {sel ? 'text-primary' : 'text-text-primary'}">{opt.t}</span>
														<span class="block text-[11px] text-text-muted">{opt.d}</span>
													</span>
												</label>
											{/each}
										</div>
										{#if dept.resolution?.method === 'cash'}
											<input
												placeholder="Money receipt reference (e.g. MR-89102)"
												aria-label="Money receipt reference"
												disabled={!rowEditable}
												value={dept.resolution.receiptRef ?? ''}
												onchange={(e) => onSetResolution(dept.deptId, { method: 'cash', receiptRef: e.currentTarget.value })}
												class="mt-2 w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary outline-none focus:ring-2 focus:ring-primary/30"
											/>
										{/if}
									</div>
								{/if}
							{/if}

							<!-- Footer: on-behalf-of, signatory, action -->
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-border-subtle bg-surface-alt/50">
								<div class="min-w-0 text-xs text-text-muted space-y-1">
									<p class="inline-flex items-center gap-1.5">
										<UserCog class="w-3.5 h-3.5 text-primary" /> Super Admin on behalf of <strong class="text-text-secondary">{dept.name}</strong>
									</p>
									{#if locked.length}
										<p class="flex items-start gap-1.5"><Lock class="w-3.5 h-3.5 shrink-0 mt-0.5" /><span>Waiting on <strong class="text-text-secondary">{locked.join(', ')}</strong></span></p>
									{:else if missing.length}
										<p>{missing.length} item{missing.length > 1 ? 's' : ''} left: {missing.join(' · ')}</p>
									{:else}
										<p class="inline-flex items-center gap-1.5 text-status-present-text font-bold"><CheckCircle2 class="w-4 h-4" /> Verified · ready to clear</p>
									{/if}
								</div>
								{#if rowEditable}
									<div class="flex items-center gap-2 shrink-0">
										<input
											bind:value={signatories[dept.deptId]}
											placeholder="Signatory (optional)"
											aria-label="{dept.name} signatory"
											class="h-8 w-40 px-2.5 text-[11px] bg-surface border border-border-default rounded-md text-text-primary outline-none focus:ring-2 focus:ring-primary/30"
										/>
										<Button
											variant={amount > 0 ? 'danger' : 'primary'}
											size="sm"
											disabled={missing.length > 0}
											onclick={() => onClear(dept.deptId, signatories[dept.deptId]?.trim() ?? '')}
										>
											{amount > 0 ? 'Resolve & clear' : 'Clear'}
											{#snippet trailingIcon()}<ArrowRight class="w-3.5 h-3.5" />{/snippet}
										</Button>
									</div>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</li>
		{/each}
	</ul>
</div>
