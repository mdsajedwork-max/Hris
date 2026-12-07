<!-- Hero card for role screens (hero-hierarchy): where you are, the page title (the strongest text), item details, one line
	 about the page, an optional quote, up to four headline figures (the rest in one small line), then an optional call to action.
	 Same card language as the self-exit hero. -->
<script lang="ts" module>
	export interface HeroStat {
		label: string;
		value: number | string;
		tone?: 'plain' | 'late' | 'absent';
	}

	/** Headline figures shown at full size; further ones go to the secondary line */
	export const HEADLINE_FIGURES = 4;
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Card } from '$lib/components/ui';
	import StatTile from './StatTile.svelte';
	import DotRipple from '$lib/components/offboarding/DotRipple.svelte';
	import HeroTitle from './HeroTitle.svelte';

	interface Props {
		title: string;
		sub: string;
		stats?: HeroStat[];
		fancy?: boolean;
		/** Small context line above the title: module and panel, or a trail */
		eyebrow?: string;
		/** Item details under the title (category, code, trainer, due date, status) */
		meta?: string;
		/** Directly under the description, before the figures (the dashboard quote) */
		belowSub?: Snippet;
		/** A call to action after the figures */
		actions?: Snippet;
	}
	let { title, sub, stats = [], fancy = false, eyebrow, meta, belowSub, actions }: Props = $props();

	const headline = $derived(stats.slice(0, HEADLINE_FIGURES));
	const extra = $derived(stats.slice(HEADLINE_FIGURES));
	const TITLE = 'text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-tight text-text-primary';
</script>

<Card variant="elevated" padding="none" class="relative z-10 overflow-hidden !rounded-b-none px-12 py-10 !shadow-[0_3px_12px_rgba(15,23,42,0.05)]">
	<!-- Dot-matrix corner that ripples under the pointer, as on the employee hero -->
	<DotRipple />
	<div class="relative z-10 flex max-w-4xl flex-col gap-7" data-guide="page-hero">
		<div>
			{#if eyebrow}<p class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{eyebrow}</p>{/if}
			{#if fancy}
				<HeroTitle {title} class={TITLE} />
			{:else}
				<h1 class={TITLE}>{title}</h1>
			{/if}
			{#if meta}<p class="mt-2 text-sm text-text-secondary">{meta}</p>{/if}
			{#if sub}<p class="mt-3 max-w-xl text-base text-text-secondary">{sub}</p>{/if}
			{#if belowSub}<div class="mt-4">{@render belowSub()}</div>{/if}
		</div>
		{#if headline.length}
			<div>
				<!-- Figures sit directly on the hero, no boxes; smaller than the title -->
				<dl class="flex flex-wrap gap-x-12 gap-y-6">
					{#each headline as s (s.label)}
						<StatTile label={s.label} value={s.value} tone={s.tone} />
					{/each}
				</dl>
				{#if extra.length}
					<p class="mt-4 text-xs text-text-muted">
						{#each extra as s, i (s.label)}{#if i} · {/if}<span class="font-semibold text-text-secondary">{s.value}</span> {s.label.toLowerCase()}{/each}
					</p>
				{/if}
			</div>
		{/if}
		{#if actions}<div>{@render actions()}</div>{/if}
	</div>
</Card>
