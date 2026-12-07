<!-- In person / Online as a radio group (ld-session-delivery): arrow keys move and select, one tab stop -->
<script lang="ts">
	import { MapPin, Video } from '@lucide/svelte';
	import { pill } from '$lib/components/learning-development/learn/pill';
	import type { SessionMode } from '$lib/data/learning-development/training/types';

	let { value, label, onchange }: { value: SessionMode; label: string; onchange: (m: SessionMode) => void } = $props();

	const MODES: { id: SessionMode; text: string }[] = [
		{ id: 'in-person', text: 'In person' },
		{ id: 'online', text: 'Online' }
	];

	function arrow(e: KeyboardEvent) {
		if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
		e.preventDefault();
		const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
		const i = MODES.findIndex((m) => m.id === value);
		const next = MODES[(i + step + MODES.length) % MODES.length].id;
		onchange(next);
		(e.currentTarget as HTMLElement).querySelector<HTMLButtonElement>(`[data-mode="${next}"]`)?.focus();
	}
</script>

<div role="radiogroup" tabindex="-1" aria-label={label} class="flex gap-1" onkeydown={arrow}>
	{#each MODES as m (m.id)}
		<button type="button" role="radio" data-mode={m.id} aria-checked={value === m.id} tabindex={value === m.id ? 0 : -1} class="{pill(value === m.id)} inline-flex items-center gap-1.5" onclick={() => onchange(m.id)}
			>{#if m.id === 'online'}<Video class="h-3.5 w-3.5" />{:else}<MapPin class="h-3.5 w-3.5" />{/if}{m.text}</button
		>
	{/each}
</div>
