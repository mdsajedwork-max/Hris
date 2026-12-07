## 1. Data

- [x] 1.1 Add `monthly(d, months)` to `progress/metrics.ts` (started, completed, enrolled, completion %, pass rate, overdue per month) and KPI deltas; add self-check asserts; verify with `npm run check` and the self-check

## 2. Charts

- [x] 2.1 Add the monotone path helper and `Sparkline`, `AreaChart` (gradient fill, two series), `LineChart`, `HBars` (rounded, sorted, average marker) with a shared hover/focus tooltip; restyle `Donut` (centre figure) and `Columns` (rounded ends); verify with `npm run check`

## 3. Page and tabs

- [x] 3.1 Hero: 4 KPI cards with sparkline and vs-last-month change instead of 7 figures; verify with `npm run check`
- [x] 3.2 Overview tab: activity area chart | status donut; department bars | needs-action list; remove the other sections; verify with `npm run check`
- [x] 3.3 Courses tab: top-5 bars, completion vs overdue stacked bars, compact course list linking to analytics; verify with `npm run check`
- [x] 3.4 Assessments tab: pass-rate trend, score histogram with pass line, verify queue only when non-empty, hardest 5 questions; verify with `npm run check`
- [x] 3.5 People tab: 3 filters, Top performers podium and list (moved from Overview), compact people list; verify with `npm run check`

## 4. Verify

- [ ] 4.1 `npm run check` clean and self-check passing; ask the user to review all four tabs and Teaching Analytics, which shares the Overview tab
