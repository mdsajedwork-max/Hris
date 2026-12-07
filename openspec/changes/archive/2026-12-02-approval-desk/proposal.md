## Why

After HR publishes the Top Sheet the file passes through IAC, Head of IAC, Head of HR and CFO, then GCPO (FRD steps 9 and 10). All four do the same thing on the same file: approve, return with a comment, or reject. One screen where the lane follows the acting role serves all four, and GCPO also needs the live overdue view the FRD makes them the escalation recipient for.

## What Changes

- **Approval Desk** sub-menu (`/offboarding-management/approval-desk`) on `DeskShell` from `role-desks-foundation`. The page shows the queue for the acting role's lane (IAC, Head of IAC, CFO, GCPO) and a case view for that lane's step.
- **Case view**: the Top Sheet (reusing `SettlementStatement`), the approval chain (`ApprovalChain`), the employee card, and one decision box: **Approve** (or **Acknowledge** / **Give payment instruction** by lane), **Return to HR** (comment required), **Reject** (reason required).
- **Lane behaviour**: IAC reviews and vets (3 WD); Head of IAC acknowledges and routes; CFO signs the Head of HR / CFO step (HR's Head signs in Exit Desk; the step completes when both have); GCPO gives the payment instruction (no SLA, "per Delegation of Authority").
- **GCPO overdue panel**: a live list of overdue tasks grouped by department (FR-NTF-03) with delay days and who it is escalated to, linking to the case.
- **Returns and rejections** appear in HR's Returned tab and on the employee's chain as "Held with HR" (already built); Exit Desk gains the Head of HR signature button for the shared step.
- **Reuse**: `DeskShell`, `CaseCard`, `ActionList`, `SettlementStatement`, `ApprovalChain`, `EmployeeCard`, `Timeline`, `buildNotices`, `planSla`.

## Capabilities

### New Capabilities
- `approval-desk`: the screen, lane queues, case view and decision box for IAC, Head of IAC, CFO and GCPO.
- `gcpo-escalation-panel`: the overdue-by-department view for GCPO.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Depends on role-desks-foundation (lanes) and benefits from department-desk (payment). -->

## Impact

- New: `routes/offboarding-management/approval-desk/`, `components/approval-desk/*`, `data/exit-cases/approvalActions.ts`, queue builders for iac, headIac, cfo, gcpo, an overdue selector.
- Edit: Exit Desk Approvals panel (Head of HR signature), `ApprovalChain` (show signatures), simulator Advance to respect lanes.
- Out of scope: Delegation of Authority editor and alternates (System Admin), Sales Admin, backend.
