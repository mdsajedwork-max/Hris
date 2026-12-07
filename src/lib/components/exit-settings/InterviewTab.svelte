<!-- Exit interview templates, one per route (Corporate, Factory, Sales). A case copies its route's questions when the
	 resignation is submitted; the employee answers them in the tracker and HR reads the answers on the Exit Desk.
	 Two panes like Clearance checklists: routes on the left, the open route's questions on the right. -->
<script lang="ts">
	import { ArrowDown, ArrowUp, Plus, X } from '@lucide/svelte';
	import { settings } from '$lib/data/exit-settings/settings.svelte';
	import type { Errors } from '$lib/data/exit-settings/settingsValidation';
	import type { InterviewQuestion, Route } from '$lib/data/self-exit/types';
	import { ROUTE_LABEL } from '$lib/data/self-exit/profile';
	import { FIELD } from './fieldClass';
	import SettingsTab from './SettingsTab.svelte';

	let draft = $state(structuredClone($state.snapshot(settings.values.interview)));
	let errors = $state<Errors>({});
	let saved = $state(false);
	let route = $state<Route>('Corporate');
	let adding = $state('');

	const ROUTES: Route[] = ['Corporate', 'Factory', 'Sales'];
	const KINDS: { value: InterviewQuestion['kind']; label: string }[] = [
		{ value: 'rating', label: 'Rating 1 to 5' },
		{ value: 'choice', label: 'One choice' },
		{ value: 'text', label: 'Written answer' }
	];
	const qs = $derived(draft[route]);
	const icon = 'flex h-8 w-8 items-center justify-center rounded-lg text-text-muted outline-none transition-colors hover:bg-inset hover:text-text-primary focus-visible:ring-3 focus-visible:ring-primary/25 disabled:opacity-30';
	const touch = () => (saved = false);

	function move(i: number, by: -1 | 1) {
		[qs[i], qs[i + by]] = [qs[i + by], qs[i]];
		touch();
	}
	function setKind(q: InterviewQuestion, kind: InterviewQuestion['kind']) {
		q.kind = kind;
		if (kind === 'choice' && !q.options?.length) q.options = ['Yes', 'No'];
		if (kind !== 'choice') delete q.options;
		touch();
	}
	function add() {
		const text = adding.trim();
		if (!text) return;
		qs.push({ id: `q${Date.now().toString(36)}`, text, kind: 'rating' });
		adding = '';
		touch();
	}
	function save() {
		for (const list of Object.values(draft))
			for (const q of list) {
				q.text = q.text.trim();
				if (q.options) q.options = q.options.map((o) => o.trim()).filter(Boolean);
			}
		errors = settings.save('interview', draft);
		saved = !Object.keys(errors).length;
	}
	function restore() {
		settings.restore('interview');
		draft = structuredClone($state.snapshot(settings.values.interview));
		errors = {};
		saved = true;
	}
</script>

<SettingsTab
	title="Exit interview"
	sub="The questions a leaver answers after submitting their resignation, one template per route. Copied into the case on submit; HR reads the answers on the Exit Desk. Answers are visible to HR only."
	{errors}
	{saved}
	onsave={save}
	onrestore={restore}
>
	<div class="-mx-6 grid border-y border-border-default lg:grid-cols-[280px_1fr]">
		<nav class="border-border-default max-lg:border-b lg:border-r" aria-label="Routes">
			{#each ROUTES as r (r)}
				{@const on = r === route}
				{@const bad = Object.keys(errors).some((k) => k.startsWith(`${r}.`))}
				<button
					type="button"
					aria-current={on ? 'true' : undefined}
					class="flex w-full items-center gap-3 border-l-[3px] px-5 py-3 text-left outline-none transition-colors focus-visible:bg-inset {on ? 'border-primary bg-primary-soft' : 'border-transparent hover:bg-inset'}"
					onclick={() => (route = r)}
				>
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm font-semibold {on ? 'text-primary' : 'text-text-primary'}">{r}</span>
						<span class="block truncate text-[11px] text-text-muted">{ROUTE_LABEL[r]}</span>
					</span>
					{#if bad}<span class="h-2 w-2 shrink-0 rounded-full bg-status-absent" title="Has errors"></span>{/if}
					<span class="shrink-0 text-[11px] font-semibold text-text-muted">{draft[r].length}</span>
				</button>
			{/each}
		</nav>

		<section class="min-w-0 space-y-3 p-6 lg:max-h-[640px] lg:overflow-y-auto" aria-label="{route} questions">
			<div>
				<h4 class="text-base font-bold text-text-primary">{route} template</h4>
				<p class="mt-0.5 text-xs text-text-muted">{qs.length} question{qs.length === 1 ? '' : 's'} · {qs.filter((q) => q.required).length} required</p>
			</div>

			{#each qs as q, i (q.id)}
				{@const err = errors[`${route}.${i}`]}
				{@const optErr = errors[`${route}.${i}.options`]}
				<div class="space-y-2 border border-border-default p-3">
					<div class="flex items-center gap-1">
						<span class="w-6 shrink-0 text-xs font-bold text-text-muted">{i + 1}.</span>
						<input class="{FIELD} flex-1 {err ? 'border-status-absent' : ''}" bind:value={q.text} oninput={touch} aria-label="Question {i + 1}" aria-invalid={!!err} />
						<button type="button" class={icon} aria-label="Move up" disabled={i === 0} onclick={() => move(i, -1)}><ArrowUp class="h-4 w-4" /></button>
						<button type="button" class={icon} aria-label="Move down" disabled={i === qs.length - 1} onclick={() => move(i, 1)}><ArrowDown class="h-4 w-4" /></button>
						<button type="button" class="{icon} hover:!text-status-absent" aria-label="Remove question {i + 1}" onclick={() => (qs.splice(i, 1), touch())}><X class="h-4 w-4" /></button>
					</div>
					{#if err}<p class="pl-7 text-xs text-status-absent" role="alert">{err}</p>{/if}
					<div class="flex flex-wrap items-center gap-3 pl-7">
						<select class="{FIELD} w-44" value={q.kind} onchange={(e) => setKind(q, (e.currentTarget as HTMLSelectElement).value as InterviewQuestion['kind'])} aria-label="Answer type for question {i + 1}">
							{#each KINDS as k (k.value)}<option value={k.value}>{k.label}</option>{/each}
						</select>
						<label class="inline-flex items-center gap-1.5 text-xs text-text-secondary">
							<input type="checkbox" bind:checked={q.required} onchange={touch} class="h-4 w-4 accent-primary" />Required
						</label>
					</div>
					{#if q.kind === 'choice'}
						<div class="pl-7">
							<input
								class="{FIELD} w-full {optErr ? 'border-status-absent' : ''}"
								value={(q.options ?? []).join(', ')}
								oninput={(e) => ((q.options = (e.currentTarget as HTMLInputElement).value.split(',')), touch())}
								placeholder="Choices, separated by commas"
								aria-label="Choices for question {i + 1}"
							/>
							{#if optErr}<p class="mt-1 text-xs text-status-absent" role="alert">{optErr}</p>{:else}<p class="mt-1 text-[11px] text-text-muted">Separate the choices with commas.</p>{/if}
						</div>
					{/if}
				</div>
			{:else}
				<p class="text-xs text-text-muted">No questions. Leavers on this route have nothing to answer.</p>
			{/each}

			<form class="flex items-center gap-2 pt-1" onsubmit={(e) => (e.preventDefault(), add())}>
				<input class="{FIELD} flex-1" placeholder="Add a question" bind:value={adding} aria-label="New question" />
				<button type="submit" class="inline-flex h-9 items-center gap-1 border border-border-default bg-surface px-3 text-xs font-semibold text-text-secondary outline-none transition-colors hover:bg-inset focus-visible:ring-3 focus-visible:ring-primary/25"><Plus class="h-3.5 w-3.5" />Add</button>
			</form>
		</section>
	</div>
</SettingsTab>
