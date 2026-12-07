<script lang="ts">
	import { UserMinus, Clock, ShieldCheck, BadgeDollarSign, X } from '@lucide/svelte';
	import type { OffboardingKPIs } from '$lib/data/offboardingMockData';

	interface Props {
		kpis: OffboardingKPIs;
		activeFilter?: string;
		onSelectFilter?: (filterId: string) => void;
	}

	let { kpis, activeFilter = 'ALL', onSelectFilter }: Props = $props();

	function formatCurrency(amount: number): string {
		return '৳ ' + amount.toLocaleString('en-IN');
	}

	function handleCardClick(filterId: string) {
		if (!onSelectFilter) return;
		if (activeFilter === filterId && filterId !== 'ALL') {
			onSelectFilter('ALL');
		} else {
			onSelectFilter(filterId);
		}
	}
</script>

<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
	<!-- Card 1: Active Separations -->
	<button
		type="button"
		onclick={() => handleCardClick('ALL')}
		class="bg-surface border rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none transition-all hover:shadow-sm flex items-center justify-between text-left cursor-pointer relative group {activeFilter ===
		'ALL'
			? 'ring-2 ring-primary border-primary/60 bg-primary-soft/40'
			: 'border-border-default/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}"
	>
		<div>
			<div class="flex items-center gap-1.5 mb-1">
				<p class="text-[11px] font-extrabold uppercase tracking-wider text-text-muted">Active Separations</p>
				{#if activeFilter === 'ALL'}
					<span class="inline-flex items-center text-[9px] font-bold px-1.5 py-0.2 rounded bg-primary/10 text-primary">All</span>
				{/if}
			</div>
			<h2 class="text-[30px] font-black text-text-primary tracking-tight leading-none">
				{kpis.activeSeparations}
			</h2>
			<p class="text-[11px] text-text-muted mt-1.5 font-medium flex items-center gap-1.5">
				<span class="inline-block w-1.5 h-1.5 rounded-full bg-blue-500"></span>
				All Pipeline Cases
			</p>
		</div>
		<div class="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs grad-blue group-hover:scale-105 transition-transform">
			<UserMinus class="w-6 h-6 stroke-[2.2]" />
		</div>
	</button>

	<!-- Card 2: Pending Clearances -->
	<button
		type="button"
		onclick={() => handleCardClick('CLEARANCE')}
		class="bg-surface border rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none transition-all hover:shadow-sm flex items-center justify-between text-left cursor-pointer relative group {activeFilter ===
		'CLEARANCE'
			? 'ring-2 ring-amber-500 border-amber-400 bg-amber-50 dark:bg-amber-950/40'
			: 'border-border-default/80 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-800/60'}"
	>
		<div>
			<div class="flex items-center gap-1.5 mb-1">
				<p class="text-[11px] font-extrabold uppercase tracking-wider text-text-muted">Pending Clearances</p>
				{#if activeFilter === 'CLEARANCE'}
					<span class="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
						Active <X class="w-2.5 h-2.5" />
					</span>
				{/if}
			</div>
			<h2 class="text-[30px] font-black text-text-primary tracking-tight leading-none">
				{kpis.pendingClearances}
			</h2>
			<p class="text-[11px] text-amber-600 dark:text-amber-400 mt-1.5 font-medium flex items-center gap-1.5">
				<span class="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
				Awaiting Dept Sign-off
			</p>
		</div>
		<div class="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs grad-orange group-hover:scale-105 transition-transform">
			<Clock class="w-6 h-6 stroke-[2.2]" />
		</div>
	</button>

	<!-- Card 3: Ready for IAC Audit -->
	<button
		type="button"
		onclick={() => handleCardClick('AUDIT')}
		class="bg-surface border rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none transition-all hover:shadow-sm flex items-center justify-between text-left cursor-pointer relative group {activeFilter ===
		'AUDIT'
			? 'ring-2 ring-purple-500 border-purple-400 bg-purple-50 dark:bg-purple-950/40'
			: 'border-border-default/80 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-800/60'}"
	>
		<div>
			<div class="flex items-center gap-1.5 mb-1">
				<p class="text-[11px] font-extrabold uppercase tracking-wider text-text-muted">Settlement &amp; Audit</p>
				{#if activeFilter === 'AUDIT'}
					<span class="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-600 dark:text-purple-400">
						Active <X class="w-2.5 h-2.5" />
					</span>
				{/if}
			</div>
			<h2 class="text-[30px] font-black text-text-primary tracking-tight leading-none">
				{kpis.readyForAudit}
			</h2>
			<p class="text-[11px] text-purple-600 dark:text-purple-400 mt-1.5 font-medium flex items-center gap-1.5">
				<span class="inline-block w-1.5 h-1.5 rounded-full bg-purple-500"></span>
				Top sheet · IAC · approvals
			</p>
		</div>
		<div class="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs grad-purple group-hover:scale-105 transition-transform">
			<ShieldCheck class="w-6 h-6 stroke-[2.2]" />
		</div>
	</button>

	<!-- Card 4: Disbursed This Month -->
	<button
		type="button"
		onclick={() => handleCardClick('DISBURSED')}
		class="bg-surface border rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none transition-all hover:shadow-sm flex items-center justify-between text-left cursor-pointer relative group {activeFilter ===
		'DISBURSED'
			? 'ring-2 ring-emerald-500 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
			: 'border-border-default/80 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800/60'}"
	>
		<div>
			<div class="flex items-center gap-1.5 mb-1">
				<p class="text-[11px] font-extrabold uppercase tracking-wider text-text-muted">Paid Settlements</p>
				{#if activeFilter === 'DISBURSED'}
					<span class="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
						Active <X class="w-2.5 h-2.5" />
					</span>
				{/if}
			</div>
			<h2 class="text-[26px] font-black text-emerald-600 dark:text-emerald-400 tracking-tight leading-none">
				{formatCurrency(kpis.totalDisbursedMonth)}
			</h2>
			<p class="text-[11px] text-text-muted mt-1.5 font-medium flex items-center gap-1.5">
				<span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
				{kpis.disbursedCount} payments confirmed
			</p>
		</div>
		<div class="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs grad-green group-hover:scale-105 transition-transform">
			<BadgeDollarSign class="w-6 h-6 stroke-[2.2]" />
		</div>
	</button>
</div>
