## Context

The store already models `supervisor: SupervisorRatingSet` and `dispute?: Dispute` per employee, derives `directReports`, and exposes `finalScore` / `commentRequired`. The percentage `RatingInput` is reusable. The demo "View as" switcher lets you act as Farhana Kabir (supervisor of the default user), so a rating given in Team shows up in that user's My Appraisal. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** complete supervisor flow on shared state; reuse the rating control and scoring.

**Non-Goals:** delegation, HR escalation, notifications.

## Decisions

### Decision 1: Store actions keyed by employee id
Add `setSupervisorRating(empId, topicId, pct)`, `setSupervisorComment`, `setSupervisorRemark`, `submitSupervisor(empId)`, `resolveDispute(empId, decisions)`. Guard: the employee must be a direct report of the current user and the stage must match.

### Decision 2: Status derivation in one function
`teamStatus(appraisal, stage)` in `src/lib/appraisal/status.ts` returns `{label, tone, action}` so list and detail agree.

### Decision 3: Master/detail on one route
`/appraisal/team` shows the list; `?emp=<id>` opens the rating/concern view for that report (URL-shareable, back returns to list). Alternative: nested route `/appraisal/team/[id]` — equally fine; query param keeps the shared layout and demo state without new route files.

### Decision 4: Dispute data
`Dispute` gains `decisions: {topicId, action: 'update' | 'keep', newRating?, note}[]` and `previousFinal: number` (points, captured when resolving). `ResultCard` shows "Previous x → New y" when `previousFinal` is set.

### Decision 5: Gap highlight is advisory
Gap = |supervisor − self| ≥ 20 → amber row accent + "Gap N pts — explain in your comment". Not a validation rule (assumption; easy to make mandatory later).

## Risks / Trade-offs

- [Supervisor rating the default user requires switching "View as"] → documented in the empty/no-team state and demo tooltip.
- [Resolving concern changes a published score] → intended by the plan; previous score retained for transparency.
