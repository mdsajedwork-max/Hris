<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tick } from 'svelte';
	import { X } from '@lucide/svelte';
	import DotBuild from './DotBuild.svelte';

	interface Props {
		open?: boolean;
		title?: string;
		subtitle?: string;
		maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
		closeOnClickOutside?: boolean;
		/** 'dots': a white dot matrix builds the modal from its bottom-right corner to its top-left, and breaks apart on close */
		reveal?: 'dots';
		children?: Snippet;
		footer?: Snippet;
		/** The user asked to close */
		onclose?: () => void;
		/** The modal is gone from the screen (after the dissolve with `reveal`, at once without) */
		onclosed?: () => void;
	}

	let {
		open = $bindable(false),
		title,
		subtitle,
		maxWidth = 'md',
		closeOnClickOutside = true,
		reveal,
		children,
		footer,
		onclose,
		onclosed
	}: Props = $props();

	const maxWidthClasses = {
		sm: 'max-w-sm',
		md: 'max-w-md',
		lg: 'max-w-lg',
		xl: 'max-w-xl'
	};

	function close() {
		open = false;
		onclose?.();
		if (!reveal) onclosed?.();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) {
			close();
		}
	}

	function handleBackdropClick(event: MouseEvent) {
		if (closeOnClickOutside && event.target === event.currentTarget) {
			close();
		}
	}

	// --- Dot build (only with `reveal`) ---------------------------------------------------------
	/** Still on screen: true from open until the dissolve has finished */
	let shown = $state(false);
	let leaving = $state(false);
	/** 'dots' while the card is being built, 'card' once it is showing */
	let phase = $state<'dots' | 'card'>('dots');
	let dotMode = $state<'in' | 'out' | null>(null);
	let reduced = false;
	let rect = $state<DOMRect | null>(null);
	let cardEl = $state<HTMLDivElement>();

	$effect(() => {
		if (!reveal) return;
		if (open && (!shown || leaving)) build();
		else if (!open && shown && !leaving) dissolve();
	});

	async function build() {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		leaving = false;
		phase = reduced ? 'card' : 'dots';
		dotMode = null;
		shown = true;
		await tick();
		if (reduced || !cardEl) return showCard();
		rect = cardEl.getBoundingClientRect();
		dotMode = 'in';
	}

	function showCard() {
		phase = 'card';
		// Focus moves into the modal once its content is there
		requestAnimationFrame(() => cardEl?.querySelector<HTMLElement>('input, textarea, select, button:not([aria-label="Close modal"])')?.focus({ preventScroll: true }));
	}

	async function dissolve() {
		leaving = true;
		if (reduced) return setTimeout(finish, 150);
		if (cardEl) rect = cardEl.getBoundingClientRect();
		dotMode = null;
		await tick();
		dotMode = 'out';
	}

	function finish() {
		shown = false;
		leaving = false;
		dotMode = null;
		onclosed?.();
	}

	/** Numbers the header, the content rows and the footer so they appear one after another */
	function stagger(node: HTMLElement) {
		const body = node.querySelector<HTMLElement>('[data-reveal-body]');
		const inner = body?.children.length === 1 ? (body.children[0] as HTMLElement) : body;
		const items = [node.querySelector('[data-reveal-head]'), ...Array.from(inner?.children ?? []), node.querySelector('[data-reveal-foot]')];
		items
			.filter((el): el is HTMLElement => el instanceof HTMLElement)
			.forEach((el, i) => {
				el.classList.add('reveal-item');
				el.style.setProperty('--i', String(i));
			});
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet head()}
	{#if title}
		<div class="flex items-center justify-between px-6 py-4 border-b border-border-subtle" data-reveal-head>
			<div>
				<h3 id="modal-title" class="text-base font-bold text-text-primary">{title}</h3>
				{#if subtitle}
					<p class="text-xs text-text-muted mt-0.5">{subtitle}</p>
				{/if}
			</div>

			<button
				type="button"
				onclick={close}
				class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-inset transition-colors"
				aria-label="Close modal"
			>
				<X class="w-4 h-4" />
			</button>
		</div>
	{/if}
{/snippet}

{#snippet body()}
	<div class="p-6 max-h-[75vh] overflow-y-auto" data-reveal-body>
		{#if children}
			{@render children()}
		{/if}
	</div>

	{#if footer}
		<div
			class="px-6 py-3.5 border-t border-border-subtle bg-surface-alt/50 flex items-center justify-end gap-3"
			data-reveal-foot
		>
			{@render footer()}
		</div>
	{/if}
{/snippet}

{#if !reveal}
	{#if open}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs transition-opacity duration-200"
			onclick={handleBackdropClick}
			role="presentation"
		>
			<div
				class="relative w-full {maxWidthClasses[
					maxWidth
				]} bg-surface rounded-2xl border border-border-default shadow-[0_10px_30px_rgba(15,23,42,0.2)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.6)] overflow-hidden transition-all duration-200 scale-100 animate-in fade-in zoom-in-95"
				role="dialog"
				aria-modal="true"
				aria-labelledby={title ? 'modal-title' : undefined}
			>
				{@render head()}
				{@render body()}
			</div>
		</div>
	{/if}
{:else if shown}
	<!-- The backdrop fades in while the card builds and out while it dissolves -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs transition-opacity {leaving ? 'opacity-0 duration-300' : phase === 'card' || dotMode === 'in' ? 'opacity-100 duration-700' : 'opacity-0'}"
		onclick={handleBackdropClick}
		role="presentation"
	>
		{#if dotMode && rect}
			{#key dotMode}
				<DotBuild target={rect} mode={dotMode} onphase={(p) => (p === 'card' ? showCard() : finish())} />
			{/key}
		{/if}
		<div
			bind:this={cardEl}
			use:stagger
			class="dot-card relative w-full {maxWidthClasses[maxWidth]} bg-surface rounded-2xl border border-border-default shadow-[0_10px_30px_rgba(15,23,42,0.2)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.6)] overflow-hidden transition-opacity {phase === 'card' && !leaving ? 'revealing opacity-100 duration-200' : 'opacity-0 duration-150'}"
			role="dialog"
			aria-modal="true"
			aria-labelledby={title ? 'modal-title' : undefined}
		>
			{@render head()}
			{@render body()}
		</div>
	</div>
{/if}

<style>
	/* Content rows rise and fade in one after another once the card has formed */
	.dot-card :global(.reveal-item) {
		opacity: 0;
	}
	.dot-card.revealing :global(.reveal-item) {
		animation: reveal-rise 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--i, 0) * 60ms);
	}
	@keyframes reveal-rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.dot-card.revealing :global(.reveal-item) {
			animation: none;
			opacity: 1;
		}
	}
</style>
