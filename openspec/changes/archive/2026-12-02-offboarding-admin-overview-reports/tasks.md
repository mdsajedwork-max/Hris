## 1. Analytics data layer

- [x] 1.1 Create `src/lib/data/exit-cases/analytics.ts` with `heroFigures`, `stageFunnel`, `stageDurations` (stage entry times as in design D2, working days, SLA reference from `SLA_WD`), `stuckCases`, `exitsByMonth` (last 12 months), `reasons`, `clearanceStats`, `openItemsByDept`, `duesTotals`, `attrition` (department, route, tenure band, job type, notice shortfall share) and `insights` (up to 4). Verify with `npm run check`.
- [x] 1.2 Add `interviewStats` with `MIN_ANSWERS = 3`. It returns only per-question counts, averages and option counts, plus the suggestions sorted by text. Groups under 3 answers return `{ hidden: true }`. Verify that the return type has no name, reference or case id field.
- [x] 1.3 Add `scripts/analytics.check.ts`, an assert-based check run with `node --experimental-strip-types`. It covers the tenure bands, stage durations skipping a missing timestamp, interview hiding under 3 answers, and the hero average showing as absent with no paid cases. Verify that the script prints "analytics ok".

## 2. Report definitions

- [x] 2.1 Create `src/lib/data/exit-cases/reports.ts` with the `ReportDef` and `Column` types and the 8 `REPORTS`: Exit register, Pending clearances, Overdue / SLA breaches (from `overdueByOwner`), Settlement & payments, Notice shortfall, Asset damage & dues, Withdrawals, and Exit interview summary (from `interviewStats`). Verify with `npm run check`.
- [x] 2.2 Add the shared `filterRows`, `sortRows` and `totals` functions, and `toCsv` (quotes values with a comma, quote or newline, and doubles inner quotes). Extend `scripts/analytics.check.ts` with one CSV quoting case and one filter case. Verify that the script still prints "analytics ok".

## 3. Admin Overview page

- [x] 3.1 Add the route `src/routes/offboarding-management/admin-overview/+page.svelte`: `PageHero` with the four hero figures, a `MainTabs` row (Overview, Pipeline, Clearances, Exit interview, Attrition) kept in `?tab=`, and a read-only body. Verify that the page opens and that a reload keeps the tab.
- [x] 3.2 Build the Overview tab in `src/lib/components/admin-overview/OverviewTab.svelte`, using the insight tiles, `Funnel`, `Columns` (exits by month) and `Donut` (reasons). Verify that it renders from the sample cases.
- [x] 3.3 Build the Pipeline tab: `Funnel` of open cases by stage, `HBars` of average days per stage with the SLA reference (warning colour over SLA), and a stuck-cases list whose rows link to `/offboarding-management/exit-desk?case=<id>`. Verify that a row opens that case.
- [x] 3.4 Build the Clearances tab: `HBars` of average days to release per department, the share rejected, dues and asset damage totals, and open checklist items by department. Make the department bars link to `reports?report=clearances&dept=<dept>`. Verify that picking a bar opens the filtered report.
- [x] 3.5 Build the Exit interview tab from `interviewStats` only: rating averages with answer counts, the rejoin split, top reasons, and anonymous suggestions, with "Too few answers to show" for hidden groups. Verify that no name appears.
- [x] 3.6 Build the Attrition tab: `HBars` by department, route, tenure band and job type, and the notice shortfall share. Make the department bars link to `reports?report=register&dept=<dept>`. Verify with `npm run check`.

## 4. Reports page

- [x] 4.1 Add the route `src/routes/offboarding-management/reports/+page.svelte` with two panes: a 280px catalogue nav with row counts, and the selected report on the right, kept in `?report=` (default Exit register). Verify that picking a report updates the address and the table.
- [x] 4.2 Add `src/lib/components/reports/ReportTable.svelte`: a filter row of square selects showing only the filters the report allows, kept in the address; a sortable table (header click, then a second click reverses the order); a sticky header; a totals `<tfoot>` for money columns; and "No rows match these filters" when empty. Verify that `?report=clearances&dept=Accounts` opens pre-filtered.
- [x] 4.3 Add Export CSV, using `toCsv` and `downloadText` with the file name `<report-id>-<today>.csv`, and Print, using `window.print()` with a `@media print` block that hides the app shell, the catalogue and the buttons and shows the title and active filters. Verify that the CSV holds only the shown rows in the shown order.

## 5. Menu and map

- [x] 5.1 Add `Admin Overview` (LayoutDashboard icon) and `Reports` (FileBarChart icon) at the top of `deskLinks` in `src/lib/components/layout/Sidebar.svelte`. Verify that both links show above Team Exits and highlight when active.
- [x] 5.2 Add both pages to `src/lib/data/offboarding-map/mindmap.ts`: the Admin Overview tabs, the Reports catalogue with export and print, and the targets and hand-over from a chart to its report. Verify that every new label resolves and run `npm run check`.
