<!-- Appraisal page frame in the role-desk look: interactive hero with figures, amber "Needs you" panel, then the
	 working area. Same grid as exit-cases/DeskShell, without the case/month plumbing. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import AmberPanel from '$lib/components/self-exit/shared/AmberPanel.svelte';
	import PageHero, { type HeroStat } from '$lib/components/exit-cases/PageHero.svelte';

	interface Props {
		title: string;
		sub: string;
		stats?: HeroStat[];
		panelTitle: string;
		panelSub?: string;
		panelFooter?: string;
		panel: Snippet;
		/** Play the coloured title intro on load */
		fancyTitle?: boolean;
		/** Stack the panel above the content until 2xl (for wide workspaces) */
		wide?: boolean;
		children: Snippet;
	}

	let { title, sub, stats = [], panelTitle, panelSub, panelFooter, panel, wide = false, fancyTitle = false, children }: Props = $props();
</script>

<svelte:head>
	<title>{title} — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6">
	<PageHero {title} {sub} {stats} fancy={fancyTitle} />

	<div class="-mt-12 grid overflow-hidden rounded-b-xl bg-surface {wide ? '2xl:grid-cols-[var(--desk-panel-w)_1fr]' : 'lg:grid-cols-[var(--desk-panel-w)_1fr]'}">
		<AmberPanel title={panelTitle} sub={panelSub} footer={panelFooter}>
			{@render panel()}
		</AmberPanel>

		<section class="min-w-0 space-y-5 p-6 pt-12" aria-label={title}>
			{@render children()}
		</section>
	</div>
</div>
