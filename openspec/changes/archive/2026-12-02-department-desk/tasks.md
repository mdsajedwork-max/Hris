## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI). Requires `role-desks-foundation` applied first.

## 1. Data and rules

- [x] 1.1 Add `ClearanceTask.checks` and `lines`, estimate mapping for lines, and keep `duesAmount` as the sum of due lines. Verify an Advance due line appears as a deduction and a TA/DA payable line under payable by reading the estimate code and `npm run check` passes.
- [x] 1.2 Add validators `validateItRelease`, `validateAccountsRelease`, `validatePayment`. Verify Cleared without revoked access, dues without lines and a missing payment reference all block and `npm run check` passes.
- [x] 1.3 Extend release in `lifecycle/exitTasks.ts` to accept checks and lines, and add `recordPaymentWith` (employee notified, payment step done) in `lifecycle/settlement.ts`, keeping the simulator working. Verify each logs an activity entry and `npm run check` passes.
- [x] 1.4 Register queue builders for `it` and `accounts` (open clearances with SLA due, payment-ready cases for Accounts). Verify counts for the seed set by reasoning and `npm run check` passes.

## 2. Screens

- [x] 2.1 Add `department-desk/+page.svelte` on `DeskShell` with role-driven tabs, queue, month slider and card grid. Verify `npm run check` passes.
- [x] 2.2 Add the case view (employee card, header, one panel at a time, timeline) and the access guard for cases not yet accepted. Verify `npm run check` passes.
- [x] 2.3 Add `ItClearancePanel` (two confirmations, damage value, `ClearanceDecision`). Verify `npm run check` passes.
- [x] 2.4 Add `AccountsClearancePanel` (due lines list with head, amount, direction, comment, total, `ClearanceDecision`). Verify `npm run check` passes.
- [x] 2.5 Add `PaymentPanel` (net, type, masked bank, reference, date, amount, record, recoverable variant, incomplete bank block). Verify `npm run check` passes.
- [x] 2.6 Show stated lines and IT checks on the employee's clearance cell and let the HR Clearances view display them. Verify `npm run check` passes.

## 3. Wrap-up

- [x] 3.1 Report what was built and ask the user to test: IT release and damage, Accounts lines flowing into the estimate, payment after GCPO, incomplete bank block, recoverable case, month slider, simulator role switch, light and dark themes.
