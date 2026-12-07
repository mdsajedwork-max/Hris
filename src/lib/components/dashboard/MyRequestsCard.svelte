<script lang="ts">
	import { Inbox, ArrowRight, Layers } from '@lucide/svelte';

	interface Props {
		count?: number;
		inboxHref?: string;
	}

	let { count = 0, inboxHref = '/requests' }: Props = $props();
</script>

<div
	class="bg-surface border border-border-default/80 dark:border-slate-800 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between"
>
	<!-- Header -->
	<div>
		<div class="flex items-center justify-between">
			<div class="flex items-center gap-3">
				<div
					class="w-10 h-10 rounded-lg bg-[#2563eb] flex items-center justify-center text-white shrink-0 shadow-xs"
				>
					<Inbox class="w-5 h-5 stroke-[2.2]" />
				</div>
				<div>
					<h3 class="text-base font-bold text-text-primary leading-tight">My Requests</h3>
					<p class="text-xs text-text-muted mt-0.5">Track your leave & movement requests</p>
				</div>
			</div>

			<a
				href={inboxHref}
				class="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
				title="View all requests"
			>
				<ArrowRight class="w-4 h-4 stroke-[2.2]" />
			</a>
		</div>

		<!-- Inset Count Card with Silhouette Watermark -->
		<div
			class="bg-slate-50/80 dark:bg-slate-900/40 rounded-lg border border-slate-100 dark:border-slate-800/80 p-5 mt-5 relative overflow-hidden min-h-[110px]"
		>
			<div class="relative z-10">
				<div class="flex items-center gap-1.5 text-text-muted">
					<Layers class="w-3.5 h-3.5 stroke-[2]" />
					<span class="text-[11px] font-extrabold uppercase tracking-wider">MY REQUESTS</span>
				</div>
				<p class="text-[32px] font-black text-text-primary mt-1.5 leading-none">
					{count}
				</p>
			</div>

			<!-- User & Document Watermark Outline -->
			<svg
				class="absolute right-2 -bottom-2 w-28 h-28 text-slate-200/70 dark:text-slate-800/40 pointer-events-none"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
				<circle cx="9" cy="7" r="4"></circle>
				<path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
				<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
			</svg>
		</div>
	</div>

	<!-- Bottom Action Link -->
	<div class="mt-6 text-center">
		<a
			href={inboxHref}
			class="inline-flex items-center text-xs font-bold text-primary hover:text-primary-strong hover:underline transition-colors"
		>
			Open Full Inbox →
		</a>
	</div>
</div>
