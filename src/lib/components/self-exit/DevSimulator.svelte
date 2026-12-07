<!-- Dev-only: stands in for reviewers until a backend exists. Not rendered in production builds. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { GripHorizontal, Minus, SlidersHorizontal } from '@lucide/svelte';
	import { readJson, writeJson } from '$lib/data/self-exit/storage';
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { page } from '$app/state';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { advance, stepBack } from '$lib/data/self-exit/lifecycle/simulate';
	import { STAGES } from '$lib/data/self-exit/stages';
	import { employee } from '$lib/data/self-exit/profile.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { ROLE_LABEL, type Role } from '$lib/data/exit-cases/roles';
	import { PROFILE_PRESETS } from '$lib/data/self-exit/profile';
	import { fullNoticeDate } from '$lib/data/self-exit/notice';
	import { isOpen } from '$lib/data/self-exit/clearance';
	import { currentStageKey } from '$lib/data/self-exit/stages';
	import { addCalendarDays, diffDays, todayIso } from '$lib/data/offboardingDates';

	let more = $state(false);

	// --- Floating shell: one icon button that expands to the panel, and drags to any edge --------
	const KEY = 'dev-simulator-ui-v1';
	let open = $state(false);
	/** Top-left corner in px once dragged; null keeps the default bottom-right corner */
	let pos = $state<{ x: number; y: number } | null>(null);
	let box = $state<HTMLDivElement>();
	let moved = false;

	onMount(() => {
		const saved = readJson<{ open: boolean; pos: { x: number; y: number } | null }>(KEY);
		if (saved) {
			open = saved.open;
			pos = saved.pos;
		}
		// Keep the box on screen if the window shrank since it was saved
		const keep = () => pos && box && (pos = clamp(pos.x, pos.y));
		window.addEventListener('resize', keep);
		return () => window.removeEventListener('resize', keep);
	});

	const save = () => writeJson(KEY, { open, pos: pos ? $state.snapshot(pos) : null });

	function clamp(x: number, y: number) {
		const w = box?.offsetWidth ?? 48;
		const h = box?.offsetHeight ?? 48;
		return { x: Math.min(Math.max(x, 0), window.innerWidth - w), y: Math.min(Math.max(y, 0), window.innerHeight - h) };
	}

	/** Drag from the button or the panel's grip; a press that barely moves counts as a click */
	function startDrag(e: PointerEvent) {
		if (!box || (e.target as HTMLElement).closest('select,input,textarea')) return;
		const r = box.getBoundingClientRect();
		const dx = e.clientX - r.left;
		const dy = e.clientY - r.top;
		const sx = e.clientX;
		const sy = e.clientY;
		moved = false;
		const move = (ev: PointerEvent) => {
			if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
			moved = true;
			pos = clamp(ev.clientX - dx, ev.clientY - dy);
		};
		const up = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			if (moved) save();
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
	}

	function toggle() {
		if (moved) return (moved = false);
		open = !open;
		// An expanded panel taller than the space below its corner is pulled back on screen
		queueMicrotask(() => {
			if (pos) pos = clamp(pos.x, pos.y);
			save();
		});
	}

	// On the role screens, the case being viewed (?case=) is the one Back and Advance move
	const focused = $derived(page.url.searchParams.get('case') ? registry.byId(page.url.searchParams.get('case')!) : null);
	const focusedStage = $derived(focused ? (focused.withdrawn ? 'Withdrawn' : focused.closed ? 'Closed' : STAGES[focused.stage].label) : '');

	const req = $derived(x.current);
	const stage = $derived(req ? currentStageKey(req) : null);
	const nextOpen = $derived(req?.clearances.find(isOpen));

	function seed() {
		const p = employee.current;
		x.create({
			profile: p,
			route: employee.route,
			lastDay: fullNoticeDate(todayIso(), p.jobType) ?? addCalendarDays(todayIso(), 30),
			reason: 'Better career opportunity',
			letter: { name: 'resignation-letter.pdf', size: 120_000, type: 'application/pdf' },
			form: {}
		});
	}

	function returnAssets() {
		// Every department's checklist ticked, as if the employee returned everything
		for (const t of req?.clearances ?? []) if (t.items?.length) x.tickAllItems(t.id);
	}

	function toHandoverWindow() {
		if (x.window) x.shiftToday(diffDays(x.today, x.window.opensOn));
	}
</script>

{#snippet btn(label: string, onclick: () => void, muted = false)}
	<button type="button" class="rounded px-2 py-1 font-semibold {muted ? 'text-text-muted hover:bg-inset' : 'text-primary hover:bg-primary-soft'}" {onclick}>{label}</button>
{/snippet}

{#snippet group(title: string, children: Snippet)}
	<div class="flex flex-wrap items-center gap-1 border-t border-border-default pt-2">
		<span class="w-20 px-1 text-[11px] font-semibold uppercase tracking-wide text-text-muted">{title}</span>
		{@render children()}
	</div>
{/snippet}

{#if true}
	<div
		bind:this={box}
		class="fixed z-50 {pos ? '' : 'bottom-4 right-4'} {open ? 'max-w-[560px] space-y-2 rounded-lg border border-border-default bg-surface p-2 text-xs shadow-lg' : ''}"
		style={pos ? `left:${pos.x}px; top:${pos.y}px` : undefined}
	>
		{#if !open}
			<button
				type="button"
				class="flex h-8 w-8 cursor-grab touch-none items-center justify-center rounded-full border border-border-default bg-surface text-text-muted opacity-60 outline-none transition hover:opacity-100 hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/40 active:cursor-grabbing"
				aria-label="Open dev simulator"
				title="Dev simulator (drag to move)"
				onpointerdown={startDrag}
				onclick={toggle}
			>
				<SlidersHorizontal class="h-3.5 w-3.5" />
			</button>
		{:else}
		<div class="flex items-center justify-between gap-2 border-b border-border-default pb-1">
			<div class="flex flex-1 cursor-grab touch-none items-center gap-1.5 px-1 text-text-muted active:cursor-grabbing" role="presentation" onpointerdown={startDrag}>
				<GripHorizontal class="h-4 w-4" />
				<span class="font-semibold">Dev simulator</span>
			</div>
			<button type="button" class="flex h-6 w-6 items-center justify-center rounded text-text-muted hover:bg-inset hover:text-text-primary" aria-label="Minimise dev simulator" onclick={toggle}><Minus class="h-4 w-4" /></button>
		</div>
		<div class="flex flex-wrap items-center gap-1">
			<select class="rounded border border-border-default bg-surface-alt px-1.5 py-1" value={roleContext.role} onchange={(e) => roleContext.use(e.currentTarget.value as Role)} aria-label="Act as">
				{#each Object.entries(ROLE_LABEL) as [id, label] (id)}<option value={id}>Act as {label}</option>{/each}
			</select>
			{#if focused}
				<span class="px-1 text-text-muted">Case: <span class="font-semibold text-text-primary">{focused.profile.fullName}</span> · {focusedStage}</span>
				{@render btn('Back', () => registry.act(focused.ownerId, (r, c) => stepBack(r, c)))}
				{@render btn('Advance', () => registry.act(focused.ownerId, (r, c) => advance(r, c)))}
			{:else if !req}
				<select class="rounded border border-border-default bg-surface-alt px-1.5 py-1" value={employee.preset} onchange={(e) => employee.use(e.currentTarget.value)} aria-label="Employee preset">
					{#each PROFILE_PRESETS as p (p.id)}<option value={p.id}>{p.label}</option>{/each}
				</select>
				{@render btn('Create sample request', seed)}
			{:else}
				{@render btn('Back', () => x.back())}
				{@render btn('Advance', () => x.advance())}
				{@render btn(more ? 'Less' : 'More', () => (more = !more), true)}
				{@render btn('Reset', () => x.reset(), true)}
			{/if}
			<a href="/offboarding-map" class="ml-auto rounded px-2 py-1 font-semibold text-primary hover:bg-primary-soft" onclick={() => (open = false)}>Mind map</a>
		</div>

		{#if req && more}
			{#snippet comms()}
				{@render btn('Request fix', () => x.returnForFix('Please check your exit details and update them.', [1]))}
				{@render btn('Add comment', () => x.simulateComment('Could you confirm your laptop return date?'))}
			{/snippet}
			{@render group('Review', comms)}

			{#if stage === 'exitTasks' && nextOpen}
				{#snippet tasks()}
					{@render btn(`Reject ${nextOpen.label}`, () => x.clearDept(nextOpen.id, { status: 'rejected', comment: 'Items are missing. Please return them.' }))}
					{@render btn(`Dues: ${nextOpen.label}`, () => x.clearDept(nextOpen.id, { status: 'dues', amount: 1500, comment: 'Outstanding balance' }))}
					{@render btn('Return assets', returnAssets)}
					{@render btn('Head HR exception', () => x.grantGateException('Employee is travelling'))}
				{/snippet}
				{@render group('Exit tasks', tasks)}
			{/if}

			{#if req.approvals.length}
				{#snippet settle()}
					{@render btn('Republish Top Sheet', () => x.publishTopSheet('Corrected a deduction'))}
					{@render btn('Hold file', () => x.holdApproval('Please confirm the dues amount'))}
					{@render btn('Resume', () => x.resumeApproval())}
					{@render btn(req.paymentType === 'Online' ? 'Pay by cheque' : 'Pay online', () => x.setPaymentType(req.paymentType === 'Online' ? 'Cheque' : 'Online'))}
				{/snippet}
				{@render group('Settlement', settle)}
			{/if}

			{#if req.withdrawal?.state === 'pending'}
				{#snippet withdrawal()}
					{@render btn('Approve withdrawal', () => x.decideWithdrawal(true))}
					{@render btn('Reject withdrawal', () => x.decideWithdrawal(false))}
				{/snippet}
				{@render group('Withdrawal', withdrawal)}
			{/if}

			{#snippet clock()}
				<span class="px-1 text-text-muted">{x.today}</span>
				{@render btn('+1 day', () => x.shiftToday(1))}
				{@render btn('+3 days', () => x.shiftToday(3))}
				{@render btn('To handover window', toHandoverWindow)}
				{@render btn('Reset clock', () => x.resetClock(), true)}
			{/snippet}
			{@render group('Time', clock)}
		{/if}
		{/if}
	</div>
{/if}
