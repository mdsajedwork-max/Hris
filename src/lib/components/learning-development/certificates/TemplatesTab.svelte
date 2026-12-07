<!-- FR-5.4 templates: three built-in designs, a default per category, and an optional override per training -->
<script lang="ts">
	import { Select } from '$lib/components/ui';
	import { DESIGNS } from '$lib/data/learning-development/certificates/types';
	import { designFor, givesCertificate } from '$lib/data/learning-development/certificates/rules';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { KIND_LABEL, type DesignId } from '$lib/data/learning-development/training/types';
	import CertificateArt from './CertificateArt.svelte';

	const designOptions = DESIGNS.map((d) => ({ value: d.id, label: d.label }));
	const trainings = $derived(store.trainings.filter(givesCertificate));
	const H = 'text-sm font-bold text-text-primary';
</script>

<div class="space-y-10">
	<section>
		<h3 class={H}>Designs</h3>
		<p class="mb-4 text-xs text-text-muted">Built-in certificate designs. New certificates use the training's design, or its category's.</p>
		<div class="grid gap-5 md:grid-cols-3">
			{#each DESIGNS as d (d.id)}
				<figure class="rounded-xl border border-border-default bg-inset p-3">
					<div class="mx-auto w-fit shadow-[0_4px_14px_rgba(15,23,42,0.12)]"><CertificateArt design={d.id} scale={0.26} /></div>
					<figcaption class="mt-3">
						<p class="text-sm font-semibold text-text-primary">{d.label}</p>
						<p class="text-xs text-text-muted">{d.text}</p>
					</figcaption>
				</figure>
			{/each}
		</div>
	</section>

	<div class="grid gap-10 xl:grid-cols-2">
		<section>
			<h3 class={H}>Category defaults</h3>
			<p class="mb-3 text-xs text-text-muted">Used by every training in the category unless the training chooses its own.</p>
			<ul class="-mx-6 divide-y divide-border-default border-y border-border-default">
				{#each store.categories as c (c.id)}
					<li class="flex items-center justify-between gap-4 px-4 py-2.5">
						<span class="text-sm font-semibold text-text-primary">{c.name}</span>
						<div class="w-40"><Select options={designOptions} bind:value={() => c.certificateDesign, (v) => store.setCategoryDesign(c.id, v as DesignId)} aria-label="Design for {c.name}" /></div>
					</li>
				{/each}
			</ul>
		</section>

		<section>
			<h3 class={H}>Training overrides</h3>
			<p class="mb-3 text-xs text-text-muted">Trainings that give a certificate. Issued certificates keep the design they were issued with.</p>
			{#if trainings.length}
				<ul class="-mx-6 divide-y divide-border-default border-y border-border-default">
					{#each trainings as t (t.id)}
						<li class="flex items-center justify-between gap-4 px-4 py-2.5">
							<div class="min-w-0">
								<p class="truncate text-sm font-semibold text-text-primary">{t.title}</p>
								<p class="text-[11px] text-text-muted">{KIND_LABEL[t.kind]} · {store.categoryName(t.categoryId)} · {t.certificateIssue === 'auto' ? 'Issued automatically' : 'Issued after review'}</p>
							</div>
							<div class="w-48 shrink-0">
								<Select
									options={[{ value: '', label: `Category (${DESIGNS.find((d) => d.id === designFor({ ...t, certificateDesign: undefined }, store.categories))?.label})` }, ...designOptions]}
									bind:value={() => t.certificateDesign ?? '', (v) => store.setTrainingDesign(t.id, (v || undefined) as DesignId | undefined)}
									aria-label="Design for {t.title}"
								/>
							</div>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="text-xs text-text-muted">No training gives a certificate yet.</p>
			{/if}
		</section>
	</div>
</div>
