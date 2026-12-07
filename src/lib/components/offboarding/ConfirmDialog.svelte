<script lang="ts">
	interface Props {
		title: string;
		body: string;
		confirmLabel?: string;
		tone?: 'primary' | 'danger';
		/** Optional mandatory text input (query / reason) */
		input?: { label: string; placeholder?: string };
		onConfirm: (text: string) => void;
		onCancel: () => void;
	}

	let { title, body, confirmLabel = 'Confirm', tone = 'primary', input, onConfirm, onCancel }: Props = $props();

	let text = $state('');
	let blocked = $derived(!!input && !text.trim());
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') {
			onCancel();
			e.preventDefault();
		}
	}}
/>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={title}>
	<div class="w-full max-w-md rounded-xl border border-border-default bg-surface p-5 shadow-lg space-y-3">
		<h3 class="text-sm font-extrabold text-text-primary">{title}</h3>
		<p class="text-xs text-text-muted whitespace-pre-line">{body}</p>
		{#if input}
			<label class="block space-y-1">
				<span class="text-[11px] font-bold text-text-primary">{input.label} <span class="text-status-absent-text">*</span></span>
				<!-- svelte-ignore a11y_autofocus -->
				<textarea
					bind:value={text}
					rows="3"
					autofocus
					placeholder={input.placeholder}
					class="w-full p-2.5 text-xs bg-inset border border-border-default rounded-lg text-text-primary outline-none focus:ring-2 focus:ring-primary/30 resize-none"
				></textarea>
			</label>
		{/if}
		<div class="flex justify-end gap-2 pt-1">
			<button
				type="button"
				onclick={onCancel}
				class="h-9 px-3.5 rounded-lg border border-border-default hover:bg-inset text-xs font-bold text-text-primary cursor-pointer"
			>
				Cancel
			</button>
			<button
				type="button"
				disabled={blocked}
				onclick={() => onConfirm(text.trim())}
				class="h-9 px-3.5 rounded-lg text-white text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed {tone === 'danger'
					? 'bg-status-absent hover:opacity-90'
					: 'bg-primary hover:bg-primary-strong'}"
			>
				{confirmLabel}
			</button>
		</div>
	</div>
</div>
