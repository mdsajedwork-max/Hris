## Why

Learning Overview (Manage) repeats the same figures in the hero, the insight tiles and the charts, shows clever-but-secondary figures (retake effect, leading department, man-hours, catalogue), and has no trend over time. Admins need the few numbers they act on, shown with modern, trend-led charts.

## What Changes

- **Hero**: 4 KPI cards instead of 7 figures: Enrolled, Completion rate, Overdue, Pass rate; each with a sparkline of the last 12 months and the change vs the previous month.
- **Overview tab**: Learning activity (smooth area chart, gradient fill: starts and completions per month, last 12 months) beside Status (donut, completion % in the middle); Department progress (sorted horizontal rounded bars with company-average marker) beside Needs action (overdue learners and trainings pending review, linked). Insight tiles, funnel, man-hours, catalogue, coming up and top performers leave this tab.
- **Courses tab**: Top 5 courses by enrollment (rounded bars) and completion vs overdue per course (stacked bars), then a compact course list (title, enrolled, progress bar, pass rate, overdue badge).
- **Assessments tab**: Pass-rate trend (line, last 12 months) and score distribution (rounded histogram with the pass line), the verify queue only when it has items, and the 5 hardest questions as a bar list instead of the full question map.
- **People tab**: 3 filters (search, department, status) instead of 6; Top performers (podium for the top 3, then a list; moved from Overview); people list with name, department, courses, progress bar and status.
- Charts share one modern style: smooth curves, soft gradient fills, rounded bar ends, light gridlines, hover tooltips, number-first card headers; light and dark mode.
- Supersedes the unfinished `ld-overview-dashboard` change.

Assumption (unconfirmed): trends use the last 12 calendar months by month, and "vs last month" compares the latest month with the one before.

## Capabilities

### New Capabilities
- `ld-overview-redesign`: what Learning Overview shows on each tab and how.

### Modified Capabilities

## Impact

- `routes/learning-development/overview/+page.svelte` (hero), `overview/OverviewTab.svelte`, `CoursesTab.svelte`, `AssessmentsTab.svelte`, `PeopleTab.svelte`.
- New chart components in `overview/`: `AreaChart`, `Sparkline`, `HBars`, `LineChart`; `Donut` and `Columns` restyled.
- New monthly series in `progress/metrics.ts` (starts, completions, pass rate per month, from dates already in progress records). Teaching Analytics reuses `OverviewTab` and changes with it.
