## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI). Requires `role-desks-foundation` applied first.

## 1. Logic

- [x] 1.1 Add `approvalActions.ts` wrappers (approve by lane, return, reject) with `validateDecision` (comment on return, reason on reject). Verify the blocking cases and `npm run check` passes.
- [x] 1.2 Register queue builders for iac, headIac, cfo, gcpo from the lane config; due text from `planSla` or "per DoA". Verify counts for a seeded approval-stage case by reasoning and `npm run check` passes.
- [x] 1.3 Extend `ApprovalChain` to show signatures and "Waiting for X" on the dual step. Verify the employee and HR views still compile and `npm run check` passes.
- [x] 1.4 Add `overdue.ts` (`overdueByOwner`) with escalation level and days late. Verify on a sample of late IT and Accounts clearances by reasoning and `npm run check` passes.

## 2. Screens

- [x] 2.1 Add `approval-desk/+page.svelte` on `DeskShell` with lane-driven queue, month slider, card grid and role gate. Verify `npm run check` passes.
- [x] 2.2 Add the case view (employee card, header, `SettlementStatement`, `ApprovalChain`, timeline). Verify `npm run check` passes.
- [x] 2.3 Add `DecisionBox` with lane copy, Approve, Return, Reject and validation. Verify `npm run check` passes.
- [x] 2.4 Add the GCPO Overdue tab and `GcpoPanel` (grouped by owner, days late, escalation level, comment, empty state). Verify `npm run check` passes.
- [x] 2.5 Add the Head of HR signature button to Exit Desk's `ApprovalsPanel`. Verify the shared step completes with both signatures by reading the code and `npm run check` passes.
- [x] 2.6 Make the simulator Advance respect lanes (sign with the lane's role). Verify `npm run check` passes.

## 3. Wrap-up

- [x] 3.1 Report what was built and ask the user to test: each lane's queue, approve, return and reject with comments, the dual step in either order, HR's Returned tab, GCPO overdue panel, month slider, light and dark themes.
