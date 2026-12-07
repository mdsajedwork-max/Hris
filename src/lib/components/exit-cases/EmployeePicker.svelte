<!-- Find an employee by enroll id (names work too). Suggestions appear as you type; after choosing, the profile card shows. -->
<script lang="ts">
	import { Search } from '@lucide/svelte';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { profileOf, searchPeople } from '$lib/data/exit-cases/roster';
	import Avatar from '$lib/components/self-exit/shared/Avatar.svelte';
	import EmployeeCard from '$lib/components/self-exit/shared/EmployeeCard.svelte';

	interface Props {
		/** The chosen employee's name; empty until chosen */
		value?: string;
		label?: string;
		error?: string;
		/** Limit the search to one supervisor's team */
		onlyManager?: string;
	}
	let { value = $bindable(''), label = 'Employee', error, onlyManager }: Props = $props();

	const uid = $props.id();
	let query = $state('');
	let open = $state(false);
	let active = $state(0);
	const matches = $derived(searchPeople(registry.cases, query, onlyManager));
	const chosen = $derived(value ? profileOf(value).profile : null);

	function choose(i: number) {
		const m = matches[i];
		if (!m || m.disabled) return;
		value = m.name;
		query = '';
		open = false;
	}

	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			active = Math.min(active + 1, matches.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			active = Math.max(active - 1, 0);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			choose(active);
		} else if (e.key === 'Escape') {
			open = false;
		}
	}
</script>

<div>
	<label for="picker-{uid}" class="mb-1.5 block text-[13px] font-semibold text-text-primary">{label}<span class="ml-0.5 text-status-absent">*</span></label>

	{#if chosen}
		<EmployeeCard profile={chosen}>
			{#snippet action()}
				<button type="button" class="text-xs font-semibold text-primary hover:underline" onclick={() => (value = '')}>Change</button>
			{/snippet}
		</EmployeeCard>
	{:else}
		<div class="relative">
			<Search class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
			<input
				id="picker-{uid}"
				type="text"
				inputmode="numeric"
				autocomplete="off"
				role="combobox"
				aria-expanded={open}
				aria-controls="picker-list-{uid}"
				aria-invalid={!!error}
				placeholder="Type the enroll ID, e.g. 30001"
				bind:value={query}
				onfocus={() => (open = true)}
				onblur={() => setTimeout(() => (open = false), 120)}
				oninput={() => {
					open = true;
					active = 0;
				}}
				onkeydown={key}
				class="h-12 w-full rounded-xl border bg-surface-alt pl-11 pr-4 text-sm text-text-primary outline-none transition-all placeholder:text-text-muted focus:bg-surface focus:ring-3 {error ? 'border-status-absent focus:ring-red-500/15' : 'border-border-default/70 focus:border-primary focus:ring-primary/15'}"
			/>
			{#if open}
				<ul id="picker-list-{uid}" role="listbox" class="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-border-default bg-surface py-1 shadow-lg">
					{#each matches as m, i (m.enroll)}
						<li role="option" aria-selected={i === active} aria-disabled={m.disabled}>
							<button
								type="button"
								disabled={m.disabled}
								onmousedown={(e) => e.preventDefault()}
								onclick={() => choose(i)}
								class="flex w-full items-center gap-3 px-3 py-2 text-left outline-none {i === active ? 'bg-inset' : ''} {m.disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-inset'}"
							>
								<Avatar name={m.name} size={36} />
								<span class="min-w-0 flex-1">
									<span class="block truncate text-sm font-semibold text-text-primary">{m.name}</span>
									<span class="block truncate text-[11px] text-text-muted">Enroll {m.enroll} · {m.designation}</span>
								</span>
								{#if m.disabled}<span class="text-[11px] text-text-muted">Active case</span>{/if}
							</button>
						</li>
					{:else}
						<li class="px-4 py-3 text-xs text-text-muted">No employee matches "{query}".</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
	{#if error}<p class="mt-1 text-xs font-medium text-status-absent" role="alert">{error}</p>{/if}
</div>
