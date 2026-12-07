## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI).

## 1. Registry and role context

- [x] 1.1 Extend `ExitRequest` with optional `exitType`, `team`, `ownerId`; add `data/exit-cases/registry.svelte.ts` with `cases`, `act(caseId, fn)`, persistence and versioned load. Verify `npm run check` passes and old saved data is discarded.
- [x] 1.2 Add `data/exit-cases/role.svelte.ts` (acting role, person) and `visibleCases` selector per FRD section 5. Verify supervisor, HR and employee scopes by reasoning through three sample cases and `npm run check` passes.
- [x] 1.3 Add `data/exit-cases/seed.ts` building about 8 cases (all routes, Routing to Closed) via the real lifecycle actions. Verify `npm run check` passes and each stage appears at least once.
- [x] 1.4 Add `actionsFor(role, cases, today)` selector (forward due, handover to acknowledge, clearance to release, rejected awaiting reply) using `planSla`. Verify counts for the seed set by reasoning and `npm run check` passes.
- [x] 1.5 Make `exitRequest` delegate to the registry (`current` = the employee's case) keeping its public API. Verify `npm run check` passes with no component edits.

## 2. Shared role-neutral components

- [x] 2.1 Add `components/exit-cases/SlaMark.svelte` and `CaseCard.svelte` (employee, stage, LWD, days left, SLA mark) using existing tokens. Verify `npm run check` passes.
- [x] 2.2 Add `ClearanceDecision.svelte` (Cleared / Cleared with dues / Rejected, comment required unless Cleared, dues amount). Verify the missing-comment case blocks and `npm run check` passes.
- [x] 2.3 Add `CaseHeader.svelte` and `ActionList.svelte` (amber panel rows with link and due). Verify `npm run check` passes.

## 3. Team Exits screens

- [x] 3.1 Add the route `team-exits/+page.svelte` and `+layout.svelte` with hero summary, amber "Needs your action" panel and stage filter chips. Verify `npm run check` passes.
- [x] 3.2 Add the case grid with overdue-first sort and a case view with a 3-step stepper (Forward, Handover, Clearance), one panel at a time. Verify `npm run check` passes.
- [x] 3.3 Implement Forward to HR (note, Sales variant to Sales Admin, SLA text) using the existing lifecycle actions. Verify the case moves to HR acceptance logic by reading the action and `npm run check` passes.
- [x] 3.4 Implement handover view (read-only `HandoverField`) with e-signature acknowledgement. Verify `npm run check` passes.
- [x] 3.5 Implement Supervisor and Head of Dept clearance release with `ClearanceDecision`. Verify rejection returns an item to the employee's attention list by reading the data flow and `npm run check` passes.
- [x] 3.6 Implement Report a death (creates an HR-initiated case, waives employee steps) and the own-team access guard. Verify `npm run check` passes.

## 4. Navigation and simulator

- [x] 4.1 Add Team Exits to `Sidebar.svelte` with count badge and role gating. Verify `npm run check` passes.
- [x] 4.2 Add "act as" role switch to `DevSimulator.svelte`. Verify `npm run check` passes.
- [x] 4.3 Report what was built and ask the user to test: switch roles, forward, acknowledge, release, reject, death report, scope, dark theme, narrow width.
