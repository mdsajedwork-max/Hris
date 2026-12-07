<!-- Engagement (FDD-02 FR-8.1 to 8.4; design D10): Rewards, Redemptions, FAQ, Circulars and Quotes as Learn-style tabs flush under
	 the hero (as on Enrollment and Certificates), the tab's Add button flush right; gifts out of stock as strips under the tabs.
	 The four catalogues stay admin tables, edge to edge: editable data-entry grids with row actions. -->
<script lang="ts">
	import { page } from '$app/state';
	import { Pencil, Plus, Trash2 } from '@lucide/svelte';
	import { Gift as GiftIcon, HelpCircle, Megaphone, Quote as QuoteIcon, Award } from '@lucide/svelte';
	import { Badge, Button, Checkbox, Input, Modal, Select, Textarea, Toggle } from '$lib/components/ui';
	import PageHero from '$lib/components/exit-cases/PageHero.svelte';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { mainCount, mainTab } from '$lib/components/learning-development/learn/pill';
	import MediaImg from '$lib/components/learning-development/content/MediaImg.svelte';
	import ReasonModal from '$lib/components/learning-development/certificates/ReasonModal.svelte';
	import { formatDateTime } from '$lib/data/offboardingDates';
	import { CATEGORIES, DEPARTMENTS, DESIGNATIONS, employeeById } from '$lib/data/learning-development/employees';
	import { putFile } from '$lib/data/learning-development/media';
	import { audienceText, imageError } from '$lib/data/learning-development/library/rules';
	import { emptyAudience, type LibraryAudience } from '$lib/data/learning-development/library/types';
	import { engagementStore as store } from '$lib/data/learning-development/engagement/store.svelte';
	import { giftErrors } from '$lib/data/learning-development/engagement/rules';
	import { CIRCULAR_CATEGORIES, REDEMPTION_LABEL, type Circular, type Faq, type Gift, type Quote, type RedemptionStatus } from '$lib/data/learning-development/engagement/types';
	import type { BadgeStatus } from '$lib/components/ui/Badge.svelte';

	const BASE = '/learning-development/engagement';
	const TABS = [
		{ id: 'rewards', label: 'Rewards', icon: GiftIcon },
		{ id: 'redemptions', label: 'Redemptions', icon: Award },
		{ id: 'faq', label: 'FAQ', icon: HelpCircle },
		{ id: 'circulars', label: 'Circulars', icon: Megaphone },
		{ id: 'quotes', label: 'Quotes', icon: QuoteIcon }
	] as const;
	type Tab = (typeof TABS)[number]['id'];
	const RED_BADGE: Record<RedemptionStatus, BadgeStatus> = { pending: 'Late', approved: 'Movement', rejected: 'Absent', fulfilled: 'Present' };

	const tab = $derived<Tab>(TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'rewards');
	const pending = $derived(store.redemptions.filter((r) => r.status === 'pending').length);
	const outOfStock = $derived(store.gifts.filter((g) => g.active && g.stock <= 0));
	const redemptions = $derived([...store.redemptions].sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending') || b.at.localeCompare(a.at)));

	// One editor at a time: the item being added or edited, a copy until saved
	let gift = $state<Gift | null>(null);
	let faq = $state<Faq | null>(null);
	let circular = $state<Circular | null>(null);
	let quote = $state<Quote | null>(null);
	let errors = $state<Record<string, string>>({});
	let note = $state('');
	let rejecting = $state('');

	const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
	function del(kind: 'gifts' | 'faqs' | 'circulars' | 'quotes', id: string, name: string) {
		if (!confirm(`Delete "${name}"?`)) return;
		note = store.remove(kind, id);
	}

	async function pickImage(e: Event) {
		const f = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!f || !gift) return;
		const err = imageError(f);
		errors = err ? { ...errors, image: err } : { ...errors, image: '' };
		if (!err) gift.imageId = await putFile(f);
	}
	function saveGift() {
		if (!gift) return;
		errors = giftErrors(gift);
		if (Object.keys(errors).length) return;
		store.upsert('gifts', { ...gift, name: gift.name.trim(), stock: Number(gift.stock), points: Number(gift.points) });
		gift = null;
	}
	function saveFaq() {
		if (!faq) return;
		errors = { ...(!faq.question.trim() ? { question: 'Enter the question' } : {}), ...(!faq.answer.trim() ? { answer: 'Enter the answer' } : {}) };
		if (Object.keys(errors).length) return;
		store.upsert('faqs', { ...faq, order: Number(faq.order) || 1 });
		faq = null;
	}
	function saveCircular() {
		if (!circular) return;
		errors = { ...(!circular.title.trim() ? { title: 'Enter a title' } : {}), ...(!circular.body.trim() ? { body: 'Enter the text' } : {}) };
		if (Object.keys(errors).length) return;
		store.upsert('circulars', { ...circular, link: circular.link?.trim() || undefined });
		circular = null;
	}
	function saveQuote() {
		if (!quote) return;
		errors = !quote.text.trim() ? { text: 'Enter the quote' } : {};
		if (Object.keys(errors).length) return;
		store.upsert('quotes', quote);
		quote = null;
	}
	const AUDIENCE: { key: keyof LibraryAudience; label: string; values: readonly string[] }[] = [
		{ key: 'departments', label: 'Departments', values: DEPARTMENTS },
		{ key: 'designations', label: 'Designations', values: DESIGNATIONS },
		{ key: 'categories', label: 'Employee categories', values: CATEGORIES }
	];
	function toggleAudience(key: keyof LibraryAudience, v: string, on: boolean) {
		if (!circular) return;
		circular.audience[key] = on ? [...circular.audience[key], v] : circular.audience[key].filter((x) => x !== v);
	}

	// The tab's Add button, flush right in the tab row
	const ADD: Partial<Record<Tab, { label: string; open: () => void }>> = {
		rewards: { label: 'Add gift', open: () => (gift = { id: '', name: '', description: '', stock: 10, points: 100, active: true }) },
		faq: { label: 'Add question', open: () => (faq = { id: '', question: '', answer: '', order: store.faqs.length + 1, active: true }) },
		circulars: { label: 'Add circular', open: () => (circular = { id: '', title: '', body: '', category: 'Circular', audience: emptyAudience(), at: new Date().toISOString(), active: true }) },
		quotes: { label: 'Add quote', open: () => (quote = { id: '', text: '', author: '', active: true }) }
	};
	const count = (id: Tab) => (id === 'rewards' ? store.gifts.length : id === 'redemptions' ? pending : id === 'faq' ? store.faqs.length : id === 'circulars' ? store.circulars.length : store.quotes.length);

	const TH = 'px-4 py-3 font-semibold';
	const TD = 'px-4 py-3';
	const ICON_BTN = 'rounded p-1.5 text-text-muted hover:bg-inset hover:text-text-primary';
</script>

<div class="space-y-6">
	<PageHero title="Engagement" eyebrow="Learning &amp; Development · Manage" sub="Rewards learners buy with points, and the FAQ, circulars and quotes they see." />

	<div class="-mt-12 overflow-hidden rounded-b-xl bg-surface">
	<section class="min-w-0 p-6 pt-6" aria-label="Engagement">
	<!-- Main tabs in the Learn style, flush under the hero; the tab's Add button full height, flush right, square -->
	<nav class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" aria-label="Engagement">
		{#each TABS as t (t.id)}
			<a href="{BASE}?tab={t.id}" aria-current={tab === t.id ? 'page' : undefined} class={mainTab(tab === t.id)}>
				<t.icon class="mr-1 h-4 w-4" />{t.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(tab === t.id)}>{count(t.id)}</span>
			</a>
		{/each}
		{#if ADD[tab]}
			<button type="button" class="ml-auto inline-flex h-14 items-center gap-1.5 bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90" onclick={() => ((errors = {}), (note = ''), ADD[tab]!.open())}><Plus class="h-4 w-4" />{ADD[tab]!.label}</button>
		{/if}
	</nav>
	{#each outOfStock as g (g.id)}
		<button type="button" class="-mx-6 flex w-[calc(100%+3rem)] items-center gap-2 border-b border-status-absent-text/20 bg-status-absent-bg px-6 py-2.5 text-left text-sm font-medium text-status-absent-text hover:underline" onclick={() => ((errors = {}), (gift = copy(g)))}>Out of stock · {g.name}: learners can't redeem it. Add stock or deactivate it</button>
	{/each}

	<div class="mt-6 space-y-4">
	{#if note}<p class="rounded-lg bg-status-late-bg px-3 py-2 text-sm text-status-late-text">{note}</p>{/if}

	{#snippet activeCell(kind: 'gifts' | 'faqs' | 'circulars' | 'quotes', id: string, active: boolean)}
		<button type="button" class="text-xs font-semibold {active ? 'text-status-present-text' : 'text-text-muted'} hover:underline" onclick={() => store.toggle(kind, id)}>{active ? 'Active' : 'Inactive'}</button>
	{/snippet}

	{#if tab === 'redemptions'}
		{#if redemptions.length}
			<div class="-mx-6 grid gap-px border-y border-border-default bg-border-default sm:grid-cols-2 2xl:grid-cols-3" data-guide="redemptions">
				{#each redemptions as r (r.id)}
					{@const e = employeeById(r.employeeId)}
					<div class="flex flex-col bg-surface p-5">
						<div class="flex items-start justify-between gap-3">
							<div class="min-w-0">
								<p class="truncate text-sm font-bold text-text-primary">{e?.name ?? r.employeeId}</p>
								<p class="truncate text-[11px] text-text-muted">{r.employeeId} · {e?.department}</p>
							</div>
							<Badge status={RED_BADGE[r.status]} label={REDEMPTION_LABEL[r.status]} class="shrink-0" />
						</div>
						<p class="mt-3 text-xs font-semibold text-text-primary">{store.giftById(r.giftId)?.name ?? '—'} · {r.points} points</p>
						<p class="mt-1 text-xs text-text-muted">Asked {formatDateTime(r.at)}{r.decision?.note ? ` · ${r.decision.note}` : ''}</p>
						{#if r.status === 'pending'}
							<div class="mt-auto flex pt-4">
								<button type="button" class="h-11 border border-primary bg-primary px-5 text-sm font-semibold text-white outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => (note = store.approve(r.id))}>Approve</button>
								<button type="button" class="h-11 border border-border-default bg-surface px-5 text-sm font-semibold text-text-secondary outline-none transition-colors hover:bg-inset hover:text-status-absent focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => (rejecting = r.id)}>Reject</button>
							</div>
						{:else if r.status === 'approved'}
							<div class="mt-auto pt-4"><Button size="sm" variant="outline" onclick={() => store.fulfil(r.id)}>Mark handed over</Button></div>
						{/if}
					</div>
				{/each}
			</div>
		{:else}
			<p class="-mx-6 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">No redemption requests yet.</p>
		{/if}
	{:else}
	<div class="-mx-6 overflow-x-auto border-b border-border-default">
		{#if tab === 'rewards'}
			<table class="w-full min-w-[720px] text-sm">
				<thead class="border-y border-border-default text-left text-[11px] uppercase tracking-wider text-text-muted"><tr><th class={TH}>Gift</th><th class="{TH} text-right">Points</th><th class="{TH} text-right">Stock</th><th class={TH}>Status</th><th class={TH}></th></tr></thead>
				<tbody class="divide-y divide-border-default">
					{#each store.gifts as g (g.id)}
						<tr>
							<td class={TD}>
								<span class="flex items-center gap-3">
									<span class="h-10 w-14 shrink-0 overflow-hidden rounded-md bg-inset">{#if g.imageId}<MediaImg id={g.imageId} class="h-full w-full object-cover" />{/if}</span>
									<span class="min-w-0"><span class="font-semibold text-text-primary">{g.name}</span><br /><span class="line-clamp-1 text-xs text-text-muted">{g.description}</span></span>
								</span>
							</td>
							<td class="{TD} text-right tabular-nums">{g.points}</td>
							<td class="{TD} text-right tabular-nums {g.stock ? '' : 'font-semibold text-status-absent-text'}">{g.stock}</td>
							<td class={TD}>{@render activeCell('gifts', g.id, g.active)}</td>
							<td class="{TD} text-right">
								<button type="button" class={ICON_BTN} aria-label="Edit {g.name}" onclick={() => ((errors = {}), (gift = copy(g)))}><Pencil class="h-4 w-4" /></button>
								<button type="button" class={ICON_BTN} aria-label="Delete {g.name}" onclick={() => del('gifts', g.id, g.name)}><Trash2 class="h-4 w-4" /></button>
							</td>
						</tr>
					{:else}<tr><td colspan="5" class="px-4 py-10 text-center text-text-muted">No gifts yet.</td></tr>{/each}
				</tbody>
			</table>
		{:else if tab === 'faq'}
			<table class="w-full min-w-[640px] text-sm">
				<thead class="border-y border-border-default text-left text-[11px] uppercase tracking-wider text-text-muted"><tr><th class="{TH} w-16 text-right">Order</th><th class={TH}>Question</th><th class={TH}>Status</th><th class={TH}></th></tr></thead>
				<tbody class="divide-y divide-border-default">
					{#each [...store.faqs].sort((a, b) => a.order - b.order) as f (f.id)}
						<tr class="align-top">
							<td class="{TD} text-right tabular-nums">{f.order}</td>
							<td class={TD}><span class="font-semibold text-text-primary">{f.question}</span><br /><span class="line-clamp-2 text-xs text-text-muted">{f.answer}</span></td>
							<td class={TD}>{@render activeCell('faqs', f.id, f.active)}</td>
							<td class="{TD} text-right">
								<button type="button" class={ICON_BTN} aria-label="Edit question" onclick={() => ((errors = {}), (faq = copy(f)))}><Pencil class="h-4 w-4" /></button>
								<button type="button" class={ICON_BTN} aria-label="Delete question" onclick={() => del('faqs', f.id, f.question)}><Trash2 class="h-4 w-4" /></button>
							</td>
						</tr>
					{:else}<tr><td colspan="4" class="px-4 py-10 text-center text-text-muted">No questions yet.</td></tr>{/each}
				</tbody>
			</table>
		{:else if tab === 'circulars'}
			<table class="w-full min-w-[720px] text-sm">
				<thead class="border-y border-border-default text-left text-[11px] uppercase tracking-wider text-text-muted"><tr><th class={TH}>Circular</th><th class={TH}>For</th><th class={TH}>Posted</th><th class={TH}>Status</th><th class={TH}></th></tr></thead>
				<tbody class="divide-y divide-border-default">
					{#each [...store.circulars].sort((a, b) => b.at.localeCompare(a.at)) as c (c.id)}
						<tr class="align-top">
							<td class={TD}><span class="font-semibold text-text-primary">{c.title}</span><br /><span class="text-xs text-text-muted">{c.category}</span></td>
							<td class="{TD} text-text-secondary">{audienceText(c.audience)}</td>
							<td class="{TD} text-text-secondary">{formatDateTime(c.at)}</td>
							<td class={TD}>{@render activeCell('circulars', c.id, c.active)}</td>
							<td class="{TD} text-right">
								<button type="button" class={ICON_BTN} aria-label="Edit {c.title}" onclick={() => ((errors = {}), (circular = copy(c)))}><Pencil class="h-4 w-4" /></button>
								<button type="button" class={ICON_BTN} aria-label="Delete {c.title}" onclick={() => del('circulars', c.id, c.title)}><Trash2 class="h-4 w-4" /></button>
							</td>
						</tr>
					{:else}<tr><td colspan="5" class="px-4 py-10 text-center text-text-muted">No circulars yet.</td></tr>{/each}
				</tbody>
			</table>
		{:else}
			<table class="w-full min-w-[600px] text-sm">
				<thead class="border-y border-border-default text-left text-[11px] uppercase tracking-wider text-text-muted"><tr><th class={TH}>Quote</th><th class={TH}>Status</th><th class={TH}></th></tr></thead>
				<tbody class="divide-y divide-border-default">
					{#each store.quotes as q (q.id)}
						<tr class="align-top">
							<td class={TD}><span class="text-text-primary">“{q.text}”</span>{#if q.author}<br /><span class="text-xs text-text-muted">{q.author}</span>{/if}</td>
							<td class={TD}>{@render activeCell('quotes', q.id, q.active)}</td>
							<td class="{TD} text-right">
								<button type="button" class={ICON_BTN} aria-label="Edit quote" onclick={() => ((errors = {}), (quote = copy(q)))}><Pencil class="h-4 w-4" /></button>
								<button type="button" class={ICON_BTN} aria-label="Delete quote" onclick={() => del('quotes', q.id, q.text.slice(0, 40))}><Trash2 class="h-4 w-4" /></button>
							</td>
						</tr>
					{:else}<tr><td colspan="3" class="px-4 py-10 text-center text-text-muted">No quotes yet.</td></tr>{/each}
				</tbody>
			</table>
		{/if}
	</div>
	{/if}
	</div>
	</section>
	</div>
</div>

<!-- Editors -->
<Modal open={!!gift} title={gift?.id ? 'Edit gift' : 'Add gift'} maxWidth="md" reveal="dots" onclose={() => (gift = null)}>
	{#if gift}
		<div class="space-y-4">
			<Input label="Name" required bind:value={gift.name} error={errors.name} />
			<Textarea label="Description" rows={2} bind:value={gift.description} />
			<div class="grid gap-4 sm:grid-cols-2">
				<Input label="Points needed" type="number" min="1" step="10" required bind:value={gift.points} error={errors.points} />
				<Input label="Stock" type="number" min="0" step="1" required bind:value={gift.stock} error={errors.stock} />
			</div>
			<div>
				<p class="mb-1 text-sm font-semibold text-text-primary">Image</p>
				<div class="flex items-center gap-3">
					<span class="h-14 w-20 shrink-0 overflow-hidden rounded-md bg-inset">{#if gift.imageId}<MediaImg id={gift.imageId} class="h-full w-full object-cover" />{/if}</span>
					<input type="file" accept="image/png,image/jpeg,image/webp" class="text-xs text-text-secondary" onchange={pickImage} aria-label="Gift image" />
				</div>
				{#if errors.image}<p class="mt-1 text-xs text-status-absent-text">{errors.image}</p>{/if}
			</div>
			<Toggle label="Active" helperText="Inactive gifts are hidden from learners." bind:checked={gift.active} />
		</div>
	{/if}
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (gift = null)}>Cancel</Button>
		<GlowCta size="sm" onclick={saveGift}>Save</GlowCta>
	{/snippet}
</Modal>

<Modal open={!!faq} title={faq?.id ? 'Edit question' : 'Add question'} maxWidth="md" reveal="dots" onclose={() => (faq = null)}>
	{#if faq}
		<div class="space-y-4">
			<Input label="Question" required bind:value={faq.question} error={errors.question} />
			<Textarea label="Answer" required rows={4} bind:value={faq.answer} error={errors.answer} />
			<div class="max-w-[160px]"><Input label="Order" type="number" min="1" step="1" bind:value={faq.order} /></div>
		</div>
	{/if}
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (faq = null)}>Cancel</Button>
		<GlowCta size="sm" onclick={saveFaq}>Save</GlowCta>
	{/snippet}
</Modal>

<Modal open={!!circular} title={circular?.id ? 'Edit circular' : 'Add circular'} maxWidth="lg" reveal="dots" onclose={() => (circular = null)}>
	{#if circular}
		<div class="space-y-4">
			<Input label="Title" required bind:value={circular.title} error={errors.title} />
			<Textarea label="Text" required rows={4} bind:value={circular.body} error={errors.body} />
			<div class="grid gap-4 sm:grid-cols-2">
				<Select label="Category" options={CIRCULAR_CATEGORIES.map((c) => ({ value: c, label: c }))} bind:value={circular.category} />
				<Input label="Related link" type="url" placeholder="Optional" bind:value={circular.link} />
			</div>
			<div>
				<p class="text-sm font-semibold text-text-primary">Who sees it</p>
				<p class="mb-2 text-xs text-text-muted">{audienceText(circular.audience)}. Anyone matching a ticked value sees it; nothing ticked is everyone.</p>
				<div class="grid gap-4 sm:grid-cols-3">
					{#each AUDIENCE as g (g.key)}
						<div class="space-y-1.5">
							<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{g.label}</p>
							{#each g.values as v (v)}
								<Checkbox label={v} bind:checked={() => circular!.audience[g.key].includes(v), (on) => toggleAudience(g.key, v, on)} />
							{/each}
						</div>
					{/each}
				</div>
			</div>
		</div>
	{/if}
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (circular = null)}>Cancel</Button>
		<GlowCta size="sm" onclick={saveCircular}>Save</GlowCta>
	{/snippet}
</Modal>

<Modal open={!!quote} title={quote?.id ? 'Edit quote' : 'Add quote'} maxWidth="md" reveal="dots" onclose={() => (quote = null)}>
	{#if quote}
		<div class="space-y-4">
			<Textarea label="Quote" required rows={3} bind:value={quote.text} error={errors.text} />
			<Input label="Author" bind:value={quote.author} />
		</div>
	{/if}
	{#snippet footer()}
		<Button variant="outline" size="sm" onclick={() => (quote = null)}>Cancel</Button>
		<GlowCta size="sm" onclick={saveQuote}>Save</GlowCta>
	{/snippet}
</Modal>

{#if rejecting}
	<ReasonModal title="Reject this redemption" subtitle="The points held for it go back to the learner." action="Reject" onconfirm={(reason) => (store.reject(rejecting, reason), (rejecting = ''))} onclose={() => (rejecting = '')} />
{/if}
