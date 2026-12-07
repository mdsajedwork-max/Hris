## Why

The doc's after-TNA flow (`LMS_TNA_Workflow_Plan.md` §6, §3 S4) takes the approved lines of a closed cycle and turns them into **batches**:
- check each course against a minimum batch size, and merge, offer online or defer when it falls short;
- create batches by level, cluster, location and business, with dates, delivery, capacity and cost;
- auto-assign nominees, supervisor-added first and then earliest submit, with overflow going to a waitlist;
- enrol and notify.

P4 produces the demand report but nothing plans from it. This is roadmap phase **P5**, doc §13 sprint 5: *"HR can schedule from approved demand."*

## What Changes

- **New: Plan tab** on a closed cycle in TNA Cycles. It lists each course with approved demand (from the demand report): approved, placed in batches, enrolled, on a waitlist, deferred, and still to place. It also shows the cycle's **minimum batch size** (default 10, editable on the tab).
- **New: batches.** For a course HR adds a batch with:
  - an audience narrowed by level, cluster, location and business (none ticked means everyone approved for the course);
  - a start and end date within Sep–Jun of the cycle;
  - delivery in person or online, and capacity;
  - cost per head, from the course and editable, giving the batch's total cost.

  The batch **auto-fills** from the approved lines that match its audience and are not yet placed, in priority order: lines added by the supervisor, then by HR, then the employee's own, then earliest submit, then staff ID. Up to capacity they are placed (line **Scheduled**); the rest go to the batch's **waitlist**. A later batch of the same course takes the waitlist first. HR can remove a person, which returns their line to the pool, or move a waitlisted person in when a seat frees.
- **Minimum batch size:** an in-person batch with fewer people than the minimum is flagged. HR can:
  - **merge**: widen the audience;
  - **run online**: no minimum applies;
  - **defer** the course's unplaced lines with the reason "Below minimum batch size". They become Deferred, for a later cycle.
- **Enrol through the training wizard:** **Create training** on a batch opens Manage Courses & Trainings' create flow, pre-filled with:
  - the course's catalogue folder and title;
  - the placed people as one pick;
  - the batch dates;
  - delivery online when the batch is online.

  Saving links the training to the batch. When the training is published, its participants' lines become **Enrolled**; the wizard already sends the invitation (the in-app notification). People HR took out in the wizard go back to the pool. A batch with a training shows its status and participants.
- **HR direct assignment** (doc §6: mandatory courses outside the MDP): HR picks a course of the cycle and an audience (levels, clusters, locations, businesses, or named people). People who have an MDP in the cycle get an HR line on it (source HR, HR Approved) and join the batch flow like any approved line. Others get an HR-assigned line on a new approved MDP created for them, marked "Assigned by HR".
- **Line statuses** gain **Scheduled** and **Enrolled** (doc §5 line status). My MDP, Team MDPs and HR review show them. The demand report keeps counting a line once it is Scheduled or Enrolled.

**Defaults:**
- Minimum batch size 10.
- Batch dates must fall between 1 September of the cycle's first year and 30 June of its second (doc annual calendar).
- Instructor-led trainings only, since TNA courses are classroom or online sessions.
- A course kept as a new course needs its catalogue Type before Create training; the batch can be planned before that.
- Priority ties go to the earlier submit, then staff ID.

**Out of scope:**
- attendance, no-show and the single re-batch, completion, history write-back, feedback and effectiveness review, and the TNA-vs-delivered, man-hours and cost-per-head reports (P6);
- email and calendar invites beyond the existing invitation records;
- planning for a cycle that isn't closed.

## Capabilities

### New Capabilities
- `ld-tna-batches`: the Plan tab and minimum batch size, batches (audience, dates, delivery, capacity, cost), auto-fill with priority and waitlist, below-minimum handling (merge, online, defer), Create training from a batch with enrolment sync, and HR direct assignment.

### Modified Capabilities
- `ld-mdp`: "MDP lines and snapshot" adds the Scheduled and Enrolled line statuses.
- `ld-mdp-admin`: "Demand report" counts lines that are HR Approved, Scheduled or Enrolled.

## Impact

- **Data:**
  - `tna/types.ts`: `LineStatus` gains Scheduled and Enrolled; `Cycle.minBatch?`; `Batch`; `Mdp.assignedByHr?`;
  - `tna/batches.ts` (new, pure): pool of approved lines per course, priority order, fill, waitlist, below-minimum check, cost, date window;
  - `tna/cycles.svelte.ts`: batches state and actions, saved under key `ld-tna-cycles-v3` (v2 dropped and reseeded);
  - `tna/seed.ts`: unchanged, since the sample cycle stays published (no closed sample).
- **UI:**
  - TNA Cycles closed cycle: a Plan tab with `components/learning-development/batches/` (PlanTab, CourseBatches, BatchEditor, DirectAssign);
  - `create-plan-training/create/+page.svelte`: the `?need=batch:<id>` path, linking and syncing on save;
  - `LineStatus.svelte`: new tones;
  - `tna/admin.ts`: the demand report counts the new statuses;
  - `training/selfcheck.ts`.
- No new dependencies.
- **Ordering:** depends on `ld-tna-mdp-admin` (archive it first).
