<script lang="ts">
	import { RATING_PRESETS } from '$lib/data/appraisalMockData';
	import { isValidRating } from '$lib/appraisal/scoring';
	import { inputClass } from './styles';

	interface Props {
		/** Whole percentage 0-100, undefined when not rated */
		value?: number;
		disabled?: boolean;
		label: string;
		id: string;
		onchange: (value: number | undefined) => void;
	}

	let { value, disabled = false, label, id, onchange }: Props = $props();

	const isPreset = (v: number | undefined) => RATING_PRESETS.some((p) => p.value === v);

	// Custom mode when a stored value is not a preset, or the user chose Custom
	let customOpen = $state(false);
	let customText = $state('');
	let error = $state('');

	$effect.pre(() => {
		if (value != null && !isPreset(value)) {
			customOpen = true;
			customText = String(value);
		}
	});

	const customActive = $derived(customOpen || (value != null && !isPreset(value)));

	function pickPreset(v: number) {
		customOpen = false;
		customText = '';
		error = '';
		onchange(v);
	}

	function openCustom() {
		customOpen = true;
		customText = value != null ? String(value) : '';
		error = '';
	}

	function onCustomInput(text: string) {
		customText = text;
		if (text.trim() === '') {
			error = '';
			onchange(undefined);
			return;
		}
		const n = Number(text);
		if (!isValidRating(n)) {
			error = 'Enter a whole number from 0 to 100.';
			onchange(undefined);
			return;
		}
		error = '';
		onchange(n);
	}

	const segment = (selected: boolean) =>
		`flex flex-col items-center justify-center h-14 rounded-lg border text-xs transition-all duration-150 outline-none focus-visible:ring-3 focus-visible:ring-primary/25 ${
			selected
				? 'bg-primary border-primary text-white shadow-sm'
				: 'bg-surface border-border-default text-text-secondary hover:border-slate-300 dark:hover:border-slate-600 hover:bg-surface-alt'
		} ${disabled ? 'cursor-not-allowed opacity-60 hover:bg-surface' : 'cursor-pointer'}`;
</script>

<div class="space-y-2">
	<!-- 5 presets + Custom (radio group semantics) -->
	<div role="radiogroup" aria-label={label} class="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
		{#each RATING_PRESETS as p (p.value)}
			{@const selected = !customActive && value === p.value}
			<button type="button" role="radio" aria-checked={selected} {disabled} onclick={() => pickPreset(p.value)} class={segment(selected)}>
				<span class="text-base font-bold leading-5">{p.value}%</span>
				<span class="text-[11px] font-medium leading-4 {selected ? 'text-white/90' : 'text-text-muted'}">{p.label}</span>
			</button>
		{/each}
		<button type="button" role="radio" aria-checked={customActive} {disabled} onclick={openCustom} class={segment(customActive)}>
			<span class="text-base font-bold leading-5">{customActive && value != null ? `${value}%` : '—'}</span>
			<span class="text-[11px] font-medium leading-4 {customActive ? 'text-white/90' : 'text-text-muted'}">Custom</span>
		</button>
	</div>

	{#if customActive}
		<div class="max-w-[200px]">
			<label for={id} class="block text-[13px] font-semibold text-text-primary mb-1.5">Custom rating</label>
			<div class="relative flex items-center">
				<input
					{id}
					type="number"
					inputmode="numeric"
					min="0"
					max="100"
					step="1"
					{disabled}
					value={customText}
					oninput={(e) => onCustomInput(e.currentTarget.value)}
					aria-invalid={!!error}
					placeholder="0–100"
					class="{inputClass(!!error)} pr-9"
				/>
				<span class="absolute right-3.5 text-sm text-text-muted pointer-events-none">%</span>
			</div>
			{#if error}
				<p class="mt-1 text-xs text-status-absent font-medium">{error}</p>
			{/if}
		</div>
	{/if}
</div>
