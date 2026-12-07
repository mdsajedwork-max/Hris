Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 Extend `tna/types.ts` (design 1): `Scheduled` and `Enrolled` line statuses, `Cycle.minBatch`, `Mdp.assignedByHr`, `Batch`. Store `batches` under `ld-tna-cycles-v3` (v2 in `OLD_KEYS`), and add the LineStatus tones. Count Scheduled and Enrolled in `demandReport`. Verify `npm run check` passes and the demand-report asserts still hold.
- [x] 1.2 Add `tna/batches.ts` (design 2): `pool`, `priority`, `matches`, `fill`, `belowMinimum`, `dateError`, `courseSummary`. Verify with self-check asserts:
  - priority orders Supervisor, then HR, then Self, then earlier submit;
  - fill respects capacity and sends the rest to the waitlist;
  - earlier waitlists go first;
  - one placement per person per course;
  - the audience filters each dimension;
  - the date window refuses August and July;
  - below-minimum applies to in-person batches only;
  - summary counts add up.

## 2. Store actions

- [x] 2.1 Add `addBatch`, `updateBatch`, `deleteBatch`, `removeFromBatch`, `moveFromWaitlist`, `deferRemaining` and `setMinBatch` (design 3). Verify with self-check asserts in the SSR stub on a closed cycle:
  - adding a batch makes placed lines Scheduled;
  - delete returns them to HR Approved;
  - remove pulls the next waitlisted line in;
  - defer makes the remaining lines Deferred with the reason;
  - Export-2's Approved By is unchanged by scheduling.
- [x] 2.2 Add `linkTraining`, `syncBatch` and `directAssign`. Verify with self-check asserts:
  - sync with a published training makes participants' lines Enrolled and returns the others to the pool;
  - direct assign adds HR lines, skips people already on the course, and creates an Approved MDP marked assigned for people without one.

## 3. Plan tab

- [x] 3.1 Add the Plan tab to Closed cycles in TNA Cycles, with `PlanTab.svelte` (min batch, course list with counts) and `CourseBatches.svelte` (batches, below-minimum actions, placed and waitlist rows, Remove and Move in). Verify `npm run check` passes.
- [x] 3.2 Add `BatchEditor.svelte`: audience ticks, dates, delivery, capacity, cost, live fill preview and errors; also used for Merge. Verify `npm run check` passes.
- [x] 3.3 Add `DirectAssign.svelte`: course select, audience or names, preview, Assign with inline confirm. Verify `npm run check` passes.

## 4. Enrolment

- [x] 4.1 On the create page, add the `?need=batch:<id>` path: prefill, linking on save, `syncBatch` on every save of a batch's training. Bring back `participantsOf`. For a new course with no catalogue Type, show the message and a link to the course lister. Verify `npm run check` passes and a self-check assert that `participantsOf` gives participants once published and the audience before.

## 5. Checks

- [x] 5.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 5.2 Browser check by the user:
  - close the sample cycle and approve what's left in HR review;
  - open Plan;
  - add batches, checking priority and the waitlist;
  - see a below-minimum batch and use Merge, Run online and Defer;
  - Create training from a batch, publish it, and see lines Enrolled in My MDP;
  - assign a mandatory course directly.
