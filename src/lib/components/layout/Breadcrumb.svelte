<script lang="ts">
	import { Home, Folder } from '@lucide/svelte';

	interface Crumb {
		label: string;
		href?: string;
		isFolder?: boolean;
	}

	interface Props {
		pathname?: string;
	}

	let { pathname = '/' }: Props = $props();

	// Map routes to matching screenshot breadcrumb trails
	function getCrumbs(path: string): Crumb[] {
		const clean = path.replace(/\/$/, '');

		if (clean === '' || clean === '/') {
			return [];
		}

		if (clean === '/attendance') {
			return [
				{ label: 'Dashboard', href: '/' },
				{ label: 'Activity', isFolder: true },
				{ label: 'Attendance', href: '/attendance', isFolder: true }
			];
		}

		if (clean === '/leave/apply') {
			return [
				{ label: 'Dashboard', href: '/' },
				{ label: 'Activity', isFolder: true },
				{ label: 'Leaveapply', href: '/leave/apply', isFolder: true }
			];
		}

		if (clean === '/tada/apply') {
			return [
				{ label: 'Dashboard', href: '/' },
				{ label: 'Tada', isFolder: true },
				{ label: 'Tadaapply', href: '/tada/apply', isFolder: true }
			];
		}

		if (clean === '/tada/list') {
			return [
				{ label: 'Dashboard', href: '/' },
				{ label: 'Tada', isFolder: true },
				{ label: 'My TA/DA List', href: '/tada/list', isFolder: true }
			];
		}

		if (clean === '/design-system') {
			return [
				{ label: 'Dashboard', href: '/' },
				{ label: 'Developer', isFolder: true },
				{ label: 'Design System Library', href: '/design-system', isFolder: true }
			];
		}

		// Top-level menus are not under Dashboard
		if (clean === '/offboarding') {
			return [{ label: 'Off boarding and Final settlement', href: clean, isFolder: true }];
		}

		const appraisalPages: Record<string, string> = {
			'/appraisal/me': 'My Appraisal',
			'/appraisal/team': 'Team Appraisals',
			'/appraisal/admin': 'Appraisal Admin'
		};
		if (appraisalPages[clean]) {
			return [
				{ label: 'Appraisal', isFolder: true },
				{ label: appraisalPages[clean], href: clean, isFolder: true }
			];
		}

		// Fallback for other paths: split segments
		const segments = clean.split('/').filter(Boolean);
		const result: Crumb[] = [{ label: 'Dashboard', href: '/' }];

		segments.forEach((seg, index) => {
			const isLast = index === segments.length - 1;
			const formatted = seg.charAt(0).toUpperCase() + seg.slice(1);
			result.push({
				label: formatted,
				href: isLast ? clean : undefined,
				isFolder: true
			});
		});

		return result;
	}

	const crumbs = $derived(getCrumbs(pathname));
</script>

{#if crumbs.length > 0}
	<nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs select-none">
		{#each crumbs as crumb, index}
			{@const isFirst = index === 0}
			{@const isLast = index === crumbs.length - 1}

			{#if !isFirst}
				<span class="text-text-muted text-sm font-normal">›</span>
			{/if}

			{#if isLast}
				<span class="flex items-center gap-1.5 font-semibold text-primary">
					<Folder class="w-3.5 h-3.5 text-primary fill-primary/15" />
					<span>{crumb.label}</span>
				</span>
			{:else if crumb.href}
				<a
					href={crumb.href}
					class="flex items-center gap-1.5 font-medium text-text-secondary hover:text-primary transition-colors"
				>
					{#if isFirst}
						<Home class="w-3.5 h-3.5 text-text-secondary" />
					{:else if crumb.isFolder}
						<Folder class="w-3.5 h-3.5 text-text-muted" />
					{/if}
					<span>{crumb.label}</span>
				</a>
			{:else}
				<span class="flex items-center gap-1.5 font-normal text-text-muted">
					{#if crumb.isFolder}
						<Folder class="w-3.5 h-3.5 text-text-muted" />
					{/if}
					<span>{crumb.label}</span>
				</span>
			{/if}
		{/each}
	</nav>
{/if}
