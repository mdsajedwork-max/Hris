## Context

- Employee input does not exist yet. `progressStore` already simulates learner behaviour with a seeded generator (`simulate.ts`: `rng`, `hash`) and "Simulate a week" in `LdDevSimulator`.
- `trainingStore.addPeople` creates an invitation batch.
- Live-training sessions live on `IltTraining.sessions`.
- Overdue is `metrics.isOverdue` (training `audience.endDate`).
- The create page builds `new TrainingForm(existing, add, kind)` from query values.
- The Overview metrics (`assessmentSummary`, `byDepartment`, `heroFigures`, `courseRows`) can supply the suggested needs.
- Menu slugs `tna` and `accept-decline-propose` still point at placeholders.
- The `ld-participants-attendance` change adds the attendance grid, where RSVPs are shown.

Requirements are in `specs/ld-responses/spec.md`.

## Decisions

1. **One request store** (`requests/`, key `ld-requests-v1`):
   ```
   Requisition { id, employeeId, topic, objective, expectedDate, at, status: 'pending'|'acknowledged'|'planned', trainingId?, by?, decidedAt? }
   Req (inbox) { id, kind: 'rsvp'|'enrol'|'extend-batch'|'extend-assessment', employeeId, trainingId, at,
                 rsvp?: { answer: 'accept'|'decline'|'propose'; date?: string; session?: number },
                 requestedDate?: string, reason?: string,
                 decision?: { outcome: 'approved'|'rejected'|'moved'|'kept'|'answered'; by; at; note? } }
   ```
   Accept and Decline RSVPs are created already decided (`answered`).

2. **Simulation** (`requests/simulate.ts`, pure, seeded):
   - `seedRequests(trainings, records, today)` builds 10 to 14 requisitions across about 4 topics (so groups form) and inbox items: RSVPs for live-training participants, a few enrollment requests for optional published trainings from non-participants, and extension requests from overdue or behind learners.
   - `weekRequests(week, …)` adds a handful more.
   - It never creates a Decline for a mandatory training.

   The dev simulator's "Simulate a week" calls it after the progress week, and its reset re-seeds.

3. **Effects:**
   - Approving an enrollment calls `trainingStore.addPeople(trainingId, [emp])`.
   - "Move session" sets `sessions[i].date` and adds a training history entry, through a new `trainingStore.moveSession`.
   - Approving an extension sets `Progress.endDate` (a new optional field) via `progressStore.setPersonalEnd`. `metrics.isOverdue` uses `x.p.endDate ?? t.audience.endDate`.
   - Each decision is written on the item.

4. **Needs logic** (`requests/needs.ts`, pure):
   - `groupDemand(reqs)` groups by normalised topic;
   - `suggestedNeeds(data)` derives suggestions from the Overview metrics, with the thresholds in the spec;
   - `oldPending(reqs, today)`.

5. **Plan a training.** Links go to `create-plan-training/create?need=<id>` (a requisition), `?need=group:<topic>` or `?need=sugg:<key>`. The create page resolves this to `{ title, objective, reqIds }`. It pre-fills `draft.title`, and `draft.learn` or `draft.shortDesc` (the kind is chosen as usual). After `form.save` returns an ID, it calls `requestStore.markPlanned(reqIds, id)`.

6. **RSVPs on attendance.** `requestStore.rsvpFor(trainingId, empId)` returns the latest RSVP answer. The attendance grid shows a small Accepted, Declined or Proposed tag beside each name.

7. **Pages** (desk layout, the same as the other L&D pages):
   - `routes/learning-development/responses/+page.svelte`, with chips **All · RSVPs · Enrollment · Extensions**, an Open/Decided toggle and search.

   Components live in `components/learning-development/requests/`: `RequisitionRow`, `DemandCard`, `SuggestionCard`, `InboxItem` (with inline actions) and `ReasonModal` (reused from Certificates). The slugs are renamed in `menu.ts`, and the routes are built at exactly those addresses.

## Risks / Trade-offs

- [Simulated input could be mistaken for real] → The hero subtitles say "Simulated until the learner portal is live".
- [Moving a session changes the training] → It is recorded in the training history and is visible on the training view.
- [Depends on the attendance change for the RSVP tags] → Apply `ld-participants-attendance` first. Without it, everything else still works.
