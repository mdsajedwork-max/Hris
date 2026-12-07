## Context

See proposal.md, under Why. After P5, a batch's training is linked by `Batch.trainingId`, and `syncBatch` moves lines to Enrolled when the training is published.

Progress for live training comes from attendance. `attendanceStore.touch` calls `progressStore.applyAttendance`, which uses `progressFromAttendance` in `attendance/rules.ts`. Training history (`tna/offerings.ts` `history`) is built from completed progress records and already feeds the MDP form and its "Completed on …" block.

Learner feedback (`Progress.feedback`, `progressStore.giveFeedback`, `FeedbackForm.svelte`) exists for e-learning only. Man-hours come from `progress/metrics.ts` `manHours`. Everything is stored in local storage, and there is no backend or email.

## Goals / Non-Goals

**Goals:**
- Store outcomes on MDP lines, so My MDP, Team MDPs, exports and reports read a status rather than recomputing it everywhere.
- Reuse attendance, progress, the feedback form and the man-hours code.

**Non-Goals:**
- a scheduler or background job;
- notifications beyond in-app reminders computed on view;
- a question bank for live training.

## Decisions

### 1. Data

- `LineStatus` gains `'Completed' | 'No-show'`, and `LINE_TONE` gets both.
- `MdpLine` gains:
  - `rebatched?: true`;
  - `completedAt?: string`;
  - `review?: { applied: 'Yes' | 'Partly' | 'No'; rating: number; comment: string; by: string; at: string }`.
- `IltTraining` gains `assessed?: boolean`.
- `AttendanceSheet` gains `results?: Record<empId, 'pass' | 'fail'>`.
  - The result lives with attendance, not on `Progress`, so a change goes through the same `touch`, which recomputes progress and certificates.
  - The alternative, `Progress.assessment` set by `progressStore`, would need a second path to recompute completion.
- Storage keys are unchanged: every new field is optional.

### 2. Completion gate

`progressFromAttendance(t, sheet, empId, base)` returns Completed only when every session is attended and, if `t.assessed`, `sheet.results?.[empId] === 'pass'`. Otherwise it returns In progress at 100%. `attendanceStore.setResult(trainingId, empId, result | null)` goes through `touch`.

### 3. Outcomes are stored, refreshed idempotently

`tna/delivery.ts` is pure.

`outcomeOf(line, training, progress, today)`:
- returns Completed, with `completedAt`, when the progress is Completed;
- returns No-show when the training's `audience.endDate < today` and the person has not completed;
- returns nothing otherwise.

Only Enrolled and No-show lines are considered; Completed lines stay Completed.

`cycleStore.refreshDelivery(today)` applies outcomes to every line in a linked batch (`placed` refs), logs each change and saves only when something changed. It runs:
- at the end of `ensure()`;
- after `attendanceStore.touch` (imports go attendance → cycles; cycles does not import attendance);
- on mount of My MDP, Learn team, the Learn dashboard and TNA Cycles;
- in the Plan tab's existing training effect, next to `syncBatch`.

We chose this over deriving the status on every read. Deriving would leave Export-2, the demand report, the log and re-batch each needing the progress data, and re-batch needs state anyway.

### 4. Re-batch

`cycleStore.rebatch(mdpId, lineId)` is refused unless the line is No-show and not yet `rebatched`. It sets HR Approved and `rebatched: true`, removes the ref from its batch's `placed`, and logs. It then falls into `pool` / `courseSummary` "to place" with no change there.

`courseSummary` counts Completed as enrolled. It leaves No-show out of every column except approved, so Plan's columns still add up through `toPlace`. A "Re-batched" pill shows in CourseBatches rows and in My MDP.

### 5. Effectiveness review

`reviewsDue(mdps, supervisorId, today)` returns Completed lines with no review, at least 30 days after `completedAt`, on MDPs whose `snapshot.supervisorId` is the supervisor.

`cycleStore.reviewLine(mdpId, lineId, review)` does the following:
- refuses when the actor is not that supervisor (or HR acting) or when it is too early;
- refuses a second review;
- otherwise logs and saves.

UI: a "Reviews due" section on Learn team, with an inline form row: an Applied select, a 1–5 rating and a comment.

### 6. Feedback for live training

- `actionCenter` (in `learner.ts`) adds a `feedback` item for a completed live training without feedback.
- The live-training branch of `learn/courses/[id]` shows `FeedbackForm` once completed.
- `courseRating` already averages any training's feedback.

### 7. Reminders

`deliveryReminders(personId, mdps, batches, trainingOf, titleOf, today)` returns items of the form `{ kind: 'session' | 'review' | 'no-show', title, text, href }`:
- **session:** an Enrolled line whose training has a session dated `today + 1`. Shown to the employee and to their MDP supervisor.
- **review:** a review due (see 5).
- **no-show:** a team line that is No-show and not re-batched.

`cycleStore.remindersFor` wraps it. The items render on the Learn dashboard and on Learn team (panel items, plus `delivery/TeamDelivery.svelte` with the inline review rows). Feedback due comes from the action center (6) and from My Courses' Trainings panel.

### 8. Delivery report

`deliveryReport(c, mdps, batches, trainings, records)` returns `{ rows, total }`, with one row per course key. Each row holds:
- approved, enrolled, completed, noShow, deferred, deliveredPct;
- manHours: the sum of `manHours` over the batch trainings' enrolments;
- plannedCost, actualCost, perCompleted;
- avgFeedback (from the batch trainings' records) and avgEffectiveness (from line reviews).

`deliveryCsv(report)` builds the CSV, using the same CSV helper as `reportCsv`.

The tab is `delivery/DeliveryReport.svelte`: a rounded-xl table with a totals row and an Export button. It sits in TNA Cycles as `view=delivery` on Closed cycles, after Plan.

### 9. Wizard and Participants

- **Wizard:** StepCourse shows an "Assessed" Checkbox for live training only. `draft.ts` `toDraft` and `fromDraft` carry `assessed`.
- **Participants:** `AttendanceGrid` gets a Result column when `t.assessed`, cycling blank → Pass → Fail like the marks. The learner's training page shows the result.

## Risks / Trade-offs

- [Outcomes go stale while no page refreshes them] → `refreshDelivery` runs on every page that shows lines and after every attendance change, and it is idempotent.
- [A training's end date moves later after a no-show] → `outcomeOf` re-evaluates No-show lines. A No-show reverts to Enrolled when the end date is no longer past. `syncBatch` only moves Scheduled and Enrolled lines, so it never undoes Completed or No-show.
- [Cost uses the batch's cost per head, not invoices] → this is labelled "planned" and "actual (enrolled × cost per head)". Real invoices are out of scope.

## Migration Plan

All new fields are optional, so stored data loads as is. Rollback means removing the fields; nothing is rewritten.
