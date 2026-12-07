<script module lang="ts">
	export interface TableColumn {
		key: string;
		label: string;
		align?: 'left' | 'center' | 'right';
		width?: string;
	}
</script>

<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';

	interface Props {
		columns: TableColumn[];
		rows: T[];
		keyField?: string;
		hoverable?: boolean;
		striped?: boolean;
		emptyMessage?: string;
		cell?: Snippet<[{ row: T; column: TableColumn; index: number }]>;
		headerAction?: Snippet;
		class?: string;
	}

	let {
		columns,
		rows,
		keyField = 'id',
		hoverable = true,
		striped = false,
		emptyMessage = 'No records found',
		cell,
		headerAction,
		class: className = ''
	}: Props = $props();

	const alignClasses = {
		left: 'text-left',
		center: 'text-center',
		right: 'text-right'
	};
</script>

<div class="w-full overflow-x-auto rounded-xl border border-border-default bg-surface {className}">
	<table class="w-full text-left border-collapse text-sm">
		<thead>
			<tr class="border-b border-border-default bg-surface-alt select-none">
				{#each columns as col}
					<th
						style={col.width ? `width: ${col.width}` : undefined}
						class="py-3.5 px-4 text-xs font-semibold text-text-secondary uppercase tracking-wider {alignClasses[
							col.align || 'left'
						]}"
					>
						{col.label}
					</th>
				{/each}
			</tr>
		</thead>

		<tbody class="divide-y divide-border-subtle">
			{#if rows.length === 0}
				<tr>
					<td colspan={columns.length} class="py-12 text-center text-text-muted text-sm">
						{emptyMessage}
					</td>
				</tr>
			{:else}
				{#each rows as row, index ((row as Record<string, unknown>)[keyField] ?? index)}
					<tr
						class="transition-colors duration-100 {striped && index % 2 === 1
							? 'bg-surface-alt/40'
							: 'bg-surface'} {hoverable ? 'hover:bg-surface-alt/80 cursor-default' : ''}"
					>
						{#each columns as col}
							<td
								class="py-3 px-4 text-text-primary text-sm font-normal align-middle {alignClasses[
									col.align || 'left'
								]}"
							>
								{#if cell}
									{@render cell({ row, column: col, index })}
								{:else}
									{(row as Record<string, unknown>)[col.key] ?? ''}
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			{/if}
		</tbody>
	</table>
</div>
