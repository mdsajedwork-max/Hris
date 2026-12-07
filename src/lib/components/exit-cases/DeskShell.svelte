<!-- The page frame every role desk shares: interactive hero with figures, amber "Needs you" panel, a row with the
	 tabs, month slider and header actions, then either the card grid or one case (?case=). Desks fill the snippets.
	 L&D pages use it too: without a month there is no slider, and `selected` opens an item without ?case=. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import type { ActionItem } from '$lib/data/exit-cases/selectors';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import ActionList from './ActionList.svelte';
	import MonthSlider from './MonthSlider.svelte';
	import PageHero, { type HeroStat } from './PageHero.svelte';

	interface Props {
		title: string;
		sub: string;
		stats?: HeroStat[];
		/** False shows the access explanation instead of the desk */
		allowed?: boolean;
		deniedTitle?: string;
		deniedText?: string;

		// Amber panel
		/** Omitted: no amber panel */
		panelTitle?: string;
		/** false: an opened item (?case=) shows without the hero, its view flush at the top of the box */
		heroInCase?: boolean;
		panelSub?: string;
		panelFooter?: string;
		actions?: ActionItem[];
		/** The route of the desk; queue rows link to `base?case=<id>` */
		base: string;
		emptyText?: string;
		/** Replaces the action list (for grouped queues) */
		panel?: Snippet;
		/** Replaces the whole amber panel while a case is open (HR shows a case summary) */
		summary?: Snippet<[string]>;

		/** Omitted: no month slider */
		month?: string;
		/** Chips or tabs on the left of the row */
		tabs?: Snippet;
		/** A call to action on the hero, under its figures */
		heroActions?: Snippet;
		/** Hero context line, item details and the slot under its description (hero-hierarchy) */
		eyebrow?: string;
		meta?: string;
		heroBelowSub?: Snippet;
		/** An item to show instead of the grid, for pages whose route is the item (else ?case=) */
		selected?: string;
		/** Buttons to the right of the month slider */
		headerActions?: Snippet;
		/** Anything between the row and the grid, such as search filters */
		belowTabs?: Snippet;
		grid: Snippet;
		/** Omitted on pages that never open an item */
		caseView?: Snippet<[string]>;
	}

	let {
		title,
		sub,
		stats = [],
		allowed = true,
		deniedTitle = 'This desk is for another role',
		deniedText = 'Use the Dev simulator (bottom right) to switch role.',
		panelTitle,
		heroInCase = true,
		panelSub,
		panelFooter,
		actions = [],
		base,
		emptyText,
		panel,
		summary,
		month = $bindable(),
		tabs,
		heroActions,
		eyebrow,
		meta,
		heroBelowSub,
		selected,
		headerActions,
		belowTabs,
		grid,
		caseView
	}: Props = $props();

	const selectedId = $derived(selected ?? page.url.searchParams.get('case'));
	const noHero = $derived(!heroInCase && !!selectedId && !!caseView);
</script>

<svelte:head>
	<title>{title} — HRIS Enterprise</title>
</svelte:head>

{#if !allowed}
	<div class="rounded-xl border border-border-default bg-surface p-8">
		<h1 class="text-lg font-bold text-text-primary">{deniedTitle}</h1>
		<p class="mt-1 text-sm text-text-secondary">{deniedText}</p>
	</div>
{:else}
	<div class="space-y-6">
		{#if !noHero}<PageHero {title} {sub} {stats} {eyebrow} {meta} belowSub={heroBelowSub} actions={heroActions} />{/if}

		<!-- Without a panel title (and no item summary) the page has no amber panel and the content takes the full width -->
		<div class="{noHero ? 'rounded-xl' : '-mt-12 rounded-b-xl'} grid overflow-hidden bg-surface {panelTitle || (selectedId && summary) ? 'lg:grid-cols-[var(--desk-panel-w)_1fr]' : ''}">
			{#if selectedId && summary}
				{@render summary(selectedId)}
			{:else if panelTitle}
				<AmberPanel title={panelTitle} sub={panelSub} footer={panelFooter}>
					{#if panel}{@render panel()}{:else}<ActionList items={actions} {base} {emptyText} />{/if}
				</AmberPanel>
			{/if}

			<!-- Without a panel, tabs sit right under the hero (it overlaps this box by 24px); with no tabs the content keeps a 24px gap -->
			<section data-guide="desk-main" class="min-w-0 p-6 {noHero ? '!pt-0' : ''} {panelTitle || (selectedId && summary) || !tabs ? 'pt-12' : 'pt-6'}" aria-label={title}>
				{#if selectedId && caseView}
					{@render caseView(selectedId)}
				{:else}
					{#if tabs || month !== undefined || headerActions}
						<div class="flex flex-wrap items-center {panelTitle ? 'gap-2' : '-mx-6 gap-0 pr-6'}" role="tablist" data-guide="desk-tabs">
							{#if tabs}{@render tabs()}{/if}
							{#if month !== undefined}<MonthSlider bind:month class="ml-auto" />{/if}
							{#if headerActions && month !== undefined}{@render headerActions()}{:else if headerActions}<div class="ml-auto flex items-center gap-2">{@render headerActions()}</div>{/if}
						</div>
					{/if}
					{#if belowTabs}{@render belowTabs()}{/if}
					{@render grid()}
				{/if}
			</section>
		</div>
	</div>
{/if}
