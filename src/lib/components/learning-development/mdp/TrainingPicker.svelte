<!-- Add a training to an MDP section: one search field that opens its results underneath. Type to filter, arrows and Enter to pick,
	 Esc or a click outside to close. Courses completed in the last five years are listed last, greyed, with their date. -->
<script lang="ts">
	import { ChevronDown, Search } from '@lucide/svelte';

	export interface PickItem {
		id: string;
		title: string;
		/** Shown at the right; a disabled item can't be picked */
		note?: string;
		disabled?: boolean;
	}
	let { items, placeholder, onpick }: { items: PickItem[]; placeholder: string; onpick: (id: string) => void } = $props();

	let q = $state('');
	let open = $state(false);
	let active = $state(0);
	let root = $state<HTMLDivElement>();
	const uid = `pick-${Math.random().toString(36).slice(2, 8)}`;

	const shown = $derived(q.trim() ? items.filter((i) => i.title.toLowerCase().includes(q.trim().toLowerCase())) : items);
	const pickable = $derived(shown.filter((i) => !i.disabled));

	function pick(i: PickItem) {
		if (i.disabled) return;
		onpick(i.id);
		q = '';
		open = false;
	}
	function onkey(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') (e.preventDefault(), (open = true), (active = Math.min(active + 1, pickable.length - 1)));
		else if (e.key === 'ArrowUp') (e.preventDefault(), (active = Math.max(active - 1, 0)));
		else if (e.key === 'Enter' && open && pickable[active]) (e.preventDefault(), pick(pickable[active]));
		else if (e.key === 'Escape') open = false;
	}
	$effect(() => {
		q;
		active = 0;
	});
</script>

<svelte:window onpointerdown={(e) => open && root && !root.contains(e.target as Node) && (open = false)} />

<div class="relative mt-2" bind:this={root}>
	<label class="flex h-10 cursor-text items-center gap-2 rounded-xl border border-border-default bg-surface px-3 transition-colors focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15 hover:border-primary/60">
		<Search class="h-4 w-4 shrink-0 text-text-muted" />
		<input
			class="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
			{placeholder}
			role="combobox"
			aria-expanded={open}
			aria-controls={uid}
			aria-autocomplete="list"
			bind:value={q}
			onfocus={() => (open = true)}
			oninput={() => (open = true)}
			onkeydown={onkey}
		/>
		<ChevronDown class="h-4 w-4 shrink-0 text-text-muted transition-transform {open ? 'rotate-180' : ''}" />
	</label>
	{#if open}
		<ul id={uid} role="listbox" class="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-xl border border-border-default bg-surface p-1 shadow-lg">
			{#each shown as i (i.id)}
				{@const on = !i.disabled && pickable[active]?.id === i.id}
				<li role="option" aria-selected={on} aria-disabled={i.disabled}>
					<button
						type="button"
						disabled={i.disabled}
						class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed {on ? 'bg-primary-soft text-primary' : i.disabled ? 'text-text-muted' : 'text-text-primary hover:bg-inset'}"
						onpointerenter={() => !i.disabled && (active = pickable.indexOf(i))}
						onclick={() => pick(i)}
					>
						<span class="min-w-0 flex-1 truncate">{i.title}</span>
						{#if i.note}<span class="shrink-0 text-[11px] text-text-muted">{i.note}</span>{/if}
					</button>
				</li>
			{:else}
				<li class="px-3 py-2 text-sm text-text-muted">No training matches “{q}”.</li>
			{/each}
		</ul>
	{/if}
</div>
