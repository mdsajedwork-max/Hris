## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI). Requires `role-desks-foundation` and `department-desk` applied.

## 1. Roles and data

- [x] 1.1 Add `rsm` and `salesAdmin` to roles, labels, mock persons; extend `DEPT_CLEARANCE`. Verify the roles appear in the simulator and `npm run check` passes.
- [x] 1.2 Add `routing.signatures` and `ClearanceTask.verification` types and the lifecycle actions (`recordSalesSignature`, guard on `salesAdminForward`, `verifyDistributor`, `rejectDistributorLetter`). Verify missing-signature blocking and that a rejected letter returns an upload action by reading the code and `npm run check` passes.
- [x] 1.3 Add validators `validateRsmRelease` (Cleared needs a verified letter) and `validateSalesAdminRelease` (RSM must have released). Verify both block as specified and `npm run check` passes.
- [x] 1.4 Add queue builders for `rsm` and `salesAdmin` (clearances in order, routing items for Sales Admin with the 4 WD due). Verify counts for a seeded Sales case by reasoning and `npm run check` passes.

## 2. Screens

- [x] 2.1 Make the Department Desk page role-driven for the two new roles (hero copy, tabs, board, access guard, Routing tab for Sales Admin). Verify the existing IT and Accounts views are unchanged and `npm run check` passes.
- [x] 2.2 Add `RsmPanel` (submitted form summary, letter row, Verify, Reject with reason, `ClearanceDecision`). Verify `npm run check` passes.
- [x] 2.3 Add `SalesSignaturesPanel` (Unit Director and Sales Head rows, outstanding count, Send to HR). Verify `npm run check` passes.
- [x] 2.4 Add `SalesAdminPanel` (waiting-for-RSM note, `ClearanceDecision`). Verify `npm run check` passes.
- [x] 2.5 Show verification and signatures on the employee's clearance cell, the Routing stage detail and HR's clearance watch. Verify `npm run check` passes.

## 3. Seed, simulator, wrap-up

- [x] 3.1 Add a Sales case at Routing with one signature to the seed (bump the seed version) and make the simulator record both signatures at Routing for Sales. Verify `npm run check` passes.
- [x] 3.2 Report what was built and ask the user to test: RSM verify and reject, Sales Admin signatures and send, ordering of the two clearances, employee and HR views, month slider, light and dark themes.
