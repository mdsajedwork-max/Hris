## Context

- The edit page (`create/+page.svelte`) builds a `TrainingForm` and renders hero, `TrainingSummary` and a `Stepper` with the step components. `form.people` is the live resolved audience; `form.existing` is the saved training.
- Progress records exist only for launched trainings (`progressStore.ensure()` fills them; the Overview page calls it on mount). A draft has no records, which is why `t-13` has nothing to show.
- `metrics.ts` is pure (trainings, records, employees and today in, numbers out). `courseAnalytics(d, id)` already returns the roster rows and exam figures; `peopleRows` returns per-person cross-training figures; `byDepartment` is all-trainings only.
- `CourseAnalytics.svelte` holds the roster table inline. `Donut`, `Columns`, `Modal` and `viz.css` are reusable. `attendanceStore.sheets[trainingId].marks[sessionIndex][employeeId]` holds live-training marks.
- `Employee` has id, name, department, designation, employmentType and category only.

Requirements are in `specs/ld-enrolled-progress/spec.md`.

## Decisions

1. **View switch, not a new route.** `?view=enrolled` on the same page, with two tab buttons above the stepper. The `TrainingForm` is created once at the top of the page, so switching hides the form with `{#if}` and does not recreate it, keeping unsaved edits. Shown only when `existing && !addId`. Alternative: a separate route, which would lose the form state and duplicate the hero.

2. **Data = `Data` + two pure helpers in `metrics.ts`.**
   - `enrolledFigures(d, trainingId)` builds on `courseAnalytics` and returns `{ people, status counts, avgPct, avgBest, overdue, byDept, exam, attendance }`. `attendance` is, per session, present-or-late over marked, for live trainings (needs the sheet, so it takes `marks` as a parameter, not the store).
   - `personProfile(d, employeeId, trainingId, marks?)` returns `{ e, here (the person's enrollment row or null), across (from peopleRows, no filters), others (their other launched trainings with status and pct), sessionMarks }`.

   Alternative: compute in components. Rejected: the module's rule is pure figures, and these are easy to self-check.

3. **Components** (`components/learning-development/enrolled/`):
   - `RosterTable.svelte`: the table now inline in `CourseAnalytics`, with an optional `onopen(employeeId)`. `CourseAnalytics` uses it without `onopen`, so Overview does not change.
   - `EnrolledPanel.svelte`: takes `t`, `data` and `planned` ids. Launched: figures grid (`CellGrid`), `Donut` for status, `Columns` for department progress and score bands, roster. Not launched: the planned-people list and the note.
   - `MiniProfile.svelte`: a `Modal` (size md) with the three blocks of the spec; no actions.

4. **Data feed.** The page calls `progressStore.ensure()` on mount and builds `data` like the Overview page (`trainingStore.trainings`, `progressStore.records`, `EMPLOYEES`, `todayIso()`). Attendance comes from `attendanceStore.sheets`, which the L&D layout already loads.

5. **Draft state.** For a non-launched training, `planned` is `form.people` (so unsaved picks show) and rows come from `employeeById`. No fake progress is created.

6. **Mini profile identity.** Initials avatar computed from the name. No photo, email or manager, as the master lacks them; adding them belongs to the HRIS core integration.

## Risks / Trade-offs

- [A published training's "People" step is skipped in the form, so the audience cannot change in Edit] → Enrolled is read-only and the existing "Add people" action stays the way in; the view links to it.
- [`progressStore.ensure()` simulates records on first visit] → Same behavior as the Overview; figures here match it.
- [Pending trainings are not launched, so show planned people only] → By design, matches the spec.
- [Moving the roster table touches Overview] → Pure move, same classes and columns; check by opening `?course=` before and after.
