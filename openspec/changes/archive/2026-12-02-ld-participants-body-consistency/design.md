## Context

- The shell in `participants/+page.svelte` (PageHero, AmberPanel, tab chips) already matches Overview, Invitations and Certificates; only the body differs.
- Reference patterns already in the app: `TrainingView` and `CourseAnalytics` headers (title, muted line, `CellGrid` tiles), `H`/`SUB` section headings, `RosterTable` (avatar, soft pills), `CoursesTab` (table with a dot-matrix bar), `Columns` charts.
- Data for the new figures already exists: `held`, `markOf`, `attendedSessions`, `isMarked` in `attendance/rules.ts`; the hero computes the same attendance rate across all trainings.
- `HoursReport` already uses `Columns` and bordered tables, so it needs only the avatar and heading touch.

Requirements are in `specs/ld-participants-body/spec.md`.

## Decisions

1. **One pure helper** `trainingFigures(t, sheet, today)` in `attendance/rules.ts` returning `{ held, marked, rate, completed, perSession }`. The detail tiles and the chart read it, and the list table can reuse `held`/`marked`/`completed`. Alternative: compute in the page, as the hero does today; rejected because the detail view and list would duplicate it and it is easy to assert in the self-check.

2. **Soft pills with words, not letters.** Marks use `bg-status-*-bg text-status-*-text` and the full word, which removes the legend and matches `RosterTable`. Cell width stays `min-w-28` per session so "Present" fits. Alternative: keep square P/L/A buttons with softer tones; rejected as it keeps the dense, legend-dependent look.

3. **Shared `Avatar.svelte`** (initials, size prop) in `enrolled/`, used by `RosterTable`, `MiniProfile`, `AttendanceGrid` and `HoursReport`. It removes the duplicated initials expression from the roster and profile.

4. **List as a table.** Same markup as `CoursesTab` (bordered table, `bg-surface-alt` head, `hover:bg-inset` rows), no sorting or timing filter (not asked for). The dot-matrix bar and its colours are kept.

5. **Upload block** uses the `Button` component (`outline`, `sm`) and a plain section heading, replacing the dashed card. Behavior untouched.

6. **Order in the detail view:** header and tiles, chart, grid, upload. The chart sits above the grid because it answers "how is it going" before the person-by-person detail.

## Risks / Trade-offs

- [Word pills widen the grid for trainings with many sessions] → the grid already scrolls horizontally with a sticky name column.
- [Moving initials into `Avatar` touches the Enrolled roster and mini profile] → pure refactor, same classes; check them once after.
- [Attendance rate on the tile counts the training only, the hero counts all trainings] → labelled by context (the tile is inside the training's page).
