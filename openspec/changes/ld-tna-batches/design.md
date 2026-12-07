## Context

See proposal.md (Why). What exists after P4:

- **Data.** A Closed cycle holds MDPs with HR Approved lines carrying their snapshots (level, cluster, location, business). `demandReport` and `lineKey` in `tna/admin.ts` group lines by course (courseId, or `new:<title>` for Additional lines kept as new courses).
- **Store.** `cycles.svelte.ts` saves `{ cycles, mdps }` under `ld-tna-cycles-v2`, with actions logged to `mdp.log`.
- **Trainings.** `TrainingForm` accepts `prefill { title, objective, people, place, window }`. The create page sets the kind from `?kind=`. Publishing a training records the invitation batch, which is the existing invitation and notification.
- **Precedent.** The removed annual plan linked a training to a slot from the create page on save. P5 re-adds that one pattern for batches.
- **Lines.** `LineStatus.svelte` shows line statuses. Export-2's "Approved By" reads the last log entry that has the line's `lineId`.

## Goals / Non-Goals

**Goals:**
- One pure module for the planning rules (pool, priority, fill, waitlist, minimum, cost, date window), covered by the self-check.
- Batches enrol through the existing training wizard, so sessions, trainer, venue, invitations and progress work unchanged.

**Non-Goals:**
- Attendance, no-show re-batch and completion (P6).
- A batch calendar view.
- Splitting one batch into several trainings.
- E-learning batches.

## Decisions

### 1. Data (`tna/types.ts`)
```ts
LineStatus += 'Scheduled' | 'Enrolled'
Cycle.minBatch?: number                 // default 10
Mdp.assignedByHr?: true                 // an Approved MDP created by direct assignment
Batch {
  id; cycleId; courseKey; title;
  audience: { levels; clusters; locations; businesses };   // [] = everyone
  startDate; endDate;
  delivery: 'in-person' | 'online';
  capacity; costPerHead;
  placed: string[];                     // line ids (Scheduled, or Enrolled once linked)
  waitlist: string[];                   // line ids, in order
  trainingId?;
}
```
- Lines are referenced by `${mdpId}/${lineId}`, so one id is unique across MDPs.
- The store saves `{ cycles, mdps, batches }` under `ld-tna-cycles-v3`. v2 is dropped and reseeded, so P4 sample changes are lost; that's acceptable for demo data.

### 2. Planning rules (`tna/batches.ts`, pure)
- `pool(cycle, mdps, courseKey)`: lines of that course with status HR Approved (unplaced), each with its MDP's snapshot and `submittedAt`.
- `priority(a, b)`:
  - source rank (Supervisor 0, HR 1, Self 2);
  - then `submittedAt`;
  - then staff ID.
- `matches(audience, snapshot)`: each non-empty list must contain the snapshot's value (levelId, clusterId, location, business).
- `fill(batch, pool, earlierWaitlists)`:
  - candidates are earlier waitlists' lines that match and are still unplaced, then the matching pool in priority order;
  - each person is taken once per course;
  - returns `{ placed, waitlist }`.
- `belowMinimum(batch, min)`: in person and `placed.length < min`.
- `dateError(cycle, start, end)`: the window runs from `${y}-09-01` to `${y+1}-06-30`.
- `courseSummary(cycle, mdps, batches)`: per course, approved, placed, enrolled, waitlisted, deferred and still to place.

### 3. Store actions (`cycles.svelte.ts`)
- **`addBatch(cycleId, courseKey, fields)`:**
  - validates dates and capacity, then runs `fill`;
  - placed lines become Scheduled;
  - each touched MDP gets one log entry, "Scheduled in <course> batch <start>", written without `lineId` so Export-2's "Approved By" keeps showing HR's approval.
- **`updateBatch`:**
  - only while the batch has no training;
  - changing the audience or capacity refills it (merge);
  - changing delivery to online clears the below-minimum flag.
- **`deleteBatch`:** only without a training. Its lines return to HR Approved, and waitlists drop them.
- **`removeFromBatch(batchId, lineRef)`:** the line returns to HR Approved, and the next matching waitlisted line moves in.
- **`moveFromWaitlist(batchId, lineRef)`:** only when there is a free seat.
- **`deferRemaining(cycleId, courseKey)`:** every unplaced (HR Approved) line of the course, waitlisted or not, becomes Deferred with "Below minimum batch size" and is logged per line.
- **`setMinBatch(cycleId, n)`.**
- **`linkTraining(batchId, trainingId)`** is called from the create page on save, then **`syncBatch(batchId, participants, published)`**:
  - placed lines whose employee is a participant become Enrolled once the training is published;
  - placed lines whose employee is not a participant return to the pool.
- **`directAssign(cycleId, offeringId, employeeIds)`:**
  - for each person, add an HR line (HR Approved) to their MDP in the cycle, unless they already have a non-rejected line for that course;
  - a person without an MDP gets a new MDP with `status: 'approved'`, `assignedByHr`, a snapshot built from their current details (supervisor from the master when valid) and `approvedAt` now;
  - each is logged with role HR.

### 4. Create page (`create-plan-training/create/+page.svelte`)
- `?need=batch:<id>` resolves the batch and the course's offering (folder path from the cycle offering: `categoryId`, `subId`, `typeId`).
- The prefill is:
  - `title`: the course title;
  - `place`: the offering path;
  - `people`: `{ label: 'Batch: <course>', ids }` of the placed employees;
  - `window`: the batch dates;
  - kind `ilt`, and delivery online when the batch is online. This sets the form's session mode default, if `TrainingForm` exposes one; otherwise the batch's delivery is noted in the intro.
- `finish()`: after save, if the batch has no training yet, call `linkTraining`, then `syncBatch` with `trainingPeople(saved)` and whether it is published.
- A small helper `participantsOf(t)` comes back in `requests/needs.ts`. It is the removed `trainingPeople`: participants once published, audience otherwise.
- **New courses:** a batch whose courseKey is `new:` has no offering, so Create training shows "Add this course to the catalogue first" with a link to the course lister.

### 5. UI (`components/learning-development/batches/`)
- **PlanTab:**
  - the min-batch field;
  - the course list as a rounded-xl divided list: title, counts (approved, placed, enrolled, waitlisted, deferred, to place), and an expand control;
  - Direct assign as a side section.
- **CourseBatches** (expanded course):
  - the batch list: dates, delivery, audience summary, `placed/capacity`, total cost, a below-minimum pill with Merge (edit audience), Run online and Defer, and the training's status and link;
  - "+ Batch" opens BatchEditor inline;
  - each batch expands to show placed people (with Remove) and the waitlist (with Move in), in tidy divided rows.
- **BatchEditor:**
  - audience as Checkbox divided rows for levels and clusters (the clusters seen in the pool), plus locations and businesses;
  - date inputs, a delivery select, capacity and cost per head as `NUMBER_FIELD`;
  - live preview: "Fills N, M on the waitlist".
- **DirectAssign:** a course select (the cycle's offerings), audience ticks or a name search, a preview count, then Assign (inline confirm).
- **LineStatus:** Scheduled uses primary-soft, and Enrolled uses status-present.
- **TNA Cycles:** a Closed cycle gains a Plan tab between Dashboard and Demand report.

### 6. Demand report and statuses
- `demandReport` counts lines with status in `{HR Approved, Scheduled, Enrolled}`, and its undecided count stays the same.
- Line-status code elsewhere is unchanged: Demand already counts lines that are not Rejected or Deferred, and `canHrApprove` applies only before approval.

## Risks / Trade-offs

- **The sample cycle is published, not closed**, so the Plan tab is empty until HR closes it → The browser check closes the cycle first (set the close date to today, then Close, as in P4). HR review then approves what is left.
- **Little approved demand in the sample** (2 approved MDPs plus whatever HR approves) → It is enough to show batches. Direct assignment adds volume quickly (e.g. Labour Law to Factory).
- **Creating a training outside the batch link** (editing it later from Manage) doesn't resync → `syncBatch` also runs on every save of a training linked to a batch, through the same create-page hook, as with the earlier slots.
- **The key bump drops saved P4 state** → Acceptable for demo data.

## Migration Plan

- Storage moves to `ld-tna-cycles-v3`; v1 and v2 are cleared.
- OpenSpec: archive `ld-tna-mdp-admin` before this change.
