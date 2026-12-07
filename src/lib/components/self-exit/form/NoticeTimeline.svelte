<!-- Submission -> last working day -> expected payment as a full-width strip (Desk Page Pattern v3): the three dates on top,
	 then one bar per day. Days gone are solid, "You are here" marks today, and the days still ahead are faint with a
	 loading wave running through them toward the last working day and the payment (both drawn taller). Notice is primary,
	 the settlement wait green. Long spans are binned so the bar never has more than MAX bars. -->
<script lang="ts">
	import { diffDays, formatDate, todayIso } from '$lib/data/offboardingDates';

	/** today: the tracker passes its (simulator-shiftable) clock */
	let { submission, lastDay, payment, today = todayIso() }: { submission: string; lastDay: string; payment: string; today?: string } = $props();

	const MAX = 90;
	const total = $derived(Math.max(diffDays(submission, payment), 1));
	const notice = $derived(Math.min(Math.max(diffDays(submission, lastDay), 0), total));
	const count = $derived(Math.min(total + 1, MAX));
	const dayOf = (i: number) => Math.round((i * total) / (count - 1));
	const idx = (day: number) => Math.round((Math.min(Math.max(day, 0), total) * (count - 1)) / total);
	const nowI = $derived(idx(diffDays(submission, today)));
	const lastI = $derived(idx(notice));

	const toLast = $derived(Math.max(diffDays(today, lastDay), 0));
	const toPay = $derived(Math.max(diffDays(today, payment), 0));
	const inDays = (n: number) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`);

	const cells = $derived([
		{ label: 'Submitted', date: submission, sub: `${notice} days of notice`, tone: 'bg-primary', text: 'text-text-muted' },
		{ label: 'You are here', date: today, sub: `Today · day ${Math.min(Math.max(diffDays(submission, today), 0), total)} of ${total}`, tone: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' },
		{ label: 'Last working day', date: lastDay, sub: inDays(toLast), tone: 'bg-primary', text: 'text-primary' },
		{ label: 'Expected payment', date: payment, sub: inDays(toPay), tone: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' }
	]);
</script>

<div class="-mx-6 border-y border-border-default" aria-label="Your exit timeline">
	<dl class="grid grid-cols-2 gap-px sm:grid-cols-4 border-b border-border-default bg-border-default">
		{#each cells as c, i (c.label)}
			<div class="bg-surface px-6 py-3 {i === 3 ? 'sm:text-right' : ''}">
				<dt class="inline-flex items-center gap-1.5 text-xs text-text-muted">
					<span class="h-2 w-2 {c.tone}" aria-hidden="true"></span>{c.label}
				</dt>
				<dd class="text-sm font-semibold text-text-primary">{formatDate(c.date)}</dd>
				<dd class="text-[11px] font-semibold {c.text}">{c.sub}</dd>
			</div>
		{/each}
	</dl>

	<div class="px-6 pb-4 pt-5">
		<div class="relative flex h-8 items-end gap-[2px]" aria-hidden="true">
			{#each Array(count) as _, i (i)}
				{@const isNotice = dayOf(i) < notice || i === lastI}
				{@const past = i < nowI}
				{@const milestone = i === lastI || i === count - 1}
				<span
					class="relative flex-1 {milestone || i === nowI ? 'h-full' : 'h-5'}
						{i === nowI ? 'bg-amber-500' : past || milestone ? (isNotice ? 'bg-primary' : 'bg-emerald-500') : `wave ${isNotice ? 'bg-primary' : 'bg-emerald-500'}`}"
					style={!past && i !== nowI && !milestone ? `animation-delay: ${((i - nowI) * 45) % 1800}ms` : undefined}
				>
				</span>
			{/each}
		</div>
		<div class="mt-2 flex text-[11px] font-semibold">
			<span class="truncate text-primary" style="flex: {Math.max(lastI, 1)} 1 0">Notice · {toLast} days to go</span>
			<span class="truncate text-right text-emerald-600 dark:text-emerald-400" style="flex: {Math.max(count - lastI, 1)} 1 0">Settlement</span>
		</div>
	</div>
</div>

<style>
	/* Days still ahead: faint, with a wave of light travelling toward the milestones */
	.wave {
		opacity: 0.18;
		animation: wave 1.8s ease-in-out infinite;
	}
	@keyframes wave {
		0%,
		70%,
		100% {
			opacity: 0.18;
		}
		20% {
			opacity: 0.6;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.wave {
			animation: none;
		}
	}
</style>
