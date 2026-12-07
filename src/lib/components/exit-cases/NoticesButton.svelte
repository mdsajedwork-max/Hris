<!-- "Notices" at the right end of a page's tab row: one square button with a count, opening a list of the page's notices
	 (overdue items, settings to confirm). Replaces the full-width red alert strips. A native popover, so it sits above
	 the page's clipped panel and closes on Esc or an outside click. Renders nothing when there are no notices. -->
<script lang="ts" module>
	export interface Notice {
		text: string;
		/** The whole row opens this */
		href?: string;
		/** Or a button at the end of the row */
		actionLabel?: string;
		onaction?: () => void;
	}
</script>

<script lang="ts">
	import { Bell } from '@lucide/svelte';

	let { notices }: { notices: Notice[] } = $props();

	const id = $props.id();
	let btn = $state<HTMLButtonElement>();
	let pop = $state<HTMLDivElement>();

	// Open under the button, right edges aligned
	function place(e: ToggleEvent) {
		if (e.newState !== 'open' || !btn || !pop) return;
		const r = btn.getBoundingClientRect();
		pop.style.top = `${r.bottom + 4}px`;
		pop.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
	}
</script>

{#if notices.length}
	<button
		bind:this={btn}
		type="button"
		popovertarget="notices-{id}"
		class="inline-flex h-14 items-center gap-1.5 border-l border-border-default bg-surface px-4 text-xs font-semibold text-status-absent-text outline-none transition-colors hover:bg-status-absent-bg focus-visible:ring-3 focus-visible:ring-primary/25"
	>
		<Bell class="h-4 w-4" />Notices
		<span class="flex h-5 min-w-5 items-center justify-center rounded-full bg-status-absent px-1.5 text-[11px] text-white">{notices.length}</span>
	</button>
	<div
		bind:this={pop}
		id="notices-{id}"
		popover="auto"
		onbeforetoggle={place}
		class="fixed inset-auto m-0 w-[min(400px,calc(100vw-16px))] overflow-hidden rounded-xl border border-border-default bg-surface p-0 text-text-primary shadow-lg"
	>
		<p class="border-b border-border-default px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-text-muted">Notices · {notices.length}</p>
		<ul class="max-h-[60vh] divide-y divide-border-default overflow-y-auto">
			{#each notices as n, i (i)}
				<li>
					{#if n.href}
						<a href={n.href} class="block px-4 py-3 text-sm outline-none hover:bg-inset focus-visible:bg-inset" onclick={() => pop?.hidePopover()}>{n.text}</a>
					{:else}
						<div class="flex items-start gap-3 px-4 py-3">
							<p class="min-w-0 flex-1 text-sm">{n.text}</p>
							{#if n.actionLabel && n.onaction}
								<button type="button" class="shrink-0 text-xs font-semibold text-primary outline-none hover:underline focus-visible:underline" onclick={n.onaction}>{n.actionLabel}</button>
							{/if}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}
