<script lang="ts">
	import { Check, ClipboardCheck, CheckCircle2 } from '@lucide/svelte';
	import type { WorkItemDef, WorkValue } from '$lib/data/offboardingMockData';
	import { dateOnly, formatDate } from '$lib/data/offboardingDates';

	interface Props {
		items: WorkItemDef[];
		work: Record<string, WorkValue>;
		readonly: boolean;
		onChange: (id: string, value: WorkValue) => void;
		onOpenExitInterview?: () => void;
	}

	let { items, work, readonly, onChange, onOpenExitInterview }: Props = $props();

	const field =
		'w-full h-9 px-3 text-xs bg-inset border border-border-default rounded-lg text-text-primary outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-70 disabled:cursor-not-allowed';

	function str(v: WorkValue | undefined): string {
		return v === undefined || v === null ? '' : String(v);
	}

	let checks = $derived(items.filter((i) => i.kind === 'check'));
	let fields = $derived(items.filter((i) => i.kind !== 'check'));
</script>

{#if items.length}
	<div class="space-y-3">
		{#if fields.length}
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
				{#each fields as item (item.id)}
					{@const value = work[item.id]}
					<div class="min-w-0 {item.kind === 'text' && item.id.endsWith('Remarks') ? 'sm:col-span-2' : ''}">
						<label for="wi-{item.id}" class="flex items-baseline justify-between gap-2 mb-1">
							<span class="text-[11px] font-bold text-text-primary">
								{item.label}{#if item.required}<span class="text-status-absent-text"> *</span>{/if}
							</span>
							{#if item.clause}<span class="text-[10px] font-semibold tabular-nums text-text-muted shrink-0">SOP {item.clause}</span>{/if}
						</label>

						{#if item.kind === 'date'}
							<input
								id="wi-{item.id}"
								type="date"
								class={field}
								disabled={readonly}
								value={dateOnly(str(value)) ?? ''}
								onchange={(e) => onChange(item.id, e.currentTarget.value)}
							/>
						{:else if item.kind === 'number'}
							<input
								id="wi-{item.id}"
								type="number"
								min="0"
								class="{field} tabular-nums"
								disabled={readonly}
								value={str(value)}
								onchange={(e) => onChange(item.id, e.currentTarget.value === '' ? '' : Number(e.currentTarget.value))}
							/>
						{:else if item.kind === 'select'}
							<select
								id="wi-{item.id}"
								class="{field} cursor-pointer"
								disabled={readonly}
								value={str(value)}
								onchange={(e) => onChange(item.id, e.currentTarget.value)}
							>
								<option value="" disabled>Select…</option>
								{#each item.options ?? [] as opt}
									<option value={opt.value}>{opt.label}</option>
								{/each}
							</select>
						{:else if item.kind === 'exit'}
							{#if value === true}
								<p id="wi-{item.id}" class="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-status-present-bg text-status-present-text text-xs font-bold">
									<CheckCircle2 class="w-4 h-4 shrink-0" />
									<span class="truncate">
										{str(work['handover.exitMedium'])} · {formatDate(str(work['handover.exitDate']))} · {str(work['handover.exitBy'])}
									</span>
								</p>
							{:else}
								<button
									id="wi-{item.id}"
									type="button"
									disabled={readonly}
									onclick={onOpenExitInterview}
									class="w-full inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-dashed border-primary/50 bg-primary-soft/40 hover:bg-primary-soft text-xs font-bold text-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
								>
									<ClipboardCheck class="w-4 h-4" />
									Fill exit interview{item.hint ? ` · ${item.hint}` : ''}
								</button>
							{/if}
						{:else}
							<input
								id="wi-{item.id}"
								type="text"
								class={field}
								disabled={readonly}
								value={str(value)}
								onchange={(e) => onChange(item.id, e.currentTarget.value)}
							/>
						{/if}
					</div>
				{/each}
			</div>
		{/if}

		{#if checks.length}
			<div class="space-y-1.5">
				{#each checks as item (item.id)}
					{@const checked = work[item.id] === true}
					<button
						type="button"
						role="checkbox"
						aria-checked={checked}
						disabled={readonly}
						onclick={() => onChange(item.id, !checked)}
						class="group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left cursor-pointer select-none transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/25 disabled:cursor-not-allowed {checked
							? 'bg-primary-soft border-primary-soft-border'
							: 'bg-surface border-border-default hover:border-primary/40'}"
					>
						<span
							class="w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 {checked
								? 'bg-primary border-primary text-white'
								: 'bg-surface border-border-default text-transparent'}"
						>
							<Check class="w-3 h-3" strokeWidth={3.5} />
						</span>
						<span class="flex-1 text-xs font-semibold {checked ? 'text-primary' : 'text-text-primary'}">
							{item.label}{#if item.required}<span class="text-status-absent-text"> *</span>{/if}
						</span>
						{#if item.clause}<span class="text-[10px] font-semibold tabular-nums text-text-muted">SOP {item.clause}</span>{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>
{/if}
