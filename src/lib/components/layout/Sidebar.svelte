<script lang="ts">
	import {
		Home,
		FileText,
		CalendarCheck,
		Utensils,
		CalendarX,
		CalendarPlus,
		Car,
		FileSpreadsheet,
		BadgeDollarSign,
		DollarSign,
		Inbox,
		ChevronDown,
		Search,
		UserMinus,
		Award,
		UserCheck,
		Users,
		ShieldCheck,
		LogOut,
		Building2,
		ClipboardCheck,
		Settings,
		GraduationCap,
		LayoutDashboard,
		FileChartColumn
	} from '@lucide/svelte';
	import { LD_PANELS, ldMenu } from '$lib/data/learning-development/menu';
	import { ldRole } from '$lib/data/learning-development/role.svelte';
	import SneakerIcon from '$lib/components/icons/SneakerIcon.svelte';
	import { appraisalStore } from '$lib/stores/appraisal.svelte';
	import { onMount } from 'svelte';
	import { registry } from '$lib/data/exit-cases/registry.svelte';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { actionsForRole, deskBadge } from '$lib/data/exit-cases/queueRegistry';

	// Role entries under Off boarding Management, each with a count of items waiting on that role
	onMount(() => {
		roleContext.load();
		ldRole.load();
		registry.load();
	});
	const teamExitCount = $derived(actionsForRole('supervisor', registry.cases).length);
	const exitDeskCount = $derived(actionsForRole('hr', registry.cases).length);
	const departmentCount = $derived(deskBadge(['it', 'accounts', 'rsm', 'salesAdmin', 'admin', 'store', 'canteen', 'aefps', 'legal'], roleContext.role, registry.cases));
	const approvalCount = $derived(deskBadge(['iac', 'headIac', 'cfo', 'gcpo'], roleContext.role, registry.cases));
	// One entry per role desk under Off boarding Management; the page itself checks the acting role
	const deskLinks = $derived([
		// Admin dashboard and reports first (offboarding-admin-overview-reports)
		{ href: '/offboarding-management/admin-overview', label: 'Admin Overview', icon: LayoutDashboard, count: 0 },
		{ href: '/offboarding-management/reports', label: 'Reports', icon: FileChartColumn, count: 0 },
		{ href: '/offboarding-management/team-exits', label: 'Team Exits', icon: Users, count: teamExitCount },
		{ href: '/offboarding-management/exit-desk', label: 'Exit Desk', icon: UserCheck, count: exitDeskCount },
		{ href: '/offboarding-management/department-desk', label: 'Department Desk', icon: Building2, count: departmentCount },
		{ href: '/offboarding-management/approval-desk', label: 'Approval Desk', icon: ClipboardCheck, count: approvalCount },
		{ href: '/offboarding-management/exit-settings', label: 'Exit Settings', icon: Settings, count: 0 }
	]);

	interface Props {
		collapsed?: boolean;
		currentPath?: string;
		ontoggle?: () => void;
	}

	let {
		collapsed = $bindable(false),
		currentPath = '/',
		ontoggle
	}: Props = $props();

	// Search filter query
	let searchQuery = $state('');

	// Accordion state
	let openGroups = $state<Record<string, boolean>>({
		selfService: true,
		leaveMovement: true,
		requests: false,
		tada: false,
		payslips: false,
		appraisal: false,
		offboarding: false,
		learningDevelopment: false
	});

	function toggleGroup(groupKey: string) {
		openGroups[groupKey] = !openGroups[groupKey];
	}

	// Helper to check if a route is active
	function isActive(path: string): boolean {
		if (path === '/' && currentPath === '/') return true;
		if (path !== '/' && currentPath.startsWith(path)) return true;
		return false;
	}

	// L&D panel home pages (Learn, Teach) sit above their own sub-pages, so they only match exactly
	const isLdLinkActive = (href: string) => (/\/(learn|teach)$/.test(href) ? currentPath === href : currentPath === href || currentPath.startsWith(href + '/'));

	// Reactive ancestry detection
	let isLeaveMovementActive = $derived(
		currentPath.startsWith('/leave') || currentPath.startsWith('/movement')
	);
	let isTadaActive = $derived(currentPath.startsWith('/tada'));
	let isPayslipsActive = $derived(currentPath.startsWith('/payslips'));
	let isRequestsActive = $derived(currentPath.startsWith('/requests'));

	let isSelfServiceActive = $derived(
		currentPath.startsWith('/attendance') ||
		currentPath.startsWith('/meals') ||
		isLeaveMovementActive ||
		isRequestsActive ||
		isTadaActive ||
		isPayslipsActive
	);

	let isOffboardingActive = $derived(currentPath.startsWith('/offboarding-management'));
	let isAppraisalActive = $derived(currentPath.startsWith('/appraisal'));
	let isLdActive = $derived(currentPath.startsWith('/learning-development'));

	// Learning & Development sub-items, grouped into the panels the acting L&D role sees
	let ldPanels = $derived(
		LD_PANELS.filter((p) => p.roles.includes(ldRole.role))
			.map((p) => ({
				label: p.label,
				links: ldMenu
					.filter((m) => m.panel === p.id && (!m.show || m.show()))
					.map((m) => ({ href: `/learning-development/${m.slug}`, label: m.label, icon: m.icon }))
					.filter((l) => matchesSearch(l.label) || matchesSearch('Learning & Development'))
			}))
			.filter((p) => p.links.length)
	);

	// Appraisal sub-items: Team only for supervisors, Admin only for HR
	let appraisalLinks = $derived(
		[
			{ href: '/appraisal/me', label: 'My Appraisal', icon: UserCheck, show: true, count: appraisalStore.myAction.tone === 'action' ? 1 : 0 },
			{ href: '/appraisal/team', label: 'Team Appraisals', icon: Users, show: appraisalStore.isSupervisor, count: appraisalStore.teamWaiting.length },
			{ href: '/appraisal/admin', label: 'Appraisal Admin', icon: ShieldCheck, show: appraisalStore.isHr, count: appraisalStore.attentionItems.length }
		].filter((l) => l.show && (matchesSearch(l.label) || matchesSearch('Appraisal')))
	);

	// Auto-expand groups when active routes change
	$effect(() => {
		if (isSelfServiceActive) openGroups.selfService = true;
		if (isLeaveMovementActive) openGroups.leaveMovement = true;
		if (isTadaActive) openGroups.tada = true;
		if (isPayslipsActive) openGroups.payslips = true;
		if (isAppraisalActive) openGroups.appraisal = true;
		if (isOffboardingActive) openGroups.offboarding = true;
		if (isLdActive) openGroups.learningDevelopment = true;
	});

	// Filter helper
	function matchesSearch(text: string): boolean {
		if (!searchQuery.trim()) return true;
		return text.toLowerCase().includes(searchQuery.toLowerCase().trim());
	}
</script>

<aside
	class="h-screen bg-surface border-r border-border-default flex flex-col transition-all duration-200 shrink-0 sticky top-0 z-30 select-none {collapsed
		? 'w-[72px]'
		: 'w-[240px] xl:w-[256px] 2xl:w-[268px]'}"
>
	<!-- 1. Brand Logo Block (64px, perfectly centered when collapsed) -->
	<div class="h-[64px] flex items-center shrink-0 {collapsed ? 'justify-center px-0' : 'px-4 xl:px-5'}">
		<a href="/" class="flex items-center gap-3 {collapsed ? 'justify-center' : 'overflow-hidden'} group">
			<!-- [H] Mark: 36x36, #2563EB, rounded-[10px], bold white H -->
			<div
				class="w-9 h-9 rounded-[10px] bg-primary flex items-center justify-center text-white font-extrabold text-lg shadow-sm shrink-0"
			>
				H
			</div>
			{#if !collapsed}
				<span class="font-extrabold text-[19px] tracking-wide text-primary leading-none">HRIS</span>
			{/if}
		</a>
	</div>

	<!-- 2. Menu Search Box (40px, subtle 1px border, rounded-xl) -->
	{#if !collapsed}
		<div class="px-4 pt-1 pb-3 shrink-0">
			<div class="relative flex items-center">
				<Search class="w-4 h-4 text-text-muted absolute left-3.5 pointer-events-none" />
				<input
					type="text"
					bind:value={searchQuery}
					placeholder="Search menus..."
					class="w-full h-10 bg-slate-50/70 dark:bg-slate-900/50 text-text-primary placeholder:text-text-muted text-xs rounded-lg pl-9 pr-3 outline-none border border-slate-200 dark:border-slate-800 focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/20 transition-all"
				/>
				{#if searchQuery}
					<button
						type="button"
						onclick={() => (searchQuery = '')}
						class="absolute right-3 text-xs text-text-muted hover:text-text-primary"
					>
						×
					</button>
				{/if}
			</div>
		</div>
	{/if}

	<!-- 3. Navigation Accordion Tree -->
	<nav class="flex-1 py-1 space-y-1 overflow-y-auto text-sm">
		<!-- Dashboard Link -->
		{#if matchesSearch('Dashboard')}
			<div class="px-3">
				<a
					href="/"
					title={collapsed ? 'Dashboard' : undefined}
					class="flex items-center gap-3 h-[42px] px-2.5 xl:px-3 rounded-lg text-[13px] xl:text-sm font-medium transition-all duration-150 {collapsed
						? 'justify-center px-0'
						: ''} {isActive('/') && currentPath === '/'
						? 'bg-primary-soft text-primary font-semibold'
						: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
				>
					<Home class="w-[18px] h-[18px] shrink-0 {isActive('/') && currentPath === '/' ? 'text-primary' : 'text-text-secondary'}" />
					{#if !collapsed}
						<span class="truncate" title="Dashboard">Dashboard</span>
					{/if}
				</a>
			</div>
		{/if}

		<!-- Self Service Accordion Parent with Left-Edge Indicator -->
		<div>
			<div class="relative">
				{#if isSelfServiceActive && !collapsed}
					<!-- Far-left 3.5px primary vertical indicator bar strictly matching Self Service button height -->
					<div class="absolute left-0 top-0.5 h-[40px] w-[3.5px] bg-primary rounded-r-sm z-10 pointer-events-none"></div>
				{/if}

				<div class="px-3">
					<button
						type="button"
						onclick={() => toggleGroup('selfService')}
						class="w-full flex items-center justify-between h-[42px] px-2.5 xl:px-3 rounded-lg text-[13px] xl:text-sm font-medium transition-all duration-150 {collapsed
							? 'justify-center px-0'
							: ''} {isSelfServiceActive
							? 'bg-primary-soft text-primary font-semibold'
							: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						title={collapsed ? 'Self Service' : undefined}
					>
						<div class="flex items-center gap-3 min-w-0">
							<FileText class="w-[18px] h-[18px] shrink-0 {isSelfServiceActive ? 'text-primary' : 'text-text-secondary'}" />
							{#if !collapsed}
								<span class="truncate" title="Self Service">Self Service</span>
							{/if}
						</div>
						{#if !collapsed}
							<ChevronDown
								class="w-4 h-4 transition-transform duration-200 {openGroups.selfService ? 'rotate-180 ' + (isSelfServiceActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
							/>
						{/if}
					</button>
				</div>
			</div>

			<!-- Sub-items of Self Service with Vertical Dotted Tree Line -->
			{#if (!collapsed && openGroups.selfService) || searchQuery}
				<div class="relative ml-7 pl-3 mr-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1 {collapsed ? 'hidden' : 'block'}">
					<!-- My Attendance -->
					{#if matchesSearch('My Attendance')}
						<a
							href="/attendance"
							class="flex items-center gap-2.5 h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isActive('/attendance')
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						>
							<CalendarCheck class="w-4 h-4 shrink-0 {isActive('/attendance') ? 'text-primary' : 'text-text-muted'}" />
							<span class="truncate" title="My Attendance">My Attendance</span>
						</a>
					{/if}

					<!-- Meal Planner -->
					{#if matchesSearch('Meal Planner')}
						<a
							href="/meals"
							class="flex items-center gap-2.5 h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isActive('/meals')
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						>
							<Utensils class="w-4 h-4 shrink-0 {isActive('/meals') ? 'text-primary' : 'text-text-muted'}" />
							<span class="truncate" title="Meal Planner">Meal Planner</span>
						</a>
					{/if}

					<!-- Leave & Movement (Nested Accordion) -->
					<div>
						<button
							type="button"
							onclick={() => toggleGroup('leaveMovement')}
							class="w-full flex items-center justify-between h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isLeaveMovementActive
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						>
							<div class="flex items-center gap-2.5 min-w-0">
								<CalendarX class="w-4 h-4 shrink-0 {isLeaveMovementActive ? 'text-primary' : 'text-text-muted'}" />
								<span class="truncate" title="Leave & Movement">Leave & Movement</span>
							</div>
							<ChevronDown
								class="w-3.5 h-3.5 transition-transform duration-200 {openGroups.leaveMovement ? 'rotate-180 ' + (isLeaveMovementActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
							/>
						</button>

						<!-- Nested leaf items under Leave & Movement with Inner Dotted Tree Line -->
						{#if openGroups.leaveMovement || searchQuery}
							<div class="relative ml-5 pl-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1">
								{#if matchesSearch('Apply for Leave')}
									<a
										href="/leave/apply"
										class="flex items-center gap-2 h-[34px] px-2.5 rounded-lg text-xs font-medium transition-all {isActive('/leave/apply')
											? 'bg-primary-soft text-primary font-semibold'
											: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
									>
										<CalendarX class="w-3.5 h-3.5 shrink-0 {isActive('/leave/apply') ? 'text-primary' : 'text-text-muted'}" />
										<span class="truncate" title="Apply for Leave">Apply for Leave</span>
									</a>
								{/if}
								{#if matchesSearch('Apply for Movement')}
									<a
										href="/movement/apply"
										class="flex items-center gap-2 h-[34px] px-2.5 rounded-lg text-xs font-medium transition-all {isActive('/movement/apply')
											? 'bg-primary-soft text-primary font-semibold'
											: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
									>
										<SneakerIcon class="w-3.5 h-3.5 shrink-0 {isActive('/movement/apply') ? 'text-primary' : 'text-text-muted'}" />
										<span class="truncate" title="Apply for Movement">Apply for Movement</span>
									</a>
								{/if}
							</div>
						{/if}
					</div>

					<!-- Requests -->
					<div>
						<button
							type="button"
							onclick={() => toggleGroup('requests')}
							class="w-full flex items-center justify-between h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isRequestsActive
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						>
							<div class="flex items-center gap-2.5 min-w-0">
								<Inbox class="w-4 h-4 shrink-0 {isRequestsActive ? 'text-primary' : 'text-text-muted'}" />
								<span class="truncate" title="Requests">Requests</span>
							</div>
							<ChevronDown
								class="w-3.5 h-3.5 transition-transform duration-200 {openGroups.requests ? 'rotate-180 ' + (isRequestsActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
							/>
						</button>
					</div>

					<!-- TA/DA (Nested Accordion) -->
					<div>
						<button
							type="button"
							onclick={() => toggleGroup('tada')}
							class="w-full flex items-center justify-between h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isTadaActive
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						>
							<div class="flex items-center gap-2.5 min-w-0">
								<Car class="w-4 h-4 shrink-0 {isTadaActive ? 'text-primary' : 'text-text-muted'}" />
								<span class="truncate" title="TA/DA">TA/DA</span>
							</div>
							<ChevronDown
								class="w-3.5 h-3.5 transition-transform duration-200 {openGroups.tada ? 'rotate-180 ' + (isTadaActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
							/>
						</button>

						{#if openGroups.tada || searchQuery}
							<div class="relative ml-5 pl-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1">
								{#if matchesSearch('Apply for TA/DA')}
									<a
										href="/tada/apply"
										class="flex items-center gap-2 h-[34px] px-2.5 rounded-lg text-xs font-medium transition-all {isActive('/tada/apply')
											? 'bg-primary-soft text-primary font-semibold'
											: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
									>
										<Car class="w-3.5 h-3.5 shrink-0 {isActive('/tada/apply') ? 'text-primary' : 'text-text-muted'}" />
										<span class="truncate" title="Apply for TA/DA">Apply for TA/DA</span>
									</a>
								{/if}
								{#if matchesSearch('My TA/DA List')}
									<a
										href="/tada/list"
										class="flex items-center gap-2 h-[34px] px-2.5 rounded-lg text-xs font-medium transition-all {isActive('/tada/list')
											? 'bg-primary-soft text-primary font-semibold'
											: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
									>
										<FileSpreadsheet class="w-3.5 h-3.5 shrink-0 {isActive('/tada/list') ? 'text-primary' : 'text-text-muted'}" />
										<span class="truncate" title="My TA/DA List">My TA/DA List</span>
									</a>
								{/if}
							</div>
						{/if}
					</div>

					<!-- Payslips -->
					<div>
						<button
							type="button"
							onclick={() => toggleGroup('payslips')}
							class="w-full flex items-center justify-between h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isPayslipsActive
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						>
							<div class="flex items-center gap-2.5 min-w-0">
								<DollarSign class="w-4 h-4 shrink-0 {isPayslipsActive ? 'text-primary' : 'text-text-muted'}" />
								<span class="truncate" title="Payslips">Payslips</span>
							</div>
							<ChevronDown
								class="w-3.5 h-3.5 transition-transform duration-200 {openGroups.payslips ? 'rotate-180 ' + (isPayslipsActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
							/>
						</button>

						{#if openGroups.payslips || searchQuery}
							<div class="relative ml-5 pl-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1">
								{#if matchesSearch('Salary Payslip')}
									<a
										href="/payslips/salary"
										class="flex items-center gap-2 h-[34px] px-2.5 rounded-lg text-xs font-medium transition-all {isActive('/payslips/salary')
											? 'bg-primary-soft text-primary font-semibold'
											: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
									>
										<DollarSign class="w-3.5 h-3.5 shrink-0" />
										<span class="truncate" title="Salary Payslip">Salary Payslip</span>
									</a>
								{/if}
								{#if matchesSearch('PF Payslip')}
									<a
										href="/payslips/pf"
										class="flex items-center gap-2 h-[34px] px-2.5 rounded-lg text-xs font-medium transition-all {isActive('/payslips/pf')
											? 'bg-primary-soft text-primary font-semibold'
											: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
									>
										<DollarSign class="w-3.5 h-3.5 shrink-0" />
										<span class="truncate" title="PF Payslip">PF Payslip</span>
									</a>
								{/if}
							</div>
						{/if}
					</div>

				</div>
			{/if}
		</div>

		<!-- Off boarding Management Accordion Parent -->
		{#if matchesSearch('Off boarding Management') || matchesSearch('Self Exit Process') || matchesSearch('Team Exits') || matchesSearch('Exit Desk') || matchesSearch('Department Desk') || matchesSearch('Approval Desk') || matchesSearch('Exit Settings')}
			<div>
				<div class="relative">
					{#if isOffboardingActive && !collapsed}
						<div class="absolute left-0 top-0.5 h-[40px] w-[3.5px] bg-primary rounded-r-sm z-10 pointer-events-none"></div>
					{/if}

					<div class="px-3">
						<button
							type="button"
							onclick={() => toggleGroup('offboarding')}
							class="w-full flex items-center justify-between h-[42px] px-2.5 xl:px-3 rounded-lg text-[13px] xl:text-sm font-medium transition-all duration-150 {collapsed
								? 'justify-center px-0'
								: ''} {isOffboardingActive
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
							title={collapsed ? 'Off boarding Management' : undefined}
						>
							<div class="flex items-center gap-3 min-w-0">
								<UserMinus class="w-[18px] h-[18px] shrink-0 {isOffboardingActive ? 'text-primary' : 'text-text-secondary'}" />
								{#if !collapsed}
									<span class="truncate" title="Off boarding Management">Off boarding Management</span>
								{/if}
							</div>
							{#if !collapsed}
								<ChevronDown
									class="w-4 h-4 transition-transform duration-200 {openGroups.offboarding ? 'rotate-180 ' + (isOffboardingActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
								/>
							{/if}
						</button>
					</div>
				</div>

				{#if (!collapsed && openGroups.offboarding) || (searchQuery && !collapsed)}
					<div class="relative ml-7 pl-3 mr-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1">
						<a
							href="/offboarding-management/self-exit-process"
							class="flex items-center gap-2.5 h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isActive('/offboarding-management/self-exit-process')
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
						>
							<LogOut class="w-4 h-4 shrink-0 {isActive('/offboarding-management/self-exit-process') ? 'text-primary' : 'text-text-muted'}" />
							<span class="truncate" title="Self Exit Process">Self Exit Process</span>
						</a>
							{#each deskLinks as d (d.href)}
							<a
								href={d.href}
								class="flex items-center gap-2.5 h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isActive(d.href)
									? 'bg-primary-soft text-primary font-semibold'
									: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
							>
								<d.icon class="w-4 h-4 shrink-0 {isActive(d.href) ? 'text-primary' : 'text-text-muted'}" />
								<span class="truncate">{d.label}</span>
								{#if d.count > 0}
									<span class="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-bold leading-4 text-white" aria-label="{d.count} waiting">{d.count}</span>
								{/if}
							</a>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
		<!-- Learning & Development Accordion Parent -->
		{#if ldPanels.length > 0}
			<div>
				<div class="relative">
					{#if isLdActive && !collapsed}
						<div class="absolute left-0 top-0.5 h-[40px] w-[3.5px] bg-primary rounded-r-sm z-10 pointer-events-none"></div>
					{/if}

					<div class="px-3">
						<button
							type="button"
							onclick={() => toggleGroup('learningDevelopment')}
							class="w-full flex items-center justify-between h-[42px] px-2.5 xl:px-3 rounded-lg text-[13px] xl:text-sm font-medium transition-all duration-150 {collapsed
								? 'justify-center px-0'
								: ''} {isLdActive
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
							title={collapsed ? 'Learning & Development' : undefined}
						>
							<div class="flex items-center gap-3 min-w-0">
								<GraduationCap class="w-[18px] h-[18px] shrink-0 {isLdActive ? 'text-primary' : 'text-text-secondary'}" />
								{#if !collapsed}
									<span class="truncate" title="Learning & Development">Learning & Development</span>
								{/if}
							</div>
							{#if !collapsed}
								<ChevronDown
									class="w-4 h-4 transition-transform duration-200 {openGroups.learningDevelopment ? 'rotate-180 ' + (isLdActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
								/>
							{/if}
						</button>
					</div>
				</div>

				{#if (!collapsed && openGroups.learningDevelopment) || (searchQuery && !collapsed)}
					<div class="relative ml-7 pl-3 mr-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1">
						{#each ldPanels as panel (panel.label)}
							<p class="px-3 pt-2 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">{panel.label}</p>
							{#each panel.links as link (link.href)}
								<a
									href={link.href}
									data-guide="menu-{link.href.split('/').pop()}"
									class="flex items-center gap-2.5 h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isLdLinkActive(link.href)
										? 'bg-primary-soft text-primary font-semibold'
										: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
								>
									<link.icon class="w-4 h-4 shrink-0 {isLdLinkActive(link.href) ? 'text-primary' : 'text-text-muted'}" />
									<span class="truncate">{link.label}</span>
								</a>
							{/each}
						{/each}
					</div>
				{/if}
			</div>
		{/if}

		<!-- Appraisal Accordion Parent (role-based sub-items) -->
		{#if appraisalLinks.length > 0}
			<div>
				<div class="relative">
					{#if isAppraisalActive && !collapsed}
						<!-- Far-left 3.5px primary vertical indicator bar -->
						<div class="absolute left-0 top-0.5 h-[40px] w-[3.5px] bg-primary rounded-r-sm z-10 pointer-events-none"></div>
					{/if}

					<div class="px-3">
						<button
							type="button"
							onclick={() => toggleGroup('appraisal')}
							class="w-full flex items-center justify-between h-[42px] px-2.5 xl:px-3 rounded-lg text-[13px] xl:text-sm font-medium transition-all duration-150 {collapsed
								? 'justify-center px-0'
								: ''} {isAppraisalActive
								? 'bg-primary-soft text-primary font-semibold'
								: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
							title={collapsed ? 'Appraisal' : undefined}
						>
							<div class="flex items-center gap-3 min-w-0">
								<Award class="w-[18px] h-[18px] shrink-0 {isAppraisalActive ? 'text-primary' : 'text-text-secondary'}" />
								{#if !collapsed}
									<span class="truncate" title="Appraisal">Appraisal</span>
								{/if}
							</div>
							{#if !collapsed}
								<ChevronDown
									class="w-4 h-4 transition-transform duration-200 {openGroups.appraisal ? 'rotate-180 ' + (isAppraisalActive ? 'text-primary' : 'text-text-muted') : 'text-text-muted'}"
								/>
							{/if}
						</button>
					</div>
				</div>

				<!-- Sub-items of Appraisal with Vertical Dotted Tree Line -->
				{#if (!collapsed && openGroups.appraisal) || (searchQuery && !collapsed)}
					<div class="relative ml-7 pl-3 mr-3 my-1 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1">
						{#each appraisalLinks as link (link.href)}
							<a
								href={link.href}
								class="flex items-center gap-2.5 h-[38px] px-3 rounded-lg text-xs font-medium transition-all {isActive(link.href)
									? 'bg-primary-soft text-primary font-semibold'
									: 'text-text-secondary hover:bg-inset hover:text-text-primary'}"
							>
								<link.icon class="w-4 h-4 shrink-0 {isActive(link.href) ? 'text-primary' : 'text-text-muted'}" />
								<span class="truncate">{link.label}</span>
								{#if link.count > 0}
									<span class="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-bold leading-4 text-white" aria-label="{link.count} waiting">{link.count}</span>
								{/if}
							</a>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</nav>

	<!-- 4. Pinned Bottom User Card (1:1 with soft blue outer ring) -->
	<div class="p-3 border-t border-border-subtle/50 shrink-0">
		<div
			class="flex items-center gap-3 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-surface-alt transition-colors cursor-pointer {collapsed
				? 'justify-center p-1.5'
				: ''}"
		>
			<!-- 36px Avatar with signature soft blue outer ring -->
			<div
				class="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-text-secondary ring-4 ring-blue-100 dark:ring-blue-900/40 border border-slate-200 dark:border-slate-700 shrink-0 overflow-hidden"
			>
				<span>MS</span>
			</div>

			{#if !collapsed}
				<div class="flex-1 min-w-0">
					<p class="text-[13px] font-bold text-slate-800 dark:text-slate-100 leading-tight truncate">Md Sajed</p>
					<div class="flex items-center gap-1.5 mt-0.5">
						<span
							class="text-[10px] font-extrabold uppercase text-primary tracking-wider leading-none"
						>
							EMPLOYEE
						</span>
						<span class="text-[11px] text-text-muted truncate leading-none">AVL - NL</span>
					</div>
				</div>
			{/if}
		</div>
	</div>
</aside>
