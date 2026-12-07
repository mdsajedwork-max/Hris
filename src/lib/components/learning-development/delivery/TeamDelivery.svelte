<!-- Team MDPs after training (ld-tna-delivery): the team's sessions tomorrow and no-shows, and effectiveness reviews due,
	 each reviewed in its row: applied on the job, a 1–5 rating and a comment. -->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { employeeById } from '$lib/data/learning-development/employees';
	import { cycleStore } from '$lib/data/learning-development/tna/cycles.svelte';
	import { lineKey } from '$lib/data/learning-development/tna/admin';
	import type { LineReview, Mdp, MdpLine } from '$lib/data/learning-development/tna/types';
	import { formatDate } from '$lib/data/offboardingDates';

	let { actor, today }: { actor: string; today: string } = $props();
	const due = $derived(cycleStore.reviewsDueFor(actor, today));
	const notes = $derived(cycleStore.remindersFor(actor, today).filter((r) => r.kind !== 'review' && !r.href.includes('/courses/')));
	let open = $state('');
	let f = $state({ applied: 'Yes' as LineReview['applied'], rating: 4, comment: '' });
	let err = $state('');
	let done = $state('');

	const titleOf = (m: Mdp, l: MdpLine) => {
		const c = cycleStore.byId(m.cycleId);
		return c ? lineKey(c, l).title : '';
	};
	function start(key: string) {
		open = key;
		f = { applied: 'Yes', rating: 4, comment: '' };
		err = '';
	}
	function save(m: Mdp, l: MdpLine) {
		err = cycleStore.reviewLine(m.id, l.id, actor, { ...f, rating: Number(f.rating) }, today) ?? '';
		if (!err) (done = `Review saved for ${employeeById(m.employeeId)?.name ?? m.employeeId}`), (open = '');
	}
</script>

{#if notes.length || due.length || done}
	<section class="space-y-3" data-guide="team-after">
		<h3 class="text-sm font-bold text-text-primary">After training</h3>
		{#if done}<p class="text-xs font-medium text-primary" role="status">{done}</p>{/if}
		{#if notes.length}
			<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
				{#each notes as r (r.id)}
					<li class="flex items-center gap-3 px-4 py-2.5">
						<span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold text-text-primary">{r.title}</span><span class="block truncate text-xs text-text-muted">{r.text}</span></span>
						<span class="rounded-md px-1.5 py-0.5 text-[11px] font-semibold {r.kind === 'no-show' ? 'bg-status-absent-bg text-status-absent-text' : 'bg-primary-soft text-primary'}">{r.kind === 'no-show' ? 'No-show' : r.kind === 'enrolled' ? 'Enrolled' : 'Tomorrow'}</span>
					</li>
				{/each}
			</ul>
		{/if}
		{#if due.length}
			<p class="text-xs text-text-muted">Reviews due: how has each person applied the training on the job?</p>
			<ul class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default">
				{#each due as { m, l } (`${m.id}/${l.id}`)}
					{@const key = `${m.id}/${l.id}`}
					<li class="px-4 py-2.5">
						<div class="flex items-center gap-3">
							<span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold text-text-primary">{employeeById(m.employeeId)?.name ?? m.employeeId} · {titleOf(m, l)}</span><span class="block truncate text-xs text-text-muted">Completed {formatDate(l.completedAt)}</span></span>
							{#if open !== key}<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => start(key)}>Review</button>{/if}
						</div>
						{#if open === key}
							<div class="mt-3 flex flex-wrap items-end gap-3">
								<label class="space-y-1"><span class="block text-[11px] font-semibold text-text-muted">Applied on the job</span><select class="{FIELD} w-32" bind:value={f.applied}><option>Yes</option><option>Partly</option><option>No</option></select></label>
								<label class="space-y-1"><span class="block text-[11px] font-semibold text-text-muted">Rating</span><select class="{FIELD} w-24" bind:value={f.rating}>{#each [5, 4, 3, 2, 1] as n (n)}<option value={n}>{n} of 5</option>{/each}</select></label>
								<label class="min-w-48 flex-1 space-y-1"><span class="block text-[11px] font-semibold text-text-muted">Comment (optional)</span><input class={FIELD} bind:value={f.comment} /></label>
								<Button size="sm" variant="outline" onclick={() => (open = '')}>Cancel</Button>
								<Button size="sm" onclick={() => save(m, l)}>Save review</Button>
							</div>
							{#if err}<p class="mt-2 text-xs font-medium text-status-absent" role="alert">{err}</p>{/if}
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</section>
{/if}
