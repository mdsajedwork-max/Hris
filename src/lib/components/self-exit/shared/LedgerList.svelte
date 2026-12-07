<!-- A header, rows of label and amount, and optional total rows. Used for earnings and deductions. -->
<script lang="ts" module>
	export interface LedgerRow {
		id: string;
		label: string;
		amount: number;
		hint?: string;
		/** Row shown for information only (not counted); the text explains why */
		note?: string;
		swatch?: string;
		/** Appended to the label, e.g. a "pending confirmation" mark */
		flag?: string;
	}
</script>

<script lang="ts">
	import { money } from '$lib/data/self-exit/format';

	interface Props {
		title: string;
		rows: LedgerRow[];
		/** '-' prefixes amounts, for deductions */
		sign?: '' | '-';
		totals?: { label: string; amount: number; tone?: 'plain' | 'accent' }[];
		empty?: string;
	}
	let { title, rows, sign = '', totals = [], empty = 'Nothing here.' }: Props = $props();

	const head = 'border-b border-border-default bg-inset px-6 py-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted';
	const row = 'flex items-center justify-between gap-3 border-b border-border-default px-6 py-3 last:border-b-0';
</script>

<div>
	<p class={head}>{title}</p>
	<ul>
		{#each rows as r (r.id)}
			<li class={row}>
				<span class="flex items-center gap-2.5 text-sm text-text-secondary">
					{#if r.swatch}<span class="h-2.5 w-2.5 shrink-0 rounded-sm {r.swatch}"></span>{/if}
					<span>
						{r.label}{#if r.flag}<span class="ml-1.5 text-[11px] text-text-muted">{r.flag}</span>{/if}
						{#if r.hint || r.note}<span class="block text-[11px] text-text-muted">{r.note ?? r.hint}</span>{/if}
					</span>
				</span>
				<span class="text-sm font-semibold {r.note ? 'text-text-muted' : 'text-text-primary'}">{r.note ? 'n/a' : `${sign ? `${sign} ` : ''}${money(r.amount)}`}</span>
			</li>
		{:else}
			<li class="{row} text-xs text-text-muted">{empty}</li>
		{/each}
		{#each totals as t (t.label)}
			<li class="{row} {t.tone === 'accent' ? 'bg-primary-soft' : 'bg-inset/50'}">
				<span class="text-sm font-bold {t.tone === 'accent' ? 'text-primary' : 'text-text-primary'}">{t.label}</span>
				<span class="text-sm font-extrabold {t.tone === 'accent' ? 'text-primary' : 'text-text-primary'}">{money(t.amount)}</span>
			</li>
		{/each}
	</ul>
</div>
