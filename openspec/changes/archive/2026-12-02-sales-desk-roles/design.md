## Context

Existing: Department Desk (IT and Accounts) on `DeskShell`; `DEPT_CLEARANCE` role-to-clearance map and `departmentQueue`; clearance catalog rows `rsm_asm`, `distributor` (letter upload), `sales_admin` (3 WD); `lifecycle/routing.ts` with `forwardToHr` (Sales stays at Routing) and `salesAdminForward`; SLA planner (routing 4 WD for Sales). Requires `role-desks-foundation`. See proposal.md.

## Goals / Non-Goals

**Goals:** make the Sales-only steps real with minimal new code.
**Non-Goals:** other departments, distributor notifications, backend.

## Decisions

### D1. Same desk, more roles
Add `rsm` and `salesAdmin` to `Role`, `ROLE_LABEL`, `ROLE_PERSON`. Extend `DEPT_CLEARANCE` with `rsm -> 'rsm_asm'` and `salesAdmin -> 'sales_admin'`. `deptCases` already filters by clearance presence, so only Sales cases appear. Department Desk's `isDept`, tabs and hero copy become role-driven maps. Alternative: a new Sales Desk menu. Rejected: same job as IT and Accounts, and the frame already exists.

### D2. Distributor verification
`ClearanceTask` for `distributor` gets `verification?: { state: 'verified' | 'rejected'; by: string; at: string; reason?: string }`. `verifyDistributor(r, by, ctx)` and `rejectDistributorLetter(r, by, reason, ctx)` in `lifecycle/exitTasks.ts`: reject sets the distributor task back to `rejected` with the reason (existing employee upload action then resets it via `attachDistributorLetter`), verify sets `verification`. RSM release uses `setClearanceResult` with a guard `validateRsmRelease` (Cleared needs verified letter), in `departmentValidation.ts`.

### D3. Order of the two clearances
Sales Admin's clearance is releasable only when `rsm_asm` is released (`validateSalesAdminRelease`). The Sales Admin queue builder includes the clearance only then, so the badge matches what can be done. Panels show "waiting for RSM/ASM" otherwise.

### D4. Routing signatures (step 2)
`ExitRequest.routing` gains `signatures?: { unitDirector?: Sig; salesHead?: Sig }` where `Sig = { by: string; at: string }`. `recordSalesSignature(r, which, by, ctx)` stores it. `salesAdminForward` returns an error unless both exist. A routing queue builder for `salesAdmin` lists Sales cases where `routing` is set (supervisor sent) and the stage is still Routing, due `routing` SLA. The panel `SalesSignaturesPanel` shows two rows (name input, record), the count, and a **Send to HR** button.

### D4b. Seed and simulator
Seed gets a Sales case at Routing with one signature; the simulator's Advance at Routing for Sales records both signatures before sending (so it keeps working).

### D5. Layout
```
Department Desk (role RSM/ASM or Sales Admin)
+----------------+---------------------------------------------+
| AMBER Needs    | [Clearances] [Routing*]     < month >       |
|  you           |  CaseCards                                   |
|                |  case: EmployeeCard + header                 |
|                |   RSM: letter row (file, Verify | Reject)    |
|                |        + ClearanceDecision                   |
|                |   Sales Admin: signatures | clearance        |
+----------------+---------------------------------------------+
 * Routing tab: Sales Admin only
```

## Risks / Trade-offs

- [Distributor letter is metadata only] -> verify and reject act on the stored file name; real file viewing needs a backend.
- [Another set of role maps in the page] -> one table per role (label, clearance id, tabs) instead of conditionals.
- [Simulator Advance diverging from the real rules] -> it calls the same actions.

## Migration Plan

Optional fields only; no storage change. Bump the seed version for the new sample case. Rollback is a revert.

## Open Questions

- Whether RSM/ASM and the supervisor can be the same person for small teams (assumed different roles).
