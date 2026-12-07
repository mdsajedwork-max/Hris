## Why

HR drives most of the FRD flow: accepting resignations (step 3), running the exit interview (4), cross-checking and preparing the Top Sheet (8), handling returned files, and closing the case (12). HR also starts exits the employee does not (death, dismissal, discharge, termination, retirement) and decides withdrawals. Today the dev simulator stands in for all of this. This change adds the HR **Exit Desk**, built on the shared case registry from `exit-cases-and-team-exits`.

## What Changes

- **Sidebar**: a new **Exit Desk** item under Off boarding Management with an action-count badge (HR role only).
- **Exit Desk home** (`/offboarding-management/exit-desk`): hero summary (open, due today, overdue, recoverable), amber "Needs HR" panel (to accept, interviews to run, clearances ready for check, Top Sheets to prepare, returned files, withdrawal requests, correction requests), and a stage board of case cards (tabs: Inbox, Accept, Exit tasks, Top Sheet, Returned, Close).
- **Start a case**: one modal with an exit-type selector (death, dismissal, discharge, termination, retirement) and the variant fields each needs (order reference, nominee, date of death). Employee steps 1 to 3 are skipped where the FRD says so.
- **Case workspace**, one panel per FRD step: **Accept** (approved LWD, notice decision Served / Shortfall / Waived with live deduction, Accept / Hold / Reject with reason, acceptance letter and clearance form variant); **Exit interview** (schedule, mode, template, record, blocks the Top Sheet); **Clearance watch** (read-only board with ageing, Head of HR gate exception with reason); **Top Sheet** (document cross-check checklist, editable payable and deduction heads, manual lines needing reason and attachment, publish a version, recalculate with reason); **Approvals** (read-only chain, resubmit returned files, SLA restart); **Close** (mark inactive, release letter, archive, experience certificate request).
- **Exceptions**: approve or reject withdrawal (Head of HR), negative-net Recoverable handling, death case with nominee documents, correction requests from employees.
- **Reuse over new code**: the employee `ClearanceBoard`, `SettlementStatement`, `ApprovalChain`, `HandoverField`, `Timeline`, `CommentThread`, and the shared `CaseCard`, `ActionList`, `ClearanceDecision` from the foundation change. The Top Sheet editor reuses `estimate.ts` and `LedgerList`.

## Capabilities

### New Capabilities
- `exit-desk`: the HR home, action queue, stage board, start-a-case modal and sidebar entry.
- `hr-case-workspace`: HR actions per FRD step (accept, exit interview, clearance watch, Top Sheet, approvals handling, close) and exceptions.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Depends on exit-cases-and-team-exits. -->

## Impact

- New: `src/routes/offboarding-management/exit-desk/`, `src/lib/components/exit-desk/*`, `src/lib/data/exit-cases/hrActions.ts` (thin wrappers) and Top Sheet edit helpers beside `estimate.ts`.
- Edit: `Sidebar.svelte`; `actionsFor` selector gains HR kinds; `lifecycle` gains HR variants (reject/hold at acceptance, edit Top Sheet lines, close checklist) where missing.
- Out of scope: clearing departments, Sales Admin, Finance, IAC, GCPO, System Admin screens; DoA configuration; reports; backend.
