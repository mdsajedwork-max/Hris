## 1. Progress data

- [x] 1.1 Add `progress/types.ts` and `progress/simulate.ts`: a seeded generator for initial records (status by window position, attempts with ability vs difficulty, live attendance) and `advanceWeek`. Completed means 100%, with a passing final attempt when one is required. Verify with `npm run check`.
- [x] 1.2 Add `progress/store.svelte.ts` (`ld-progress-v1`; `ensure`, `simulateWeek`, `reset`), and load it in the L&D layout after `trainingStore`. Verify with `npm run check`.
- [x] 1.3 Add `progress/metrics.ts`: hero figures, attention, status snapshot, by-department, course rows, course analytics, assessment summary, people rows with filters, and `toCsv`. Extend the self-check (determinism, overdue, pass rate, hardest questions, filters, CSV quoting, simulate never lowers completion). Verify the self-check prints `ok`.

## 2. Shell

- [x] 2.1 Add `overview` first in `ldMenu` with the `LayoutDashboard` icon. Add "Simulate a week" and "Reset progress" to `LdDevSimulator`. Verify with `npm run check`.
- [x] 2.2 Load the `dataviz` skill, then add `overview/Bars.svelte` and `overview/Stack.svelte` (HTML bars, value labels, status tokens). Verify with `npm run check`.

## 3. Page and tabs

- [x] 3.1 Add `routes/learning-development/overview/+page.svelte`: hero figures with a simulated-data note, the attention panel, and `?tab=` chip tabs. Verify with `npm run check`.
- [x] 3.2 Add `OverviewTab` (status snapshot, progress and man-hours by department, course operations, upcoming sessions). Verify with `npm run check`.
- [x] 3.3 Add `CoursesTab` (sortable rows) and `CourseAnalytics` (`?course=`: people list and FR-4.4 analytics). Verify with `npm run check`.
- [x] 3.4 Add `AssessmentsTab` (totals, marks distribution, pass rate per course, hardest 10, empty state). Verify with `npm run check`.
- [x] 3.5 Add `PeopleTab` (combined filters, table, Export CSV of the filtered rows). Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - the figures and each tab;
  - opening a course's analytics;
  - the filters and CSV export;
  - "Simulate a week" moving the numbers.

## 5. Richer, guided analysis (review feedback)

- [x] 5.1 Replace the plain bars with interactive charts on the dataviz palette (light and dark tokens in `viz.css`):
  - a status ring (click a slice to open People filtered);
  - a learning-journey funnel with drop-offs;
  - department columns with a company-average line (click a column to filter People);
  - a red-to-blue question map (click a tile to read the question);
  - score bands coloured by pass or fail;
  - an improvement card.

  Verify with `npm run check`.
- [x] 5.2 Add "What stands out": plain-language insight cards from the metrics (`journey`, `insights`), each with a link. People filters can arrive through the address. Verify with `npm run check` and the self-check.
- [x] 5.3 Matrix fill for the coloured chart areas only (not sections or modals). Columns, funnel stages, question tiles, tile mini-charts and table progress bars use the `.dotfill` class in `viz.css`: dots sweep in from each mark's bottom-right corner to its top-left, then swell and merge into the solid colour, with marks staggered bottom-right first. Donut slices do the same with an SVG dot pattern. Reduced motion draws them solid. Verify with `npm run check`.
