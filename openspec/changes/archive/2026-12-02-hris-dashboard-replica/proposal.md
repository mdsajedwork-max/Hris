# Proposal: 1:1 Dashboard Replica with Reusable Component Architecture

## Why

The current root page (`src/routes/+page.svelte`) is a placeholder canvas. To bring the enterprise HRIS to life according to the target design specification (`media_1789630453204.png`), we need a pixel-perfect, 1:1 replica of the executive overview dashboard. Implementing this with modular, reusable components and clean data models ensures high maintainability, responsive behavior, and dark-mode support.

## What Changes

- **Typed Dashboard Mock Data (`src/lib/data/dashboardMockData.ts`)**: Define structured TypeScript models and datasets for stats, 7x5 attendance heat map entries, categorized leave balances, and holidays.
- **Top Metric Cards (`DashboardStats.svelte`)**: 4 primary stat cards (`Work Days: 15`, `Meals This Month: 21`, `Leave Balance: 24`, `Pending Requests: 0`) with custom rounded badges and icons.
- **My Requests Widget (`MyRequestsCard.svelte`)**: Interactive request overview with blue badge, inset requests count box, subtle user watermark silhouette, and inbox link.
- **Attendance Heat Map (`AttendanceHeatMap.svelte`)**: 7-column x 5-row attendance matrix covering Aug 26 - Sep 25, 2026, featuring "Today" highlight ring (Thu 17), tooltips, and complete 8-status color legend.
- **Favourites Card (`FavouritesCard.svelte`)**: Star-badged quick access empty state widget.
- **My Leave Balance (`LeaveBalanceCard.svelte`)**: Categorized progress meters for Casual Leave (7/9), Medical Leave (12/14), Bereavement/Paternity (0/0), and LWP (0/20) with taken and remaining counts.
- **Holidays Card (`HolidaysCard.svelte`)**: Calendar-tagged holiday timeline featuring "July Uprising Day" with "National Holiday" badge.
- **Dashboard Page Composition (`src/routes/+page.svelte`)**: Clean, declarative page layout using an asymmetric 12-column grid with uniform 24px gaps (`gap-6`).

## Capabilities

### New Capabilities
- `dashboard-replica`: Reusable enterprise dashboard modules, attendance matrix heat map, metric cards, leave meters, and holiday schedules matching the target design reference.

### Modified Capabilities

*(None — no prior main specs exist in `openspec/specs/`)*

## Impact

- Affected files: `src/routes/+page.svelte`, new components in `src/lib/components/dashboard/`, new mock data in `src/lib/data/dashboardMockData.ts`.
- Dependencies: Uses Lucide icons already installed (`@lucide/svelte`).
- App Shell: No changes required to `Sidebar.svelte` or `Header.svelte`; dashboard seamlessly embeds into the existing layout.
