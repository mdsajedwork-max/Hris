<!-- A case decision as one joined square group (Desk Page Pattern v3, P6/P7): the primary action first, then the others.
	 An action with `confirm` asks in place ("Reject this file?" · Yes, reject · Cancel) before it runs; never a browser dialog. -->
<script lang="ts" module>
	export interface Decision {
		label: string;
		run: () => void;
		/** Red text (red fill on its "Yes") */
		danger?: boolean;
		/** Ask this question in place before running */
		confirm?: string;
		disabled?: boolean;
	}
</script>

<script lang="ts">
	let { actions, size = 'lg' }: { actions: Decision[]; size?: 'sm' | 'lg' } = $props();

	let asking = $state<Decision | null>(null);

	const h = $derived(size === 'sm' ? 'h-9 px-4' : 'h-11 px-5');
	const btn = (first: boolean, a?: Decision) =>
		`${h} border text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50 ${first ? '' : '-ml-px'} ${
			first
				? a?.danger
					? 'border-status-absent bg-status-absent text-white hover:bg-status-absent/90'
					: 'border-primary bg-primary text-white hover:bg-primary/90'
				: `border-border-default bg-surface hover:bg-inset ${a?.danger ? 'text-status-absent' : 'text-text-secondary'}`
		}`;

	function pick(a: Decision) {
		if (a.confirm) asking = a;
		else a.run();
	}
</script>

{#if asking}
	{@const a = asking}
	<div class="flex flex-wrap items-center gap-3" role="group" aria-label="Confirm {a.label}">
		<span class="text-xs text-text-secondary">{a.confirm}</span>
		<span class="flex">
			<button type="button" class={btn(true, a)} onclick={() => ((asking = null), a.run())}>Yes, {a.label.toLowerCase()}</button>
			<button type="button" class={btn(false)} onclick={() => (asking = null)}>Cancel</button>
		</span>
	</div>
{:else}
	<span class="flex flex-wrap">
		{#each actions as a, i (a.label)}
			<button type="button" class={btn(i === 0, a)} disabled={a.disabled} onclick={() => pick(a)}>{a.label}</button>
		{/each}
	</span>
{/if}
