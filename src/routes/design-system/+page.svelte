<script lang="ts">
	import {
		Button,
		Badge,
		Input,
		Select,
		Card,
		StatCard,
		Table,
		Modal
	} from '$lib/components/ui';
	import type { BadgeStatus } from '$lib/components/ui/Badge.svelte';
	import {
		Users,
		CalendarCheck,
		FileText,
		Building2,
		Search,
		Mail,
		Phone,
		MapPin,
		Plus,
		Download,
		Eye,
		Trash2,
		Sparkles,
		Inbox,
		Settings,
		Check,
		Lock
	} from '@lucide/svelte';
	import { mainCount, mainTab, SEG, seg } from '$lib/components/learning-development/learn/pill';

	// 7. Desk page pattern v3 (hris-design-system.md Part 8): live demos
	const DEMO_TABS = [
		{ id: 'requests', label: 'Requests', icon: Inbox, n: 7 },
		{ id: 'invitations', label: 'Invitations', icon: Mail, n: 12 },
		{ id: 'participants', label: 'Participants', icon: Users, n: 4 }
	] as const;
	let demoTab = $state<string>('requests');
	const DEMO_STAGES = [
		{ id: 'setup', label: 'Setup', views: ['Setup'] },
		{ id: 'collect', label: 'Collect', views: ['HR review', 'MDPs', 'Dashboard', 'Demand'] },
		{ id: 'plan', label: 'Plan', views: ['Calendar', 'Plan'] },
		{ id: 'deliver', label: 'Deliver', views: ['Delivery'] }
	];
	let demoStage = $state(1);
	let demoView = $state('HR review');
	let demoFilter = $state<'queue' | 'approved'>('queue');
	let demoSeg = $state<'open' | 'decided'>('open');
	let confirming = $state(false);
	let demoNote = $state('');
	const DEMO_ROWS = [
		{ name: 'Rahima Akter', what: 'Excel Formulas & Functions – Level 1', kind: 'Enrolment' },
		{ name: 'Tanvir Hasan', what: 'Presentation Skills', kind: 'More time' },
		{ name: 'Nusrat Jahan', what: 'Lean Six Sigma', kind: 'Enrolment' }
	];

	// Modal State
	let showModal = $state(false);
	let modalName = $state('Md. Sheikh Sadi');
	let modalDept = $state('Accounts And Finance');

	// Form Demo States
	let searchVal = $state('');
	let emailVal = $state('sajedul.hr@akij.net');
	let errorInputVal = $state('');
	let selectVal = $state('AFBL');
	let buttonLoading = $state(false);

	function triggerLoading() {
		buttonLoading = true;
		setTimeout(() => {
			buttonLoading = false;
		}, 1500);
	}

	// Sample Employees for Table Primitive (from tableConvert.com_zv4fwa.md)
	interface EmployeeRecord {
		[key: string]: unknown;
		id: string;
		code: string;
		name: string;
		designation: string;
		department: string;
		unit: string;
		status: BadgeStatus;
	}

	const sampleEmployees: EmployeeRecord[] = [
		{
			id: '1',
			code: 'R008',
			name: 'Md. Sheikh Sadi',
			designation: 'General Manager',
			department: 'Accounts And Finance',
			unit: 'AFBL',
			status: 'Present'
		},
		{
			id: '2',
			code: 'R112',
			name: 'Md. Raihan Kabir',
			designation: 'Manager',
			department: 'Accounts And Finance',
			unit: 'AFBL',
			status: 'Late'
		},
		{
			id: '3',
			code: 'R119',
			name: 'Md. Ali Hossain Mondal',
			designation: 'Assistant Manager',
			department: 'Purchase',
			unit: 'AFBL',
			status: 'Present'
		},
		{
			id: '4',
			code: 'R100',
			name: 'Md. Shamim Hossain',
			designation: 'Deputy Manager',
			department: 'Audit',
			unit: 'AFBL',
			status: 'Leave'
		},
		{
			id: '5',
			code: 'R450',
			name: 'Debashish Debnath',
			designation: 'Assistant Manager',
			department: 'Planning & Implementation',
			unit: 'AFBL',
			status: 'Absent'
		},
		{
			id: '6',
			code: 'R594',
			name: 'Md. Tajammul-Al-Haque',
			designation: 'General Manager',
			department: 'HR & Admin',
			unit: 'AFBL',
			status: 'Movement'
		}
	];

	const tableColumns = [
		{ key: 'code', label: 'Code', width: '90px' },
		{ key: 'name', label: 'Employee Name' },
		{ key: 'designation', label: 'Designation' },
		{ key: 'department', label: 'Department' },
		{ key: 'unit', label: 'Unit', width: '90px' },
		{ key: 'status', label: 'Status', width: '130px', align: 'center' as const },
		{ key: 'actions', label: 'Actions', width: '100px', align: 'right' as const }
	];
</script>

<div class="space-y-10">
	<!-- Hero / Header Section -->
	<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
		<div>
			<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-soft text-primary text-xs font-semibold mb-2">
				<Sparkles class="w-3.5 h-3.5" />
				Svelte 5 + Raw Tailwind CSS
			</div>
			<h1 class="text-2xl md:text-3xl font-extrabold text-text-primary tracking-tight">
				HRIS Design System Showcase
			</h1>
			<p class="text-sm text-text-secondary mt-1">
				Atomic components, tokens, interaction states, and themes according to <code class="text-xs bg-inset px-1.5 py-0.5 rounded font-mono">hris-design-system.md</code>
			</p>
		</div>

		<div class="flex items-center gap-3">
			<Button variant="outline" onclick={() => alert('Exporting design specs tokens...')}>
				{#snippet leadingIcon()}
					<Download class="w-4 h-4" />
				{/snippet}
				Export Tokens
			</Button>
			<Button variant="primary" onclick={() => (showModal = true)}>
				{#snippet leadingIcon()}
					<Plus class="w-4 h-4" />
				{/snippet}
				Demo Modal Dialog
			</Button>
		</div>
	</div>

	<!-- 1. Metric / Stat Cards Showcase -->
	<section class="space-y-4">
		<div class="flex items-center justify-between">
			<h2 class="text-base font-bold text-text-primary">1. Metric & KPI Cards</h2>
			<span class="text-xs text-text-muted">Section 1.4 & A25 Gradient Tiles</span>
		</div>

		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
			<StatCard
				title="Total Employees"
				value="29,937"
				subtext="Master dataset loaded"
				gradient="blue"
				trend={{ value: '+4.2%', positive: true }}
			>
				{#snippet icon()}
					<Users class="w-6 h-6" />
				{/snippet}
			</StatCard>

			<StatCard
				title="Present Today"
				value="94.6%"
				subtext="Corporate & Factory"
				gradient="green"
				trend={{ value: '+0.8%', positive: true }}
			>
				{#snippet icon()}
					<CalendarCheck class="w-6 h-6" />
				{/snippet}
			</StatCard>

			<StatCard
				title="Pending Clearances"
				value="18"
				subtext="AVG Exit SOP timeline"
				gradient="orange"
				trend={{ value: '3 Overdue', positive: false }}
			>
				{#snippet icon()}
					<FileText class="w-6 h-6" />
				{/snippet}
			</StatCard>

			<StatCard
				title="Operating Units"
				value="12"
				subtext="AFBL, ADL & Stations"
				gradient="purple"
			>
				{#snippet icon()}
					<Building2 class="w-6 h-6" />
				{/snippet}
			</StatCard>
		</div>
	</section>

	<!-- 2. Color Palette & Token Preview -->
	<section class="space-y-4">
		<h2 class="text-base font-bold text-text-primary">2. Design Tokens & Color Swatches</h2>
		<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
			<div class="p-3.5 rounded-xl bg-surface border border-border-default space-y-2">
				<div class="h-10 rounded-lg bg-primary"></div>
				<div>
					<p class="text-xs font-semibold text-text-primary">Primary</p>
					<p class="text-[11px] text-text-muted font-mono">#2563EB</p>
				</div>
			</div>

			<div class="p-3.5 rounded-xl bg-surface border border-border-default space-y-2">
				<div class="h-10 rounded-lg bg-status-present"></div>
				<div>
					<p class="text-xs font-semibold text-text-primary">Present / Success</p>
					<p class="text-[11px] text-text-muted font-mono">#10B981</p>
				</div>
			</div>

			<div class="p-3.5 rounded-xl bg-surface border border-border-default space-y-2">
				<div class="h-10 rounded-lg bg-status-late"></div>
				<div>
					<p class="text-xs font-semibold text-text-primary">Late / Warning</p>
					<p class="text-[11px] text-text-muted font-mono">#F59E0B</p>
				</div>
			</div>

			<div class="p-3.5 rounded-xl bg-surface border border-border-default space-y-2">
				<div class="h-10 rounded-lg bg-status-absent"></div>
				<div>
					<p class="text-xs font-semibold text-text-primary">Absent / Danger</p>
					<p class="text-[11px] text-text-muted font-mono">#EF4444</p>
				</div>
			</div>

			<div class="p-3.5 rounded-xl bg-surface border border-border-default space-y-2">
				<div class="h-10 rounded-lg bg-status-leave"></div>
				<div>
					<p class="text-xs font-semibold text-text-primary">Leave / Info</p>
					<p class="text-[11px] text-text-muted font-mono">#3B82F6</p>
				</div>
			</div>

			<div class="p-3.5 rounded-xl bg-surface border border-border-default space-y-2">
				<div class="h-10 rounded-lg bg-status-movement"></div>
				<div>
					<p class="text-xs font-semibold text-text-primary">Movement</p>
					<p class="text-[11px] text-text-muted font-mono">#8B5CF6</p>
				</div>
			</div>
		</div>
	</section>

	<!-- 3. Semantic Status Badges -->
	<section class="space-y-4">
		<h2 class="text-base font-bold text-text-primary">3. Semantic Status Badges (Section A20)</h2>
		<Card>
			<div class="flex flex-wrap items-center gap-3">
				<Badge status="Present" dot />
				<Badge status="Late" dot />
				<Badge status="Absent" dot />
				<Badge status="Leave" dot />
				<Badge status="Holiday" dot />
				<Badge status="Movement" dot />
				<Badge status="Weekend" dot />
				<Badge status="neutral" dot label="Custom Pill" />
			</div>
		</Card>
	</section>

	<!-- 4. Button Primitives Matrix -->
	<section class="space-y-4">
		<h2 class="text-base font-bold text-text-primary">4. Button Variants & States (Section A3 - A9)</h2>
		<Card>
			<div class="space-y-6">
				<div>
					<p class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Variants</p>
					<div class="flex flex-wrap items-center gap-3">
						<Button variant="primary">Primary</Button>
						<Button variant="secondary">Secondary</Button>
						<Button variant="outline">Outline</Button>
						<Button variant="ghost">Ghost</Button>
						<Button variant="danger">Danger</Button>
						<Button variant="soft">Soft Blue</Button>
					</div>
				</div>

				<div>
					<p class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Sizes</p>
					<div class="flex flex-wrap items-center gap-3">
						<Button size="sm">Small (36px)</Button>
						<Button size="md">Medium (42px)</Button>
						<Button size="lg">Large (46px)</Button>
					</div>
				</div>

				<div>
					<p class="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Interaction States</p>
					<div class="flex flex-wrap items-center gap-3">
						<Button variant="primary" onclick={triggerLoading} loading={buttonLoading}>
							Click for Loading State
						</Button>
						<Button variant="primary" disabled>
							Disabled Primary
						</Button>
						<Button variant="outline" disabled>
							Disabled Outline
						</Button>
						<Button variant="primary">
							{#snippet leadingIcon()}
								<Plus class="w-4 h-4" />
							{/snippet}
							With Leading Icon
						</Button>
					</div>
				</div>
			</div>
		</Card>
	</section>

	<!-- 5. Form Input Controls -->
	<section class="space-y-4">
		<h2 class="text-base font-bold text-text-primary">5. Form Inputs & Field Controls (Section A10 - A18)</h2>
		<Card>
			<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Input
					label="Full Name"
					placeholder="Enter employee name..."
					required
					bind:value={modalName}
				/>

				<Input
					label="Official Email"
					placeholder="name@akij.net"
					type="email"
					bind:value={emailVal}
				>
					{#snippet leadingIcon()}
						<Mail class="w-4 h-4" />
					{/snippet}
				</Input>

				<Input
					label="Contact Number"
					placeholder="017xxxxxxxx"
					helperText="Must be 11 digits"
				>
					{#snippet leadingIcon()}
						<Phone class="w-4 h-4" />
					{/snippet}
				</Input>

				<Select
					label="Operating Unit"
					required
					bind:value={selectVal}
					options={[
						{ value: 'AFBL', label: 'AFBL - Akij Food & Beverage Ltd.' },
						{ value: 'ADL', label: 'ADL - Akij Dairy Ltd.' },
						{ value: 'AVG', label: 'AVG - Corporate Office' }
					]}
				>
					{#snippet leadingIcon()}
						<Building2 class="w-4 h-4" />
					{/snippet}
				</Select>

				<Input
					label="Station / Job Location"
					placeholder="Tejgaon, Dhaka"
				>
					{#snippet leadingIcon()}
						<MapPin class="w-4 h-4" />
					{/snippet}
				</Input>

				<Input
					label="Required Field with Validation Error"
					placeholder="Try typing..."
					bind:value={errorInputVal}
					error={errorInputVal.length < 3 ? 'Input must be at least 3 characters long' : undefined}
					required
				/>
			</div>
		</Card>
	</section>

	<!-- 6. Data Table Component with Dataset Sample -->
	<section class="space-y-4">
		<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
			<div>
				<h2 class="text-base font-bold text-text-primary">6. Data Table Primitive (30k Employee Dataset Sample)</h2>
				<p class="text-xs text-text-muted">Alternating hover highlights, status pills, and aligned columns</p>
			</div>

			<div class="w-full sm:w-64">
				<Input
					placeholder="Filter employees..."
					bind:value={searchVal}
				>
					{#snippet leadingIcon()}
						<Search class="w-4 h-4" />
					{/snippet}
				</Input>
			</div>
		</div>

		<Table
			columns={tableColumns}
			rows={sampleEmployees.filter(
				(emp) =>
					emp.name.toLowerCase().includes(searchVal.toLowerCase()) ||
					emp.code.toLowerCase().includes(searchVal.toLowerCase()) ||
					emp.department.toLowerCase().includes(searchVal.toLowerCase())
			)}
		>
			{#snippet cell({ row, column })}
				{#if column.key === 'code'}
					<span class="tabular-nums font-semibold text-xs text-primary">{row.code}</span>
				{:else if column.key === 'name'}
					<span class="font-semibold text-text-primary">{row.name}</span>
				{:else if column.key === 'status'}
					<Badge status={row.status as BadgeStatus} dot />
				{:else if column.key === 'actions'}
					<div class="flex items-center justify-end gap-1.5">
						<button
							type="button"
							class="p-1 rounded text-text-muted hover:text-text-primary hover:bg-inset transition-colors"
							title="View Details"
						>
							<Eye class="w-4 h-4" />
						</button>
						<button
							type="button"
							class="p-1 rounded text-text-muted hover:text-status-absent hover:bg-inset transition-colors"
							title="Remove"
						>
							<Trash2 class="w-4 h-4" />
						</button>
					</div>
				{:else}
					{(row as Record<string, unknown>)[column.key]}
				{/if}
			{/snippet}
		</Table>
	</section>

	<!-- 7. Desk page pattern v3 (hris-design-system.md Part 8) -->
	<section class="space-y-4">
		<div class="flex items-center justify-between">
			<h2 class="text-base font-bold text-text-primary">7. Desk Page Pattern v3 (Part 8)</h2>
			<span class="text-xs text-text-muted">L&amp;D Manage pages: Enrollment, Certificates, Library, Engagement, TNA</span>
		</div>
		<p class="text-sm text-text-secondary">One header and one tab row; square, edge-to-edge data; actions at the row edge; confirm in place. Below is a live page frame built from the same helpers the pages use (<code class="rounded bg-inset px-1.5 py-0.5 font-mono text-xs">mainTab</code>, <code class="rounded bg-inset px-1.5 py-0.5 font-mono text-xs">mainCount</code>, <code class="rounded bg-inset px-1.5 py-0.5 font-mono text-xs">SEG / seg</code>).</p>

		<!-- P1 frame: hero, then the panel with 24px section padding -->
		<div class="overflow-hidden rounded-xl border border-border-default">
			<div class="px-6 pt-6 pb-16 text-white" style="background: var(--banner-grad, linear-gradient(90deg,#1E3A8A,#2563EB))">
				<p class="text-[11px] font-semibold uppercase tracking-wider opacity-80">Learning &amp; Development · Manage</p>
				<p class="mt-1 text-xl font-bold">Enrollment</p>
				<p class="mt-1 text-sm opacity-90">P1 · One sentence, no figures, no left panel.</p>
			</div>
			<div class="-mt-10 rounded-b-xl bg-surface">
				<section class="min-w-0 p-6 pt-6">
					<!-- P2 main tab row + P3 row-edge action -->
					<nav class="-mx-6 flex flex-wrap items-stretch border-b border-border-default" aria-label="Demo tabs">
						{#each DEMO_TABS as t (t.id)}
							<button type="button" class={mainTab(demoTab === t.id)} aria-current={demoTab === t.id ? 'page' : undefined} onclick={() => (demoTab = t.id)}>
								<t.icon class="mr-1 h-4 w-4" />{t.label} <span aria-hidden="true" class="px-1">·</span> <span class={mainCount(demoTab === t.id)}>{t.n}</span>
							</button>
						{/each}
						<button type="button" class="ml-auto inline-flex h-14 items-center gap-1.5 bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90" onclick={() => (demoNote = 'P3 · Row-edge action pressed')}><Plus class="h-4 w-4" />Invite people</button>
					</nav>
					<!-- P4 alert strip -->
					<button type="button" class="-mx-6 flex w-[calc(100%+3rem)] items-center border-b border-status-absent-text/20 bg-status-absent-bg px-6 py-2.5 text-left text-sm font-medium text-status-absent-text hover:underline">P4 · Altered · CERT-2026-0142: its details no longer match its verification code. Open it</button>

					<!-- P9 search row, then P5 edge-to-edge data with P6 joined pairs and P7 confirm -->
					<div class="mt-6"><Input placeholder="P9 · Search by employee or training" aria-label="Demo search" /></div>
					<ul class="-mx-6 mt-4 grid grid-cols-1 gap-px border-y border-border-default bg-border-default">
						{#each DEMO_ROWS as r (r.name)}
							<li class="flex flex-wrap items-center gap-4 bg-surface px-6 py-4">
								<span class="min-w-0 flex-1">
									<span class="block text-sm font-semibold text-text-primary">{r.name} <span class="ml-1 rounded-full bg-inset px-2 py-0.5 text-[11px] font-semibold text-text-secondary">{r.kind}</span></span>
									<span class="block text-xs text-text-secondary">{r.what}</span>
								</span>
								<span class="flex">
									<button type="button" class="h-11 border border-primary bg-primary px-5 text-sm font-semibold text-white outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => (demoNote = `P6 · Approved ${r.name}`)}>Approve</button>
									<button type="button" class="h-11 border border-border-default bg-surface px-5 text-sm font-semibold text-text-secondary outline-none transition-colors hover:bg-inset hover:text-status-absent focus-visible:ring-3 focus-visible:ring-primary/25" onclick={() => (demoNote = `P6 · Rejected ${r.name}`)}>Reject</button>
								</span>
							</li>
						{/each}
					</ul>
					<div class="mt-4 flex flex-wrap items-center gap-3">
						{#if confirming}
							<span class="text-xs text-text-secondary">P7 · Release all 3?</span>
							<Button size="sm" onclick={() => ((confirming = false), (demoNote = 'P7 · Released all 3'))}>Yes, release</Button>
							<Button size="sm" variant="outline" onclick={() => (confirming = false)}>Cancel</Button>
						{:else}
							<Button size="sm" variant="outline" onclick={() => (confirming = true)}>Release all (in-place confirm)</Button>
						{/if}
						{#if demoNote}<span class="text-xs font-medium text-status-present-text" role="status">{demoNote}</span>{/if}
					</div>
					<p class="-mx-6 mt-4 border-y border-dashed border-border-default p-6 text-center text-sm text-text-muted">P5 · Empty state: square, dashed, edge to edge.</p>
				</section>
			</div>
		</div>

		<!-- P2 staged variant (TNA): the open stage opens up into its views -->
		<Card padding="none" class="overflow-hidden">
			<p class="px-6 pt-4 text-xs font-semibold uppercase tracking-wider text-text-muted">P2 · Staged variant (TNA): one row, the open stage expands into its views</p>
			<div class="mt-3 flex flex-wrap items-stretch border-y border-border-default">
				{#each DEMO_STAGES as st, i (st.id)}
					{@const on = demoStage === i}
					{@const done = i < demoStage}
					{@const locked = i > 2}
					{#if on && st.views.length > 1}
						<span class="flex items-center gap-1.5 bg-primary-soft pl-4 pr-2 text-xs font-semibold text-primary"><span class="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-white">{i + 1}</span>{st.label}</span>
						<span class="flex items-stretch bg-primary-soft/40">
							{#each st.views as v (v)}<button type="button" class={mainTab(demoView === v)} onclick={() => (demoView = v)}>{v}</button>{/each}
						</span>
					{:else}
						<button type="button" class="{mainTab(on)} {locked ? '!text-text-muted' : ''}" title={locked ? 'Opens once the cycle is closed' : undefined} onclick={() => ((demoStage = i), (demoView = st.views[0]))}>
							<span class="mr-1 flex size-5 items-center justify-center rounded-full text-[11px] {on ? 'bg-primary text-white' : done ? 'bg-status-present-bg text-status-present-text' : 'bg-inset'}">
								{#if done}<Check class="h-3 w-3" />{:else if locked}<Lock class="h-3 w-3" />{:else}{i + 1}{/if}
							</span>{st.label}
						</button>
					{/if}
				{/each}
				<span class="ml-auto flex items-stretch">
					<select class="h-14 w-48 border-l border-border-default bg-surface px-4 text-sm font-semibold text-text-primary outline-none" aria-label="Demo cycle"><option>2026-2027 · Published</option></select>
					<span class="flex h-14 w-14 items-center justify-center border-l border-border-default text-text-secondary"><Settings class="h-4 w-4" /></span>
					<span class="inline-flex h-14 items-center gap-1.5 bg-primary px-5 text-sm font-semibold text-white"><Plus class="h-4 w-4" />New cycle</span>
				</span>
			</div>
			<!-- P8 filters inside a view -->
			<div class="flex flex-wrap items-center gap-8 px-6 py-4">
				<div>
					<p class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">P8 · Quiet links (preferred)</p>
					<p class="flex items-center gap-4 text-xs">
						<button type="button" class={demoFilter === 'queue' ? 'font-semibold text-text-primary' : 'text-text-muted hover:text-text-primary'} onclick={() => (demoFilter = 'queue')}>Waiting for HR (7)</button>
						<button type="button" class={demoFilter === 'approved' ? 'font-semibold text-text-primary' : 'text-text-muted hover:text-text-primary'} onclick={() => (demoFilter = 'approved')}>Approved (2)</button>
					</p>
				</div>
				<div>
					<p class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">P8 · Segmented (inside a panel)</p>
					<div class={SEG}>
						<button type="button" class={seg(demoSeg === 'open')} onclick={() => (demoSeg = 'open')}>Open</button>
						<button type="button" class={seg(demoSeg === 'decided')} onclick={() => (demoSeg = 'decided')}>Decided</button>
					</div>
				</div>
			</div>
		</Card>

		<!-- Rules at a glance -->
		<Card>
			<div class="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
				<div><p class="font-semibold text-text-primary">Do</p><ul class="mt-1 list-disc space-y-1 pl-5 text-text-secondary"><li>One tab row under a figure-free header</li><li>Edge-to-edge, square tables and lists (<code class="font-mono text-xs">-mx-6 border-y</code>)</li><li>Main action full height at the row's right</li><li>Primary first in a joined pair</li></ul></div>
				<div><p class="font-semibold text-text-primary">Don't</p><ul class="mt-1 list-disc space-y-1 pl-5 text-text-secondary"><li>Stack a second tab bar</li><li>Use <code class="font-mono text-xs">window.confirm</code></li><li>Add a left attention panel</li><li>Pull nested boxes to the edge</li></ul></div>
				<div><p class="font-semibold text-text-primary">Vocabulary (P10)</p><ul class="mt-1 list-disc space-y-1 pl-5 text-text-secondary"><li><b>Training</b>: live, run in batches</li><li><b>Course</b>: e-learning</li><li>The budget covers both</li><li>Library cards keep their rounded style</li></ul></div>
			</div>
		</Card>
	</section>
</div>

<!-- Modal Dialog Primitive Demo -->
<Modal
	bind:open={showModal}
	title="Employee Profile Summary"
	subtitle="Master record preview from Akij Venture Group"
>
	<div class="space-y-4 text-sm">
		<div class="flex items-center gap-3 p-3 rounded-xl bg-inset">
			<div class="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
				SS
			</div>
			<div>
				<h4 class="font-bold text-text-primary">{modalName}</h4>
				<p class="text-xs text-text-muted">General Manager · {modalDept}</p>
			</div>
		</div>

		<div class="grid grid-cols-2 gap-3 text-xs">
			<div class="p-2.5 rounded-lg border border-border-default bg-surface">
				<span class="text-text-muted block">Employee Code</span>
				<span class="tabular-nums font-semibold text-text-primary">R008</span>
			</div>
			<div class="p-2.5 rounded-lg border border-border-default bg-surface">
				<span class="text-text-muted block">Joining Date</span>
				<span class="font-semibold text-text-primary">04/01/1995</span>
			</div>
			<div class="p-2.5 rounded-lg border border-border-default bg-surface">
				<span class="text-text-muted block">Job Type</span>
				<span class="font-semibold text-text-primary">Permanent</span>
			</div>
			<div class="p-2.5 rounded-lg border border-border-default bg-surface">
				<span class="text-text-muted block">Job Station</span>
				<span class="font-semibold text-text-primary">AFBL, Corporate</span>
			</div>
		</div>
	</div>

	{#snippet footer()}
		<Button variant="outline" onclick={() => (showModal = false)}>
			Cancel
		</Button>
		<Button variant="primary" onclick={() => (showModal = false)}>
			Confirm Action
		</Button>
	{/snippet}
</Modal>
