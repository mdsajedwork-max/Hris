<script lang="ts">
	import DashboardStats from '$lib/components/dashboard/DashboardStats.svelte';
	import MyRequestsCard from '$lib/components/dashboard/MyRequestsCard.svelte';
	import AttendanceHeatMap from '$lib/components/dashboard/AttendanceHeatMap.svelte';
	import FavouritesCard from '$lib/components/dashboard/FavouritesCard.svelte';
	import LeaveBalanceCard from '$lib/components/dashboard/LeaveBalanceCard.svelte';
	import HolidaysCard from '$lib/components/dashboard/HolidaysCard.svelte';
	import { dashboardData } from '$lib/data/dashboardMockData';
</script>

<svelte:head>
	<title>Dashboard — HRIS Enterprise</title>
</svelte:head>

<div class="space-y-6 pb-8">
	<!-- Page Greeting Header -->
	<div>
		<h1 class="text-2xl md:text-[28px] font-black text-text-primary tracking-tight leading-tight">
			Welcome back, {dashboardData.employeeName}!
		</h1>
		<p class="text-sm text-text-muted mt-1">
			Here's your overview for {dashboardData.overviewDateRange}
		</p>
	</div>

	<!-- 1. Top 4 Metric Stat Cards -->
	<DashboardStats stats={dashboardData.stats} />

	<!-- 2. Asymmetric Main Content Grid (12 Columns) -->
	<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
		<!-- Left 8 Columns: Requests + Attendance Heat Map + Holidays -->
		<div class="lg:col-span-8 space-y-6">
			<!-- Row 1: Requests & Attendance Heat Map Side-by-Side -->
			<div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
				<MyRequestsCard count={dashboardData.pendingRequestsCount} />
				<AttendanceHeatMap days={dashboardData.attendanceMatrix} />
			</div>

			<!-- Row 2: Holidays spanning across the 8 columns -->
			<HolidaysCard holidays={dashboardData.holidays} />
		</div>

		<!-- Right 4 Columns: Favourites + My Leave Balance -->
		<div class="lg:col-span-4 space-y-6">
			<FavouritesCard />
			<LeaveBalanceCard balances={dashboardData.leaveBalances} />
		</div>
	</div>
</div>
