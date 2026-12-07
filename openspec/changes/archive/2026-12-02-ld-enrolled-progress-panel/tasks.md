## 1. Data

- [x] 1.1 In `progress/metrics.ts` add `enrolledFigures(d, trainingId, marks?)` and `personProfile(d, employeeId, trainingId, marks?)` as specified in design decision 2. Extend the module's check (or add a small `metrics.selfcheck`) for:
  - completed count and share, average progress, overdue with a personal extended date;
  - average best score and pass rate only when the course has a final;
  - attendance per session counts Present and Late over marked;
  - a person with no other trainings gets an empty list.

  Verify with `npm run check` and the self-check printing `ok`.

## 2. Components

- [x] 2.1 Extract the people table from `overview/CourseAnalytics.svelte` into `enrolled/RosterTable.svelte` (props: rows, training, passPct, optional `onopen`). `CourseAnalytics` renders it without `onopen`. Verify with `npm run check`.
- [x] 2.2 Add `enrolled/MiniProfile.svelte` (a `Modal`: identity, this training, across L&D, other trainings, attendance marks, Escape closes). Verify with `npm run check`.
- [x] 2.3 Add `enrolled/EnrolledPanel.svelte`: figures, status `Donut`, department `Columns`, score bands and pass rate for finals, attendance per session for live, the roster; and the draft or pending state ("invited at launch", note, link to the People step). Verify with `npm run check`.

## 3. Page

- [x] 3.1 In `create/+page.svelte`: add the Edit / Enrolled tabs for an existing training (not `?add=`), `?view=enrolled`, `progressStore.ensure()` on mount, and hide the stepper and footer buttons in Enrolled without recreating the form. Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check`, then ask the user to open `?edit=t-1` (launched, with progress) and `?edit=t-13` (draft) at `?view=enrolled`, the Overview course page, and the Edit view, and confirm the spec's scenarios.
