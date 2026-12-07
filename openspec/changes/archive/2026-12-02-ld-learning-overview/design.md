## Context

- `trainingStore` (`ld-training-v4`) holds trainings with `participants` (fixed at launch), `audience` start and finish dates, and e-learning `content.finalBank` plus `assessment` rules. Live trainings have `sessions`, `sessionHours` and `sessionCount`.
- `employees.ts` is the mock master (department, designation, employment type, category).
- The shared L&D layout loads stores and the role and hosts `LdDevSimulator`. Desk pages use `PageHero`, the joined `AmberPanel` grid, chip tabs, and `TrainingCard`.
- There is no chart library and no learner portal.

Requirements are in `specs/ld-learning-overview/spec.md`.

## Goals / Non-Goals

**Goals:**
- Progress data shaped like what the portal will produce, so the dashboard code survives the switch.
- Pure aggregation functions that the self-check can test.

**Non-Goals:**
- Real-time updates, server queries, and manager scoping.

## Decisions

1. **Progress model** (`progress/types.ts`):
   ```
   Progress { trainingId, employeeId, status, pct, startedAt?, completedAt?, lessonsDone, attended, attempts: Attempt[] }
   Attempt  { kind: 'pre'|'final', at, marks, total, passed, answers: Record<questionId, 'correct'|'wrong'|'skipped'> }
   ```
   Records are keyed `${trainingId}:${employeeId}`. Answers store the outcome only, not the chosen options. That is enough for FR-4.4 and keeps storage small.

2. **Generation** (`progress/simulate.ts`, pure):
   - A seeded random number generator (mulberry32 seeded from a hash of the key) makes each record deterministic.
   - The status mix depends on how far today is into the training's start–finish window: more completions late in the window.
   - Attempts draw a per-person ability and a per-question difficulty (seeded by question id), so the hardest questions are consistent across people.
   - `advanceWeek(records, trainings, today)` adds 7 days of progress, using the same generator seeded with the week number.
   - Completed always has `pct = 100` and, when a final assessment is required, a passing final attempt.

3. **Store** (`progress/store.svelte.ts`):
   - Key `ld-progress-v1`, holding `{ records, simDays }`.
   - `ensure()` adds Not started records for enrollments that are missing (new participants and new launches) and generates initial records the first time.
   - It also offers `simulateWeek()` and `reset()`.
   - The store derives from `trainingStore`, so it loads after it in the shared layout.

4. **Metrics** (`progress/metrics.ts`, pure, typed inputs and outputs):
   - `heroFigures`, `attention`, `statusSnapshot`, `byDepartment(pct | hours)`, `courseRows`, `courseAnalytics(trainingId)`, `assessmentSummary`, `peopleRows(filters)`, `toCsv(rows)`.
   - "Today" is passed in, so the self-check can use a fixed date.
   - The self-check gets cases for: overdue, pass rate, hardest questions, union of filters, the CSV header and quoting, and determinism (generate twice, then compare).

5. **Charts.** A small `Bars.svelte` (label, value, max, suffix) and a `Stack.svelte` (segments with tokens for the done, doing and not-started colours). They are plain HTML with widths in percent, show the value as text, and use the status tokens (`status-present`, `primary`, `border-default`). The `dataviz` skill is loaded before writing them, to check colours and accessibility.

6. **Page.** `routes/learning-development/overview/+page.svelte` with `PageHero`, then the joined grid with the attention `AmberPanel` and chip tabs. The `?tab=` and `?course=` query values keep Back working. Tabs live in `components/learning-development/overview/`: `OverviewTab`, `CoursesTab`, `CourseAnalytics`, `AssessmentsTab` and `PeopleTab`.

7. **CSV.** `toCsv` quotes fields, and the page downloads the result via `Blob` and a temporary `<a download>`. The file is named `learning-people-YYYY-MM-DD.csv`.

8. **Menu.** Add `{ slug: 'overview', label: 'Learning Overview' }` first in `ldMenu`, with the `LayoutDashboard` icon first in `ldIcons`.

## Risks / Trade-offs

- [Simulated numbers can mislead in demos] → The hero subtitle says "Simulated progress until the learner portal is live".
- [Generating for many enrollments] → About 40 employees × fewer than 10 trainings; trivial.
- [The progress store depends on the shape of trainings] → It only reads public fields; if content changes after attempts exist, questions without stats are shown as "no attempts".
