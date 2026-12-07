Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 Types (design 1): `Completed` and `No-show` line statuses with tones; `MdpLine.rebatched`, `completedAt` and `review`; `IltTraining.assessed`; `AttendanceSheet.results`. Count the new statuses in `demandReport`. Verify `npm run check` passes and the demand-report asserts still hold, with Completed and No-show lines still counted.
- [x] 1.2 Completion gate (design 2): `progressFromAttendance` needs Pass for an assessed training, and add `attendanceStore.setResult`. Verify with self-check asserts that, on an assessed training, full attendance with no result is In progress at 100%, and a Pass makes it Completed.
- [x] 1.3 Add `tna/delivery.ts` (design 3, 5, 7, 8): `outcomeOf`, `reviewsDue`, `deliveryReminders`, `deliveryReport`, `deliveryCsv`. Verify with self-check asserts:
  - completed progress gives Completed;
  - a past end date without completion gives No-show;
  - a review is not due at 29 days and is due at 30;
  - a session tomorrow gives a reminder;
  - the report gives the spec's 60% delivered, 30,000 actual cost and 2,500 per completed person;
  - CSV rows plus totals.

## 2. Store actions

- [x] 2.1 Add `refreshDelivery`, `rebatch` and `reviewLine` to `cycleStore`, and call `refreshDelivery` from `ensure` and after `attendanceStore.touch` (design 3–5). Make `courseSummary` count Completed as enrolled. Verify with self-check asserts in the SSR stub:
  - marking full attendance on a batch training makes the line Completed;
  - after the end date, the line is No-show;
  - re-batch puts it back in the pool, marked, and a second re-batch is refused;
  - a review before 30 days is refused, and one after is saved once;
  - Completed lines still show in the history `done` map.

## 3. UI

- [x] 3.1 Wizard and Participants (design 9): the Assessed Checkbox for live training (carried by the draft); the Result column on the attendance grid; the result on the learner's training page. Verify `npm run check` passes.
- [x] 3.2 Live-training feedback (design 6): an action-center item and the FeedbackForm on a completed live training. Verify `npm run check` passes.
- [x] 3.3 Team MDPs and the Learn dashboard (design 5, 7): Reviews due with the inline review row; no-shows and session reminders on Learn team; session and feedback reminders on the Learn dashboard; `refreshDelivery` on mount of My MDP, Learn team, the Learn dashboard and TNA Cycles. Verify `npm run check` passes.
- [x] 3.4 Plan tab: Re-batch on No-show rows in CourseBatches, a Re-batched pill there and in My MDP's line status. Verify `npm run check` passes.
- [x] 3.5 Delivery tab (design 8): `delivery/DeliveryReport.svelte` with a totals row and CSV export, at `view=delivery` on Closed cycles after Plan. Verify `npm run check` passes.

## 4. Checks

- [x] 4.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 4.2 Browser check by the user:
  - in a closed cycle's Plan, create and publish a batch training;
  - on Participants, mark attendance (and Pass on an assessed one) and see lines Completed in My MDP;
  - move a training's end date into the past with someone absent, see No-show on Team MDPs, and Re-batch it once;
  - give live-training feedback from My Courses;
  - see the Delivery tab figures and export the CSV.
