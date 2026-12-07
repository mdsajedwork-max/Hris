## Context

Depends on `exit-cases-and-team-exits` (registry, role context, `actionsFor`, `CaseCard`, `ClearanceDecision`, `ActionList`). Lifecycle actions exist for accept, interview, clearances, publish, approve, hold, resume, pay, close, withdrawal and gate exception; they were written for the simulator and need validation, reasons and a few variants. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** HR can drive every HR-owned FRD step from one place with minimal screens; reuse existing components; keep rules in `lifecycle/` and pure modules.
**Non-Goals:** other roles' screens, DoA config, reports, backend.

## Decisions

### D1. One page, two levels
`/exit-desk` is the home (queue plus board). Selecting a case opens the workspace on the same route (`?case=`), as in Team Exits, so back and deep links work without extra routes.

### D2. Step panels are components over lifecycle actions
Each HR step is one panel component (`AcceptPanel`, `InterviewPanel`, `ClearanceWatch`, `TopSheetPanel`, `ApprovalsPanel`, `ClosePanel`) with a thin function in `hrActions.ts` that validates (pure `validateAccept`, `validateTopSheetLine`, `closeChecklistComplete`) then calls the lifecycle action through `registry.act`. Validation is pure and shared with the simulator.

### D3. Layout (guided, one panel at a time)
```
HOME
+--------------------------------------------------------------+
| HERO  Exit Desk . open . due today . overdue . recoverable   |
+----------------+---------------------------------------------+
| AMBER "Needs   | [Inbox][Accept][Exit tasks][Top Sheet]      |
|  HR"           | [Returned][Close]   search . route . type   |
|  To accept 3   |  CellGrid of CaseCards                      |
|  Interviews 2  |                       [+ Start a case]      |
|  Top Sheets 1  |                                             |
|  Returned 1    |                                             |
+----------------+---------------------------------------------+
WORKSPACE (same route)
+----------------+---------------------------------------------+
| CaseHeader     | Stepper: Accept . Interview . Clearances .  |
|  employee      |          Top Sheet . Approvals . Close      |
|  type . route  | [ open step panel ]   finished = 1-line     |
|  LWD . SLA     |  Timeline . Comments                        |
| Employee facts +---------------------------------------------+
+----------------+
```
The left column in the workspace is the amber panel reused as a case summary (facts, blockers, next action), so HR always sees what is blocking.

### D4. Top Sheet editor reuses the estimate
`TopSheetPanel` starts from `computeEstimate` output, shows it in `LedgerList` rows made editable (amount input per head), and stores overrides as `TopSheetLine { head, amount, manual?, reason?, attachment? }`. Publishing snapshots lines plus totals as a version (existing `TopSheetVersion`). No second calculation engine.

### D5. HR-initiated variants
`startCase(kind, employee, fields)` creates cases with `exitType` and a variant skip-list (`skippedSteps`). The stage and SLA modules read `exitType` to omit stages 1 to 3 (dismissal) or waive employee tasks (death), keeping variant logic in one place (`variants.ts`) instead of scattered conditionals.

### D6. Exceptions are queue items, not extra screens
Withdrawal requests, corrections and recoverable cases appear as `actionsFor('hr')` items that open small dialogs (`Modal` already in ui).

## Risks / Trade-offs

- [Lifecycle actions lack validation] -> validation functions added alongside, called by both the HR panels and the simulator.
- [Variant logic spreading] -> centralised in `variants.ts`.
- [Large workspace page] -> one panel at a time, finished steps collapsed, panels lazy-render.
- [Roles not yet built (IAC, GCPO, Finance)] -> HR can only observe their steps; the simulator continues to drive them.

## Migration Plan

No storage change beyond the registry version from the foundation change.

## Open Questions

- Which interview template fields (appendix 9.4 and 9.5 missing, O-2): assumed minimal fields, flagged as assumed.
