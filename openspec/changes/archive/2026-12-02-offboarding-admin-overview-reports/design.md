## Context

Every case is an `ExitRequest` in `registry.cases` (about 30 sample cases from `exit-cases/seed.ts`). Each case already carries what analytics need:
- `profile` (department, job type, joining date)
- `route`, `exitType`, `reason`
- `submittedAt`, `routing.at`, `accepted` (with the notice decision)
- `exitInterview` (answers)
- `clearances[]` (status, `releasedAt`, dues, damage, items)
- `topSheets[]`, `approvals[]`, `payment`
- `withdrawal` / `withdrawn`, `events[]`

What we can reuse:
- **Overdue logic:** `overdueByOwner(cases, today)` in `exit-cases/overdue.ts` already gives the overdue SLA items, with `planSla` and `SLA_WD` behind it.
- **Charts:** L&D's `Donut`, `Funnel`, `HBars`, `Columns`, `InsightTile` and `TrendChart` in `components/learning-development/overview/` are props-driven, use the `viz.css` tokens, and have no L&D data inside them.
- **Desk frame:** `PageHero` and `MainTabs` give the v3 desk frame.

See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:**
- Every figure and every report row comes from one pure layer over `ExitRequest[]`, so the dashboard and the reports always agree.
- No new chart code. The L&D components are imported as they are.
- Reports are data definitions, not one page per report.

**Non-Goals:**
- Making the charts generic or moving them to a shared folder. They work from their current folder, and moving them would touch L&D.
- Caching or recomputing incrementally. With about 30 cases, deriving everything on each render is instant.

## Decisions

**D1. One analytics module: pure functions over cases and today.**
`src/lib/data/exit-cases/analytics.ts` exports:
- `heroFigures`
- `stageFunnel`
- `stageDurations`
- `stuckCases`
- `exitsByMonth`
- `reasons`
- `clearanceStats`
- `openItemsByDept`
- `duesTotals`
- `interviewStats`
- `attrition`
- `insights`

Each takes `(cases, today)` and returns plain data.
- **Why:** one place to test (`scripts/analytics.check.ts`, assert-based, the same as `checklist.check.ts`), and the Svelte files only lay things out.
- **Alternative rejected:** computing inside each tab component. That would split the logic and let the dashboard and the reports drift apart.

**D2. Stage durations come from timestamps the case already has.**
A stage's entry time is:

| Stage | Entered at |
|---|---|
| Routing | `submittedAt` |
| HR acceptance | `routing.at` |
| Exit tasks | `accepted.at` |
| Settlement | the time the gate opened (the first Top Sheet's `at`, or the last clearance's `releasedAt`) |
| Approval | the first Top Sheet's publication |
| Payment | the last approval's decision |
| End | `payment.paidOn` |

- **How it's counted:** the days in a stage are the working days to the next entry time. The current stage counts up to today.
- Stages a case never reached are left out.
- Each stage's SLA reference comes from `SLA_WD`. Exit tasks has no single SLA, so it is shown without a reference line.
- **Alternative rejected:** parsing `events[]`. The texts are for people to read, not stable enough to parse.

**D3. Exit interview privacy is enforced in the data layer, not the UI.**
- `interviewStats` returns only per-question totals: count, average, or count per option.
- Suggestions are returned as a list of strings, sorted by text. That order has nothing to do with the cases.
- Any question with fewer than `MIN_ANSWERS = 3` answers returns `{ hidden: true }`.
- The Exit interview summary report reads the same function.
- **Why:** the UI cannot leak what it never receives.

**D4. Reports as definitions.**
`src/lib/data/exit-cases/reports.ts` holds `REPORTS: ReportDef[]`. Each definition has:
- `{ id, title, sub, filters: FilterKey[], columns: Column[], rows(cases, today) }`
- for each column, `{ key, label, kind: 'text' | 'date' | 'number' | 'money', total?: boolean }`

The page renders any definition the same way. Filtering is a shared function:
- **Period:** checks `submittedAt`.
- **Department, route and exit type:** check the profile and case fields.
- **Stage:** checks `currentStageKey`.

Rows carry the filter fields alongside the display values.
- **Alternative rejected:** one component per report. That means 8 copies of the table, filters and export.

**D5. URL state.**
- Admin Overview uses `?tab=`.
- Reports uses `?report=` plus `period`, `dept`, `route`, `stage`, `type`, `sort` and `dir`. Chart links build these addresses.
- **Why:** links from charts, reloads and shared links all open the same view. This matches how the desks keep their tab.

**D6. CSV and print without libraries.**
- **CSV:** a small `toCsv(columns, rows)` quotes values containing a comma, quote or newline and doubles inner quotes. The file downloads through a Blob and an `<a download>`. `downloadText` already exists for closure documents, so it is reused.
- **Print:** `window.print()` with a `@media print` block on the Reports page that hides the app shell, the catalogue and the buttons. It shows the report title and the active filters.

**D7. Layout.**
- **Admin Overview:** `PageHero` (four `HeroStat`s), then the panel with a `MainTabs` row, then the tab body as a grid of v3 cards (square, `EDGE_GRID` lines).
- **Reports:** the same two panes as Exit Settings › Clearance checklists:
  - **Left:** a 280px catalogue nav with counts.
  - **Right:** the report header, then a filter row of square selects (`FIELD`) with Export CSV and Print at the end, then the table with a sticky header and a totals `<tfoot>`.
- **Sidebar:** gets `Admin Overview` (LayoutDashboard icon) and `Reports` (FileBarChart icon) at the top of `deskLinks`, with no count.

## Risks / Trade-offs

- [About 30 sample cases make monthly and tenure charts sparse] → Charts are chosen to read well with small counts: bars and columns with value labels, no smoothed lines for monthly exits. Empty groups show "No exits".
- [Stage entry times are inferred (D2), so a missing timestamp on an old sample case could skew an average] → Stages without both timestamps are skipped, never counted as 0. The check script covers a case with gaps.
- [Importing L&D chart components from Offboarding couples the two modules] → They are presentational and take props only. If L&D changes one, a shared folder can come later.
- [A group of 3 is a low anonymity threshold] → It is one constant. Raise it once real data exists.

## Open Questions

- Sidebar position was not confirmed. The plan puts both pages at the top of the Offboarding menu, which is a one-line change to move.
