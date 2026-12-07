## Context

See proposal.md. Things already in the code:

- **The courses page.** `learn/courses/+page.svelte` uses `DeskShell` with Mine | Browse tabs. The Mine tab lists every enrollment as a `CourseCell`, live trainings included.
- **Learner helpers.** `progress/learner.ts` has:
  - `myTrainings(mine, today)` (upcoming);
  - `pastTrainings(trainings, personId)` (finished, with watchable recordings);
  - `segments`.
- **Cells.** `learn/TrainingCell` (upcoming, Join) and `learn/PastTrainingCell` (recordings) exist.
- **Attendance.** `attendanceStore` sheets hold a mark per session and per person. `attendance/rules.ts` has `markOf` and `counts` (Present and Late count as attended).

## Goals / Non-Goals

**Goals:**
- Separate tabs for courses and trainings.
- Past trainings shown with per-session attendance.
- Browse unchanged.

**Non-Goals:**
- Changes to the dashboard (it keeps Your trainings and Past trainings).
- Attendance editing by learners.
- Phone layouts.

## Decisions

### D1. One page, three tabs
Keep the route. Tab ids are `courses` (default), `trainings` and `browse`. Map an unknown or missing `tab` to `courses`.

The amber panel depends on the tab:
- **Courses:** Due soon (today's logic over e-learning only).
- **Trainings:** Coming up (next 4 sessions, as on Schedule).
- **Browse:** Due soon.

Hero figures also change per tab:
- **Courses:** courses, in progress, overdue, completed.
- **Trainings:** upcoming, attended sessions, past trainings, certificates.

### D2. `trainingHistory` helper
Add a pure helper:

```
trainingHistory(trainings, sheets, records, personId, today)
  -> { t, last, marks: ('attended' | 'missed' | 'unrecorded')[], attended, recorded }[]
```

- It covers live trainings the person is a participant in whose last session date is before today, newest first.
- A session's mark comes from `markOf`, with `counts()` deciding attended.
- With no sheet, every session is `'unrecorded'`.

Recordings come from the existing `pastTrainings` rules, joined by training id. The certificate comes from `certificateStore` by trainingId and person.

### D3. Past training cell
Extend `PastTrainingCell` with an optional `marks` prop rather than adding a second component. It renders one small square per session:
- filled: attended;
- outlined red: missed;
- dashed: not recorded.

Below the squares it shows the count line, a certificate link when issued, and the existing Watch links.

The dashboard keeps using the cell without `marks`, so it looks as it does today.

### D4. Menu label
`menu.ts`: `My Courses` becomes `Courses & Trainings`. The page title changes to match.

## Risks / Trade-offs

- [Seed attendance exists only for some past sessions] → The "not recorded" state covers the rest. The sample Fire Safety and First Aid trainings already have held sessions.
- [The tab id changes from `mine` to `courses`] → The default with no parameter already lands there. Only `?tab=browse` links exist in the code, and they still work.
