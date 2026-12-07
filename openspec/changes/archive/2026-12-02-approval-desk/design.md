## Context

Requires `role-desks-foundation` (`DeskShell`, lane config, `signStep`, `returnStep`, `rejectFile`, queue registry). Existing: `ApprovalChain`, `SettlementStatement`, `planSla`, `buildNotices`, HR Returned tab and `ApprovalsPanel`. See proposal.md.

## Goals / Non-Goals

**Goals:** one decision screen for four lanes; GCPO escalation view from data we already compute.
**Non-Goals:** DoA editor, alternates, backend.

## Decisions

### D1. One decision component, lane copy
`DecisionBox` takes `{ lane, step }` and shows lane-specific labels: IAC "Approve review", Head of IAC "Acknowledge and route", CFO "Acknowledge", GCPO "Give payment instruction". Return and Reject share a comment field validated by `validateDecision`. Calls `signStep`, `returnStep`, `rejectFile` from the foundation through `approvalActions.ts` wrappers that pass the acting role and person.

### D2. Queue per lane
`approvalQueue(role)` selects cases whose current approval step belongs to the role's lane (`APPROVAL_LANES`) and whose signatures do not already include that role. Registered in `queueRegistry` for iac, headIac, cfo, gcpo. Due text uses `planSla` for IAC and "per DoA" for the rest.

### D3. Case view
Reuses `EmployeeCard`, `CaseHeader`, `SettlementStatement` (reading the latest published sheet via `topSheets.at(-1)`), `ApprovalChain` extended to show signatures (name, role, date) and a "Waiting for X" line for dual steps, then `DecisionBox`, then `Timeline`. One decision at a time keeps it simple.

### D4. Head of HR in Exit Desk
Exit Desk's `ApprovalsPanel` gains a "Sign as Head of HR" button when the shared step is current and HR's signature is missing, calling `signStep` with role `hr`. No new screen.

### D5. GCPO overdue selector
`overdueByOwner(cases, today)` (pure, `data/exit-cases/overdue.ts`) walks active cases, uses `planSla` and the notice logic's open-item test to find overdue items, groups by owner (department or role), computes working days late with `workingDaysBetween` and escalation level from `ESCALATION`. `GcpoPanel` renders it in the case grid area above the cards (collapsible groups, `Section` + `CellGrid`). Comment from the panel reuses `addReviewerComment` with GCPO as author.

### D6. Layout
```
HERO Approval Desk (lane = acting role)    figures
+----------------+---------------------------------------------+
| AMBER Needs    | [Files] [Overdue*]          < month >       |
|  you           |  CaseCards (SLA mark / per DoA)              |
|                |  case: EmployeeCard + header                 |
|                |   SettlementStatement . ApprovalChain        |
|                |   DecisionBox [Approve][Return][Reject]      |
+----------------+---------------------------------------------+
 * Overdue tab: GCPO only
```

## Risks / Trade-offs

- [Dual signature across two desks] -> signatures are data, the chain shows who is missing; either order works.
- [GCPO view depends on SLA data quality] -> items without an SLA never count as overdue.
- [Reject semantics assumed] -> documented in the foundation; HR sees it in Returned with a rejected flag.

## Migration Plan

Optional fields only; no storage change. Rollback is a revert.

## Open Questions

- Whether GCPO's instruction needs an amount cap check against a DoA limit (left for the System Admin phase).
