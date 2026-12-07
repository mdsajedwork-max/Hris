<script lang="ts">
	import { goto } from '$app/navigation';
	import { ArrowRight, FileText } from '@lucide/svelte';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Clock01Icon, PackageIcon, Wallet01Icon, Mail01Icon } from '@hugeicons/core-free-icons';
	import { onMount } from 'svelte';
	import { rowAction } from '$lib/components/ui/tabs';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import { EDGE_GRID } from '$lib/components/self-exit/shared/edge';
	import Tracker from '$lib/components/self-exit/tracker/Tracker.svelte';
	import { exitRequest } from '$lib/data/self-exit/request.svelte';
	import { HEADS_UP, journeySteps } from '$lib/data/self-exit/content';

	const steps = journeySteps();

	const headIcons = [Clock01Icon, PackageIcon, Wallet01Icon];

	onMount(() => exitRequest.load());

	function start() {
		goto('/offboarding-management/self-exit-process/apply');
	}

</script>

<svelte:head>
	<title>Self exit process — HRIS Enterprise</title>
</svelte:head>

{#if exitRequest.ready && exitRequest.current}
	<Tracker />
{:else if exitRequest.ready}
	<div class="space-y-6">
		<PageHero title="Leaving the company? We'll guide you through it." sub="One clear path, with every step tracked for you. Starting is quick and nothing is final until you submit." />

		<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
			<section class="min-w-0 p-6 pt-6" aria-label="Before you start">
				<div class="-mx-6 flex flex-wrap items-stretch border-b border-border-default">
					<h2 class="flex h-14 items-center px-6 text-sm font-semibold text-text-primary">Before you start</h2>
					<span class="ml-auto flex items-stretch">
						<!-- No document link yet, as before -->
						<button type="button" class="inline-flex h-14 items-center gap-1.5 border-l border-border-default px-5 text-sm font-semibold text-text-secondary outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25">
							<FileText class="h-4 w-4" /> Read documents
						</button>
						<button type="button" class={rowAction()} onclick={start}>Start exit process <ArrowRight class="h-4 w-4" /></button>
					</span>
				</div>

				<div class="-mx-6 bg-inset/50 px-6 py-8">
				<h3 class="-mx-6 bg-emerald-50 px-6 py-3 text-center text-sm font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">Good to know</h3>
					<ul class="{EDGE_GRID} sm:grid-cols-2 xl:grid-cols-4">
						{#each HEADS_UP as h, i (h.title)}
							<li class="flex gap-4 bg-[color-mix(in_oklab,var(--color-inset)_50%,var(--color-surface))] px-6 py-4">
								<HugeiconsIcon icon={headIcons[i]} size={18} class="mt-0.5 shrink-0 text-text-muted" />
								<div>
									<p class="text-sm font-semibold text-text-primary">{h.title}</p>
									<p class="text-xs text-text-secondary">{h.text}</p>
								</div>
							</li>
						{/each}
						<li class="flex gap-4 bg-[color-mix(in_oklab,var(--color-inset)_50%,var(--color-surface))] px-6 py-4">
							<HugeiconsIcon icon={Mail01Icon} size={18} class="mt-0.5 shrink-0 text-text-muted" />
							<div>
								<p class="text-sm font-semibold text-text-primary">Not sure yet?</p>
								<p class="text-xs text-text-secondary">Talk to your HR partner before you start.</p>
							</div>
						</li>
					</ul>
				</div>
				<div class="relative -mx-6 overflow-hidden bg-emerald-600 px-6 py-3 text-center">
						<span
							aria-hidden="true"
							class="pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-30"
							style="background-image: radial-gradient(rgb(255 255 255) 1px, transparent 1.5px); background-size: 10px 10px; mask-image: linear-gradient(to left, #000, transparent);"
						></span>
						<h3 class="relative text-sm font-bold text-white">Your journey</h3>
					</div>
					<ol class="{EDGE_GRID} sm:grid-cols-2 xl:grid-cols-4">
						{#each steps as s, i (s.title)}
							<li class="bg-surface px-6 py-5">
								<div class="flex items-start justify-between">
									<span class="text-4xl font-extrabold leading-none text-text-muted/40">{String(i + 1).padStart(2, '0')}</span>
									<span class="text-right text-[11px] font-medium text-text-muted">{s.owner}</span>
								</div>
								<h3 class="mt-4 text-base font-bold text-text-primary">{s.title}</h3>
								<p class="mt-1 text-xs text-text-secondary">{s.description}</p>
							</li>
						{/each}
					</ol>
			</section>
		</div>
	</div>
{/if}
