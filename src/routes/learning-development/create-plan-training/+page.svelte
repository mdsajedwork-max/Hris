<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { BookOpen, Plus, Presentation, Settings2 } from '@lucide/svelte';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon, UserIcon } from '@hugeicons/core-free-icons';
	import { Button, Input, Select } from '$lib/components/ui';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import TrainingCard from '$lib/components/learning-development/TrainingCard.svelte';
	import TrainingView from '$lib/components/learning-development/TrainingView.svelte';
	import TrainingSettings from '$lib/components/learning-development/TrainingSettings.svelte';
	import { timing, type Timing } from '$lib/data/learning-development/training/lifecycle';
	import { todayIso } from '$lib/data/offboardingDates';
	import { attentionItems, upcomingSessions } from '$lib/data/learning-development/training/attention';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { STATUS_LABEL, type TrainingStatus } from '$lib/data/learning-development/training/types';

	const BASE = '/learning-development/create-plan-training';
	const ICON = { pending: Clock01Icon, incomplete: Alert02Icon, nopeople: UserIcon };

	let search = $state('');
	let category = $state('');
	/** One filter: a status, or (published ones) when they run */
	type Show = 'all' | 'draft' | 'pending' | Timing | 'archived';
	let show = $state<Show>('all');

	// Two catalogues: e-learning courses and live (instructor-led) trainings. In the address so Back returns to the same one.
	const KINDS = [
		{ id: 'elearning', label: 'E-learning courses', param: '', icon: BookOpen },
		{ id: 'ilt', label: 'Live trainings', param: '?tab=live', icon: Presentation }
	] as const;
	const kind = $derived(page.url.searchParams.get('tab') === 'live' ? 'ilt' : 'elearning');

	const selectedId = $derived(page.url.searchParams.get('training'));
	const selected = $derived(selectedId ? store.byId(selectedId) : undefined);
	const settingsOpen = $derived(page.url.searchParams.get('view') === 'settings');

	const today = todayIso();
	const all = $derived(store.trainings);
	const attention = $derived(attentionItems(all, { trainings: all, categories: store.categories }));
	const ofKind = $derived(all.filter((t) => t.kind === kind));
	const total = (s: TrainingStatus | 'all') => (s === 'all' ? all.length : all.filter((t) => t.status === s).length);

	const matches = (t: (typeof all)[number], v: Show) =>
		v === 'all' || (v === 'draft' || v === 'pending' || v === 'archived' ? t.status === v : t.status === 'published' && timing(t, today) === v);
	const showOptions = $derived(
		([['all', 'All'], ['draft', 'Draft'], ['pending', 'Pending review'], ['running', 'Running'], ['upcoming', 'Upcoming'], ['ended', 'Ended'], ['archived', 'Archived']] as [Show, string][]).map(([value, label]) => ({
			value,
			label: `${label} (${ofKind.filter((t) => matches(t, value)).length})`
		}))
	);
	const shown = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return ofKind
			.filter((t) => matches(t, show) && (!category || t.categoryId === category))
			.filter((t) => !q || t.title.toLowerCase().includes(q) || t.code.toLowerCase().includes(q))
			.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
	});

	// Work in progress first; live and finished trainings below a separator (archived last)
	const working = $derived(shown.filter((t) => t.status === 'draft' || t.status === 'pending'));
	const done = $derived(shown.filter((t) => t.status === 'published').concat(shown.filter((t) => t.status === 'archived')));

	const categoryOptions = $derived([{ value: '', label: 'All categories' }, ...store.categories.map((c) => ({ value: c.id, label: c.name }))]);
</script>

<svelte:head>
	<title>{selected?.title ?? 'Manage Courses & Trainings'} — HRIS Enterprise</title>
</svelte:head>

<!-- A training opened (?training=): its own header (cover and details, as the learner course page) instead of the catalogue hero -->
{#if selectedId}
		{#if selected}
			<TrainingView t={selected} base={BASE} />
		{:else}
			<div class="space-y-3">
				<p class="text-sm font-semibold text-text-primary">Training not found.</p>
				<Button variant="outline" onclick={() => goto(BASE)}>Back to all trainings</Button>
			</div>
		{/if}
{:else}
<div class="space-y-6">
	<PageHero
		title="Manage Courses & Trainings"
		eyebrow="Learning &amp; Development · Manage"
		sub="The training catalogue: e-learning courses, and live trainings with their sessions."
		stats={[
			{ label: 'Need you', value: total('pending'), tone: total('pending') ? 'late' : 'plain' },
			{ label: 'Total', value: total('all') },
			{ label: 'Published', value: total('published') },
			{ label: 'Draft', value: total('draft') },
			{ label: 'Upcoming sessions (30 days)', value: upcomingSessions(all, today) }
		]}
	/>

	<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
		<section class="min-w-0 p-6 pt-12" aria-label="Trainings" data-guide="page-main">
			{#if settingsOpen}
				<TrainingSettings base={BASE} />
			{:else}
				<!-- Main tabs in the Learn style (mainTab): flush under the hero and to the edges, a hairline below -->
				<nav class="-mx-6 -mt-6 mb-5 flex flex-wrap border-b border-border-default" aria-label="Catalogue">
					{#each KINDS as k (k.id)}
						<a
							href="{BASE}{k.param}"
							aria-current={kind === k.id ? 'page' : undefined}
							class={mainTab(kind === k.id)}
						>
							<k.icon class="mr-1 h-4 w-4" />{k.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(kind === k.id)}>{all.filter((t) => t.kind === k.id).length}</span>
						</a>
					{/each}
					<!-- Settings link on the right of the tab row -->
					<a href="{BASE}?view=settings" class="ml-auto inline-flex items-center gap-1.5 self-center pr-6 text-sm font-semibold text-text-secondary hover:text-primary"><Settings2 class="h-4 w-4" />Categories & trainers</a>
				</nav>

				<!-- One toolbar row: search, one "Show" filter (status and, for published ones, running / upcoming / ended), category, then the actions -->
				<div class="flex flex-wrap items-center gap-3">
					<div class="min-w-56 flex-1"><Input placeholder="Search by title or code" aria-label="Search trainings" bind:value={search} /></div>
					<div class="w-52"><Select options={showOptions} bind:value={show} aria-label="Show" /></div>
					<div class="w-52"><Select options={categoryOptions} bind:value={category} aria-label="Category" /></div>
					<div class="ml-auto flex items-center gap-2">
						<GlowCta size="md" onclick={() => goto(`${BASE}/create?kind=${kind}`)}>
							{#snippet leading()}<Plus class="h-3.5 w-3.5" />{/snippet}
							{kind === 'ilt' ? 'Create live training' : 'Create course'}
						</GlowCta>
					</div>
				</div>

				{#snippet cards(list: typeof shown)}
					<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
						{#each list as t (t.id)}
							<TrainingCard {t} href="{BASE}?training={t.id}" />
						{/each}
					</div>
				{/snippet}

				{#if shown.length}
					{#if working.length}
						<p class="mb-3 mt-5 text-xs font-semibold uppercase tracking-wider text-text-muted">Draft and pending <span class="font-normal">{working.length}</span></p>
						{@render cards(working)}
					{/if}
					{#if working.length && done.length}<hr class="my-8 border-border-default" />{/if}
					{#if done.length}
						<p class="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted {working.length ? '' : 'mt-5'}">{done.some((t) => t.status === 'archived') ? 'Published and archived' : 'Published'} <span class="font-normal">{done.length}</span></p>
						{@render cards(done)}
					{/if}
				{:else}
					<p class="mt-6 text-sm text-text-muted">Nothing matches these filters.</p>
				{/if}
			{/if}
		</section>
	</div>
</div>
{/if}
