# Tasks: 1:1 Dashboard Replica Implementation

## 1. Data Models & Foundation

- [x] 1.1 Create `src/lib/data/dashboardMockData.ts` with complete TypeScript interfaces and mock datasets matching the reference design (stats, 7x5 attendance matrix, leave balances, holidays) and verify types compile.

## 2. Reusable Dashboard Components

- [x] 2.1 Implement `src/lib/components/dashboard/DashboardStats.svelte` rendering the 4 metric stat cards with custom badges, uppercase labels, and tracking typography.
- [x] 2.2 Implement `src/lib/components/dashboard/MyRequestsCard.svelte` with the blue header badge, inset counter box, user silhouette watermark, and inbox action link.
- [x] 2.3 Implement `src/lib/components/dashboard/AttendanceHeatMap.svelte` with the 7-day x 5-week matrix (Aug 26 - Sep 25), Thu 17 active today ring, tooltips, and 8-color legend.
- [x] 2.4 Implement `src/lib/components/dashboard/FavouritesCard.svelte` with centered star badge, heading, and description.
- [x] 2.5 Implement `src/lib/components/dashboard/LeaveBalanceCard.svelte` with Casual, Medical, Bereavement, and LWP progress meters and taken/remaining counters.
- [x] 2.6 Implement `src/lib/components/dashboard/HolidaysCard.svelte` with calendar icon, July Uprising Day item, and National Holiday pill badge.

## 3. Page Assembly & Verification

- [x] 3.1 Update `src/routes/+page.svelte` to assemble all dashboard modules in the 12-column responsive grid with uniform 24px gaps (`gap-6`).
- [x] 3.2 Run `npm run check` and verify zero Svelte/TypeScript compiler errors or diagnostics.
- [x] 3.3 Verify live in browser at `http://localhost:5173/` across light and dark modes, capturing screenshots to confirm 1:1 visual match with the reference image.
