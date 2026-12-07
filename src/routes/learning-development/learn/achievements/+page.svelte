<!-- Achievements (FDD-02 FR-9.8, 9.10, 8.5, 8.6) in the offboarding desk frame (ld-page-shell): certificates waiting and
	 pending redemptions in the amber panel; certificates, points and rewards, and course leaderboards as pill tabs -->
<script lang="ts">
	import { page } from '$app/state';
	import { Button, Modal } from '$lib/components/ui';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import CertificateArt from '$lib/components/learning-development/certificates/CertificateArt.svelte';
	import CertificateCell from '$lib/components/learning-development/learn/CertificateCell.svelte';
	import RequestCell from '$lib/components/learning-development/learn/RequestCell.svelte';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import { ICON } from '$lib/components/learning-development/learn/panelIcon';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import { Award, Gift as GiftIcon, Trophy } from '@lucide/svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import { me } from '$lib/data/learning-development/progress/me';
	import Leaderboard from '$lib/components/learning-development/learn/Leaderboard.svelte';
	import { leaderboard, learningKpi, pointsEarned } from '$lib/data/learning-development/progress/points';
	import { trainingStore } from '$lib/data/learning-development/training/store.svelte';
	import type { Certificate } from '$lib/data/learning-development/certificates/types';
	import { engagementStore } from '$lib/data/learning-development/engagement/store.svelte';
	import { balance, redeemBlock } from '$lib/data/learning-development/engagement/rules';
	import { REDEMPTION_LABEL, type Gift, type RedemptionStatus } from '$lib/data/learning-development/engagement/types';

	const BASE = '/learning-development/learn/achievements';
	const TABS = [
		{ id: 'certificates', label: 'Certificates', icon: Award },
		{ id: 'points', label: 'Points & rewards', icon: GiftIcon },
		{ id: 'leaderboard', label: 'Leaderboard', icon: Trophy }
	];
	const RED_TONE: Record<RedemptionStatus, 'pending' | 'good' | 'bad' | 'info'> = { pending: 'pending', approved: 'info', rejected: 'bad', fulfilled: 'good' };

	const tab = $derived(TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'certificates');
	const m = $derived(me());
	const certs = $derived([...m.certs].sort((a, b) => (b.issuedAt ?? b.completedAt).localeCompare(a.issuedAt ?? a.completedAt)));
	const issued = $derived(certs.filter((c) => c.status === 'issued').length);
	const waiting = $derived(certs.filter((c) => c.status === 'pending'));
	const earned = $derived(pointsEarned(m.mine));
	const kpi = $derived(learningKpi(m.mine, m.today));
	const bal = $derived(balance(earned, engagementStore.redemptions, ldRole.personId));
	const gifts = $derived(engagementStore.gifts.filter((g) => g.active));
	const myRedemptions = $derived(engagementStore.redemptions.filter((r) => r.employeeId === ldRole.personId).sort((a, b) => b.at.localeCompare(a.at)));
	const pendingRed = $derived(myRedemptions.filter((r) => r.status === 'pending'));
	let redeeming = $state<Gift | null>(null);
	let viewing = $state<Certificate | null>(null);

	const boardCourses = $derived(m.mine.filter((x) => x.t.kind === 'elearning'));
	const tabCount = $derived({ certificates: certs.length, points: gifts.length, leaderboard: boardCourses.length });
	// ?course= picks the leaderboard's course on arrival (the journey guide shows the busiest one)
	let pickedCourse = $state(page.url.searchParams.get('course') ?? '');
	const courseId = $derived(boardCourses.some((x) => x.t.id === pickedCourse) ? pickedCourse : (boardCourses[0]?.t.id ?? ''));
	const board = $derived(courseId ? leaderboard(m.data, courseId) : []);
	// Best rank across the learner's courses, for the hero
	const bestRank = $derived(Math.min(Infinity, ...boardCourses.map((x) => leaderboard(m.data, x.t.id).find((r) => r.employeeId === ldRole.personId)?.rank ?? Infinity)));
	const H = 'text-lg font-bold text-text-primary';
</script>

<DeskShell
	title="Achievements"
	eyebrow="Learning &amp; Development · Learn"
	sub="Your certificates, points and where you rank."
	stats={[
		{ label: 'Waiting', value: waiting.length + pendingRed.length, tone: 'late' },
		{ label: 'Points available', value: bal.available },
		{ label: 'Points earned', value: bal.earned },
		{ label: 'Certificates', value: issued },
		{ label: 'Best rank', value: Number.isFinite(bestRank) ? `#${bestRank}` : '—' }
	]}
	base={BASE}
>
	{#snippet tabs()}
		{#each TABS as t (t.id)}
			<a href="{BASE}?tab={t.id}" role="tab" aria-selected={tab === t.id} class={mainTab(tab === t.id)}><t.icon class="mr-1 h-4 w-4" />{t.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === t.id)}>{tabCount[t.id as keyof typeof tabCount]}</span></a>
		{/each}
	{/snippet}

	<!-- Full-width hairline under the tabs, as on Courses & Trainings -->
	{#snippet belowTabs()}<div class="-mx-6 border-t border-border-default"></div>{/snippet}

	{#snippet headerActions()}
		{#if tab === 'leaderboard' && boardCourses.length}
			<label class="flex items-center gap-2 text-sm text-text-secondary">
				Course
				<select class="{FIELD} h-9 min-w-0 max-w-64" value={courseId} onchange={(e) => (pickedCourse = e.currentTarget.value)}>
					{#each boardCourses as x (x.t.id)}<option value={x.t.id}>{x.t.title}</option>{/each}
				</select>
			</label>
		{/if}
	{/snippet}

	{#snippet grid()}
		<div class="mt-4">
			{#if tab === 'certificates'}
				{#if certs.length}
					<CellGrid cols="sm:grid-cols-2 2xl:grid-cols-3">
						{#each certs as c (c.id)}<CertificateCell {c} onview={() => (viewing = c)} />{/each}
					</CellGrid>
				{:else}
					<p class="mt-2 text-sm text-text-muted">No certificates yet. Complete a course that gives one.</p>
				{/if}
			{:else if tab === 'points'}
				<div class="space-y-10">
					<section aria-labelledby="kpi">
						<h2 id="kpi" class={H}>Learning KPI</h2>
						<p class="mt-0.5 text-xs text-text-muted">Average progress over your courses, and points earned.</p>
						<CellGrid as="dl" class="mt-4" cols="sm:grid-cols-2">
							{#each [
								{ label: `This year (${kpi.year})`, pct: kpi.yearPct, points: kpi.yearPoints },
								{ label: 'All time', pct: kpi.allPct, points: kpi.allPoints }
							] as k (k.label)}
								<div class="bg-surface p-5">
									<dt class="text-xs text-text-muted">{k.label}</dt>
									<dd class="mt-0.5 text-2xl font-bold text-text-primary">{k.pct}%</dd>
									<dd class="mt-2 h-1.5 overflow-hidden rounded-full bg-border-default" role="progressbar" aria-valuenow={k.pct} aria-valuemin={0} aria-valuemax={100} aria-label="{k.label} progress">
										<div class="h-full rounded-full bg-primary" style="width: {k.pct}%"></div>
									</dd>
									<dd class="mt-2 text-xs text-text-secondary">{k.points} points earned</dd>
								</div>
							{/each}
						</CellGrid>
					</section>

					<section aria-labelledby="rewards">
						<h2 id="rewards" class={H}>Rewards</h2>
						<p class="mt-0.5 text-xs text-text-muted">{bal.available} points to spend{bal.held ? ` · ${bal.held} held for open requests` : ''} · {bal.redeemed} redeemed so far.</p>
						{#if gifts.length}
							<CellGrid class="mt-4" cols="sm:grid-cols-2 2xl:grid-cols-4">
								{#each gifts as g (g.id)}
									{@const block = redeemBlock(g, bal.available)}
									<div class="flex flex-col bg-surface">
										<div class="aspect-video bg-inset">{#if g.imageId}<MediaImg id={g.imageId} class="h-full w-full object-cover" />{/if}</div>
										<div class="flex flex-1 flex-col p-5">
											<div class="flex items-start justify-between gap-3">
												<p class="min-w-0 text-sm font-bold text-text-primary">{g.name}</p>
												<span class="shrink-0 text-xs font-bold text-text-primary">{g.points} pts</span>
											</div>
											<p class="mt-1 line-clamp-2 text-xs text-text-secondary">{g.description}</p>
											<p class="mt-2 text-[11px] text-text-muted">{g.stock} left{block ? ` · ${block}` : ''}</p>
											</div>
										<!-- Full-width button flush with the card's edges, as Request to join on Explore -->
										<button type="button" disabled={!!block} onclick={() => (redeeming = g)} class="mt-auto h-11 w-full shrink-0 bg-primary text-sm font-semibold text-white outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:bg-inset disabled:text-text-muted">Redeem</button>
									</div>
								{/each}
							</CellGrid>
						{:else}
							<p class="mt-4 text-sm text-text-muted">No rewards on offer right now.</p>
						{/if}
					</section>

					{#if myRedemptions.length}
						<section aria-labelledby="mine">
							<h2 id="mine" class={H}>My redemptions</h2>
							<CellGrid class="mt-4" cols="sm:grid-cols-2 2xl:grid-cols-3">
								{#each myRedemptions as r (r.id)}
									<RequestCell what={engagementStore.giftById(r.giftId)?.name ?? 'Gift'} detail="{r.points} points" at={r.at} status={REDEMPTION_LABEL[r.status]} tone={RED_TONE[r.status]} decidedAt={r.decision?.at} note={r.decision?.note} />
								{/each}
							</CellGrid>
						</section>
					{/if}
				</div>
			{:else if !boardCourses.length}
				<p class="mt-2 text-sm text-text-muted">Leaderboards show for your e-learning courses.</p>
			{:else}
				<section>
					<Leaderboard rows={board} meId={ldRole.personId} courseKey={courseId} />
					<p class="mt-4 text-xs text-text-muted">Ranked by best final-test score (progress for courses without one); earlier completion breaks a tie.</p>
				</section>
			{/if}
		</div>
	{/snippet}
</DeskShell>

<Modal open={!!redeeming} title="Redeem {redeeming?.name ?? ''}" subtitle="{redeeming?.points} points are held until L&D approves." maxWidth="sm" reveal="dots" onclose={() => (redeeming = null)}>
	<p class="text-sm text-text-secondary">You have {bal.available} points available; {Math.max(0, bal.available - (redeeming?.points ?? 0))} remain after this request.</p>
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (redeeming = null)}>Cancel</Button>
		<GlowCta size="sm" onclick={() => (redeeming && engagementStore.requestRedeem(ldRole.personId, redeeming.id, bal.available), (redeeming = null))}>Send request</GlowCta>
	{/snippet}
</Modal>

<Modal open={!!viewing} title={viewing?.number} maxWidth="xl" reveal="dots" onclose={() => (viewing = null)}>
	{#if viewing}
		<div class="overflow-x-auto"><div class="w-fit"><CertificateArt c={viewing} scale={0.6} /></div></div>
	{/if}
</Modal>
