<!-- A desk's one main tab row (Desk Page Pattern v3, P2): square 56px links that name the tab in the address, then
	 the row-end controls (month slider, main action) flush right. Rendered inside DeskShell's `tabs` snippet. -->
<script lang="ts" module>
	import type { Component } from 'svelte';

	export interface MainTabDef {
		id: string;
		label: string;
		icon: Component<{ class?: string }>;
		n?: number;
		href: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { mainCount, mainTab } from '$lib/components/ui/tabs';

	let { tabs, active, end }: { tabs: MainTabDef[]; active: string; end?: Snippet } = $props();
</script>

{#each tabs as t (t.id)}
	<a href={t.href} role="tab" aria-selected={active === t.id} class={mainTab(active === t.id)}>
		<t.icon class="mr-1 h-4 w-4" />{t.label}
		{#if t.n !== undefined}<span aria-hidden="true" class="px-1">·</span> <span class={mainCount(active === t.id)}>{t.n}</span>{/if}
	</a>
{/each}
<!-- DeskShell pads the row on the right; -mr-6 puts the controls flush with the panel edge -->
{#if end}<span class="-mr-6 ml-auto flex items-stretch">{@render end()}</span>{/if}
