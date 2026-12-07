<!-- One text box with grouped suggestions (arrow keys + Enter). Optional paste and file-drop hooks for bulk entry. -->
<script lang="ts" module>
	export interface SearchItem {
		key: string;
		label: string;
		sub?: string;
		group?: string;
	}
</script>

<script lang="ts">
	import { Search } from '@lucide/svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';

	interface Props {
		placeholder: string;
		suggest: (query: string) => SearchItem[];
		onpick: (item: SearchItem) => void;
		/** Return true when the pasted text was handled (it is then not typed into the box) */
		onpastetext?: (text: string) => boolean;
		ondropfile?: (file: File) => void;
		error?: string;
	}
	let { placeholder, suggest, onpick, onpastetext, ondropfile, error }: Props = $props();

	const uid = $props.id();
	let query = $state('');
	let active = $state(0);
	let open = $state(false);
	let dragging = $state(false);
	const items = $derived(open ? suggest(query) : []);

	function pick(item: SearchItem) {
		onpick(item);
		query = '';
		active = 0;
	}

	function onkeydown(e: KeyboardEvent) {
		if (!items.length) return;
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			active = (active + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			pick(items[active]);
		} else if (e.key === 'Escape') {
			open = false;
		}
	}
</script>

<div
	class="relative"
	role="presentation"
	ondragover={(e) => {
		if (!ondropfile) return;
		e.preventDefault();
		dragging = true;
	}}
	ondragleave={() => (dragging = false)}
	ondrop={(e) => {
		if (!ondropfile) return;
		e.preventDefault();
		dragging = false;
		const file = e.dataTransfer?.files[0];
		if (file) ondropfile(file);
	}}
>
	<Search class="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
	<input
		class="{FIELD} w-full pl-9 {dragging ? 'border-primary ring-3 ring-primary/15' : ''}"
		{placeholder}
		aria-label={placeholder}
		role="combobox"
		aria-expanded={items.length > 0}
		aria-controls="sb-{uid}"
		aria-activedescendant={items.length ? `sb-${uid}-${active}` : undefined}
		bind:value={query}
		oninput={() => {
			open = true;
			active = 0;
		}}
		onfocus={() => (open = true)}
		onblur={() => setTimeout(() => (open = false), 120)}
		onpaste={(e) => {
			const text = e.clipboardData?.getData('text') ?? '';
			if (onpastetext?.(text)) e.preventDefault();
		}}
		{onkeydown}
	/>
	{#if items.length}
		<ul id="sb-{uid}" role="listbox" class="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-border-default bg-surface py-1 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
			{#each items as item, i (item.key)}
				<li id="sb-{uid}-{i}" role="option" aria-selected={i === active}>
					<button
						type="button"
						tabindex="-1"
						class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left {i === active ? 'bg-primary-soft' : 'hover:bg-inset'}"
						onmousedown={(e) => e.preventDefault()}
						onclick={() => pick(item)}
						onmouseenter={() => (active = i)}
					>
						<span class="min-w-0">
							<span class="block truncate text-sm font-semibold text-text-primary">{item.label}</span>
							{#if item.sub}<span class="block truncate text-[11px] text-text-muted">{item.sub}</span>{/if}
						</span>
						{#if item.group}<span class="shrink-0 text-[11px] text-text-muted">{item.group}</span>{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
	{#if error}<p class="mt-1.5 text-xs font-medium text-status-absent" role="alert">{error}</p>{/if}
</div>
