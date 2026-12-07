## Context

Overview tabs live in `components/learning-development/overview/` with hand-written SVG charts (`Donut`, `Columns`, `Funnel`) coloured by `viz.css` roles; figures come from pure functions in `progress/metrics.ts` over `Data` (trainings, progress records, employees, today). Progress records keep `startedAt`, `completedAt`, lesson `done` dates and test `attempts[].at`, so monthly series can be derived without new data. `OverviewTab` is also used by Teach → Teaching Analytics.

## Goals / Non-Goals

**Goals:** fewer, decision-relevant figures; trend-led charts; one consistent chart style; reuse existing metrics and links.

**Non-Goals:** new data or storage; a chart library; changing the course analytics drill-down page; exporting.

## Decisions

- **Hand-written SVG charts, no library.** Add `AreaChart` (smooth curve with gradient), `LineChart`, `Sparkline` and `HBars` next to `Donut`/`Columns`. They inherit `viz.css` colours and dark mode and match the app; a library would add weight and a second visual language.
- **Monthly series in `metrics.ts`**: `monthly(d, months = 12)` returns per month `{ month, started, completed, enrolled, completionPct, passRate, overdue }` from record dates (`startedAt`, `completedAt`, final attempts). KPI deltas compare the last two months. Pure, so it gets self-check asserts.
- **Smooth curves** via a small monotone cubic path helper (no overshoot), shared by AreaChart, LineChart and Sparkline.
- **Tooltips**: one shared tooltip positioned over the SVG; points are focusable for keyboard users.
- **Needs action** reuses `attention()` (overdue, behind schedule, low pass) plus trainings pending review.
- **People filters**: keep `PeopleFilters` but show only search, department and status; the other fields stay readable from the address so old links work.
- **Top performers** moves from `OverviewTab` to `PeopleTab` with the same logic.

## Risks / Trade-offs

- [Sparse sample data gives flat trends] → months with no data show as zero, not gaps; the seeded progress spreads dates over weeks.
- [Teaching Analytics shares OverviewTab] → it gets the new layout too, scoped to the trainer.
- [12-month window is an assumption] → one constant in `monthly()`; switching to the July–June cycle is a small change.
