<!-- Who an employee is at a glance: picture, name, role and enroll id. Used after choosing and on the employee's own step. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { EmployeeProfile } from '$lib/data/self-exit/types';
	import Avatar from './Avatar.svelte';

	let { profile, action }: { profile: Pick<EmployeeProfile, 'fullName' | 'designation' | 'department' | 'enroll'>; action?: Snippet } = $props();
</script>

<div class="flex items-center gap-3 border border-border-default bg-surface px-4 py-3">
	<Avatar name={profile.fullName} size={40} />
	<div class="min-w-0 flex-1">
		<p class="truncate text-sm font-bold text-text-primary">{profile.fullName}</p>
		<p class="truncate text-xs text-text-secondary">{profile.designation} · {profile.department}</p>
		<p class="mt-0.5 text-[11px] text-text-muted">Enroll ID {profile.enroll}</p>
	</div>
	{#if action}{@render action()}{/if}
</div>
