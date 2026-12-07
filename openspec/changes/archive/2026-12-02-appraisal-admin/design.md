## Context

All data lives in the shared `appraisalStore`. Topic requests are stored on each employee's `topicReview.requests`. `setStage` already auto-confirms unanswered topic reviews. `finalScore` / `gradeFor` compute results. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** HR actions on shared state; dashboard derived from data, not seeded numbers.

**Non-Goals:** setup wizard, templates, Excel, real notifications, direct score edits.

## Decisions

### Decision 1: Tabs within one route
`/appraisal/admin?tab=overview|requests|corp|results|settings` with a tab bar (Overview, Topic requests, Corp scores, Results, Settings). Keeps the shared layout and demo state; tab in URL for sharing.

### Decision 2: HR store actions
`approveTopicRequest(empId, topicId, edit?)`, `rejectTopicRequest(empId, topicId, note)`, `setCorpPercent(empId, pct)`, `advanceStage()`. After the last pending request of an employee is handled, `topicReview.status` becomes `confirmed`.

### Decision 3: Derived dashboard
`adminProgress` derived in the store: counts over all employees in the cycle. Distribution groups `gradeFor(finalScore)` across employees with any score data.

### Decision 4: Chart without a library
Grade distribution as a horizontal bar list (A+ … D) using token colors and widths in %, matching the design system progress bar (A21). Avoids a charting dependency.

### Decision 5: Stage control labels
Map each stage to its advance label (Setup → "Launch cycle", Topic Review → "Lock topics", Self-Rating → "Close self-rating", Supervisor Rating → "Start calculation", Calculation → "Publish results", Result Published → "Open dispute window", Dispute Window → "Close cycle"). Confirmation via the shared `Modal`.

## Risks / Trade-offs

- [Reminder is simulated] → clearly labeled toast text "Reminder sent (demo)".
- [Stage control duplicates the demo switcher] → demo stays labeled Demo; admin control is the real flow.
