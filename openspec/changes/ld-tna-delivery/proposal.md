## Why

The doc's delivery and closure flow (`LMS_TNA_Workflow_Plan.md` §3 S5, §6 T9–T14, §8) is still open after P5. Once people are Enrolled through a batch, nothing tracks the rest:
- no attendance outcome on their MDP line;
- no handling for people who don't attend (supervisor notified, re-batched once);
- no assessment for live training;
- no learner feedback for live training;
- no supervisor effectiveness review;
- no report comparing TNA demand with what was delivered, the man-hours and the cost per head.

This is roadmap phase **P6**, doc §13 sprint 6: *"Loop closed for next cycle."*

## What Changes

- **Line outcomes:** an Enrolled line becomes **Completed** when its person completes the batch's training. Training history already shows it (title, In-house/External, competency, done date), and the next cycle's form shows it and blocks the same course. Once the training's end date has passed and the person has not completed, the line becomes **No-show**.
- **No-show handling:**
  - The person's supervisor sees the no-show on Team MDPs.
  - HR can **re-batch** a No-show line **once**: it goes back to HR Approved, into the Plan tab's pool, marked "Re-batched".
  - A second no-show is final: no further re-batch.
- **Assessment for live training:** the create flow gets an **Assessed** switch for live training. On the Participants page, HR marks each participant **Pass** or **Fail**. An assessed training completes only when every session is attended and the assessment is Pass.
- **Feedback for live training:** a participant who completed a live training is asked for a 1–5 rating and a comment (the existing feedback form) from My Courses and the Learn dashboard, until they give it.
- **Effectiveness review:** 30 days after a TNA line is Completed, the employee's MDP supervisor is asked to review it on Team MDPs:
  - was it applied on the job (Yes, Partly, No);
  - a 1–5 rating;
  - a comment.

  HR sees the reviews.
- **Reminders** (in-app, doc §8):
  - the employee and supervisor see "Session tomorrow" the day before a session of an Enrolled line;
  - the employee sees feedback due;
  - the supervisor sees reviews due and no-shows.
- **Delivery report:** a tab on a closed cycle, after Plan. Per course it shows:
  - approved, enrolled, completed, no-show, deferred and delivered %;
  - man-hours;
  - planned cost (placed × cost per head), actual cost (enrolled × cost per head) and cost per completed head;
  - average feedback and average effectiveness.

  It has a totals row and a CSV export.
- **Demand report** keeps counting a line through Completed and No-show.

**Defaults:**
- A no-show is decided when the training's end date is before today.
- Re-batch once per line.
- The review is due 30 days after completion.
- Feedback is optional but reminded.
- The assessment is a pass/fail result entered by HR, with no question bank for live training.
- Costs use the batch's cost per head.

**Out of scope:**
- email, SMS and calendar invites, beyond in-app reminders;
- legacy training-history import and ERP write-back (doc §11);
- questionnaires beyond rating plus comment;
- trainer-entered attendance.

## Capabilities

### New Capabilities
- `ld-tna-delivery`: line outcomes (Completed, No-show), no-show re-batch once with supervisor visibility, the Assessed switch and Pass/Fail result for live training, live-training feedback, supervisor effectiveness review, delivery reminders, and the delivery report with CSV.

### Modified Capabilities
- `ld-mdp`: "MDP lines and snapshot" adds the Completed and No-show line statuses.
- `ld-mdp-admin`: "Demand report" counts lines from HR Approved through Completed and No-show.
- `ld-attendance`: "Attendance drives progress": an assessed live training completes only with a Pass.

## Impact

- **Data:**
  - `tna/types.ts`: `LineStatus` gains Completed and No-show; `MdpLine.rebatched?`, `MdpLine.review?`;
  - `tna/delivery.ts` (new, pure): line outcome from progress, no-show rule, reviews due, delivery report rows and CSV;
  - `tna/cycles.svelte.ts`: `refreshDelivery`, `rebatch`, `reviewLine`;
  - `training/types.ts`: `IltTraining.assessed?`;
  - `attendance/types.ts`: `AttendanceSheet.results?` (Pass/Fail per participant);
  - `attendance/store.svelte.ts`: `setResult`;
  - `attendance/rules.ts`: the completion gate.
- **UI:**
  - TNA Cycles: a Delivery tab (`components/learning-development/delivery/DeliveryReport.svelte`);
  - Plan tab: Re-batch on No-show lines;
  - Participants page: a Pass/Fail column for assessed trainings;
  - create wizard: the Assessed switch;
  - Team MDPs: no-shows and reviews due;
  - My Courses and the Learn dashboard: feedback and session reminders;
  - `LineStatus.svelte`: tones for the new statuses;
  - `training/selfcheck.ts`.
- No new dependencies.
- **Ordering:** depends on `ld-tna-batches` (archive it first).
