<!-- My Teaching (design D8) in the offboarding desk frame (ld-page-shell): content gaps and results waiting for verification
	 in the amber panel, the trainings the acting person teaches as cells -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { Pencil, Plus } from '@lucide/svelte';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import { ICON } from '$lib/components/learning-development/learn/panelIcon';
	import { isAdmin, ldRole } from '$lib/data/learning-development/role.svelte';
	import { me } from '$lib/data/learning-development/progress/me';
	import { enrollments } from '$lib/data/learning-development/progress/metrics';
	import { scopeData, teachingRows } from '$lib/data/learning-development/teach/scope';
	import { contentErrors } from '$lib/data/learning-development/training/content';
	import { TIMING_LABEL, timing } from '$lib/data/learning-development/training/lifecycle';
	import { KIND_LABEL, STATUS_LABEL } from '$lib/data/learning-development/training/types';

	const BASE = '/learning-development/teach';
	const m = $derived(me());
	const rows = $derived(teachingRows(m.data, ldRole.personId, isAdmin(ldRole.role)));
	const learners = $derived(rows.reduce((n, r) => n + r.enrolled, 0));
	const rated = $derived(rows.filter((r) => r.rating));
	const launched = $derived(rows.filter((r) => r.enrolled));
	const completion = $derived(learners ? Math.round(launched.reduce((n, r) => n + r.completionPct * r.enrolled, 0) / learners) : 0);

	// Amber panel: courses that cannot go live yet, and final results waiting for L&D to verify
	const gaps = $derived(rows.flatMap((r) => (r.t.kind === 'elearning' && r.t.status !== 'archived' ? contentErrors(r.t).map((e) => ({ t: r.t, e })) : [])));
	const toVerify = $derived(enrollments(scopeData(m.data, ldRole.personId, isAdmin(ldRole.role))).filter((x) => x.p.attempts.some((a) => a.kind === 'final' && a.verified === false)));
	const STATUS_TONE = { draft: 'text-text-muted', pending: 'text-status-late-text', published: 'text-status-present-text', archived: 'text-text-muted' } as const;
</script>

<DeskShell
	title="My Teaching"
	eyebrow="Learning &amp; Development · Teach"
	sub="The trainings you teach and how your learners are doing."
	stats={[
		{ label: 'Need you', value: gaps.length, tone: 'late' },
		{ label: 'Trainings', value: rows.length },
		{ label: 'Learners', value: learners },
		{ label: 'Completion', value: `${completion}%` },
		{ label: 'Avg rating', value: rated.length ? (rated.reduce((n, r) => n + r.rating!.avg, 0) / rated.length).toFixed(1) : '—' }
	]}
	panelTitle="Needs you"
	panelSub="Content to finish, and results waiting for L&D."
	panelFooter="Only the L&D Admin publishes; submit a course for review when its content is ready."
	base={BASE}
>
	{#snippet panel()}
		{#each gaps as g (g.t.id + g.e)}
			<AttentionItem icon={ICON.content} title={g.t.title} text={g.e} actionLabel="Open content" href="/learning-development/create-plan-training/create?edit={g.t.id}&step=content" />
		{/each}
		{#each toVerify as x (x.t.id + x.e.id)}
			<AttentionItem icon={ICON.due} title="Result waiting for verification" text="{x.e.name} · {x.t.title}" meta="L&D verifies it before the learner sees the score" actionLabel="Analytics" href="{BASE}/analytics?course={x.t.id}" />
		{/each}
		{#if !gaps.length && !toVerify.length}
			<AttentionItem icon={ICON.done} title="Nothing waiting" text="Every course you teach has its content, and no result is waiting." />
		{/if}
	{/snippet}

	{#snippet headerActions()}
		<GlowCta size="md" onclick={() => goto('/learning-development/create-plan-training/create')}>
			{#snippet leading()}<Plus class="h-3.5 w-3.5" />{/snippet}
			New training
		</GlowCta>
	{/snippet}

	{#snippet grid()}
		{#if rows.length}
			<CellGrid class="mt-4" cols="sm:grid-cols-2 2xl:grid-cols-3">
				{#each rows as r (r.t.id)}
					{@const live = r.t.status === 'published' || r.t.status === 'archived'}
					<div class="bg-surface p-5">
						<div class="flex items-start justify-between gap-3">
							<div class="min-w-0">
								<p class="truncate text-sm font-bold text-text-primary">{r.t.title}</p>
								<p class="truncate text-[11px] text-text-muted">{r.t.code} · {KIND_LABEL[r.t.kind]}</p>
							</div>
							<span class="shrink-0 text-xs font-bold {STATUS_TONE[r.t.status]}">{STATUS_LABEL[r.t.status]}{live ? ` · ${TIMING_LABEL[timing(r.t, m.today)]}` : ''}</span>
						</div>
						<!-- Completion as one bar -->
						<div class="mt-4 h-1 overflow-hidden rounded bg-border-default" role="img" aria-label="{r.completionPct}% completed">
							<div class="h-full bg-primary" style="width: {r.completionPct}%"></div>
						</div>
						<p class="mt-2 text-xs font-semibold text-text-primary">{r.enrolled ? `${r.enrolled} enrolled · ${r.completionPct}% completed` : 'Not launched yet'}</p>
						<div class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
							<span class="text-text-secondary">Score {r.avgScore === null ? '—' : `${r.avgScore}%`} · Rating {r.rating ? `${r.rating.avg} (${r.rating.n})` : '—'}</span>
							<span class="flex gap-3">
								{#if r.t.kind !== 'elearning'}
									<a href="/learning-development/enrollment?view=participants&training={r.t.id}" class="font-semibold text-primary hover:underline">Attendance</a>
								{/if}
								{#if r.enrolled}<a href="{BASE}/analytics?course={r.t.id}" class="font-semibold text-primary hover:underline">Analytics</a>{/if}
							</span>
						</div>
						<!-- The trainer's way into the course: modules, lessons, assignments and tests -->
						<a
							href="/learning-development/create-plan-training/create?edit={r.t.id}{r.t.kind === 'elearning' ? '&step=content' : ''}"
							class="-mx-5 -mb-5 mt-4 flex h-10 items-center justify-center gap-1.5 bg-primary text-xs font-semibold text-white transition-colors hover:bg-primary/90"
						>
							<Pencil class="h-3.5 w-3.5" />{r.t.kind === 'elearning' ? 'Manage course content' : 'Manage training'}
						</a>
					</div>
				{/each}
			</CellGrid>
		{:else}
			<p class="mt-6 text-sm text-text-muted">You do not teach any training yet. Trainings where you are the trainer appear here.</p>
		{/if}
	{/snippet}
</DeskShell>
