## Why

L&D has no way to hear from employees. FDD-02 FR-3.6 and Workflow 5.5 need **training requisitions** (what people need). FR-3.3, FR-3.4, FR-3.5 and Workflow 5.2 need **enrollment and extension requests** with approve or reject decisions. The original "Accept / Decline / Propose New Time" menu needs **RSVPs** to live sessions. All three are *employee → L&D* inputs, so they share one request model and one inbox design. There is no learner portal yet, so the input is simulated, as progress is.

## What Changes

- **Responses** at `/learning-development/responses` (menu slug renamed from `accept-decline-propose`): one inbox with chips **All · RSVPs · Enrollment · Extensions**, plus Open and Decided filters.
  - **RSVP** to a live training: Accepted or Declined (both recorded as answered), or **Proposed a new time** (L&D can **Move the session** to that date, which updates the training and its history, or **Keep the date**). Mandatory trainings cannot be declined.
  - **Enrollment request (FR-3.3)** for a published optional training: **Approve** runs Add people (a new invitation batch). **Reject** needs a reason.
  - **Extension request** for the finish date (FR-3.4) or for an assessment (FR-3.5): **Approve** gives that person a later finish date, so they are no longer overdue. **Reject** needs a reason.
  - Every decision records who, when and a note. The requester is "notified": the decision shows on the item.
  - Accepted and Declined RSVPs show on the Participants attendance grid.
- **Simulated input:** sample requisitions and requests, plus the dev simulator's **"Simulate a week"**, which also creates some new requisitions, RSVPs and requests (deterministic).
- Both pages use the shared L&D desk layout (hero, amber panel, chips).

### Assumptions (recommended defaults, accepted by proceeding)
- Simulated employee input; mandatory trainings cannot be declined (only a new time can be proposed); extensions apply per person; L&D Admin and Trainer only.

### Non-goals
- The employee-side forms (learner portal), manager approval routing (all decisions sit with L&D), and real notifications.

## Capabilities

### New Capabilities
- `ld-responses`: the inbox of RSVPs, enrollment requests and extension requests with their decisions and effects.

### Modified Capabilities
_None in `openspec/specs/`._ Overdue (from the in-flight `ld-learning-overview`) respects a person's extended finish date.

## Impact

- New `src/lib/data/learning-development/requests/` (types, a seeded simulator, pure rules, store `ld-requests-v1`).
- `progress/types.ts` (`Progress.endDate` for a personal finish date) and `metrics.isOverdue`.
- `training/form.svelte.ts` and the create page (`?need=` pre-fill and linking).
- New routes `needs/` and `responses/`, plus components under `components/learning-development/requests/`.
- `menu.ts` slugs, and the dev simulator.
- Depends on `ld-participants-attendance` for showing RSVPs on the attendance grid (apply that one first).
