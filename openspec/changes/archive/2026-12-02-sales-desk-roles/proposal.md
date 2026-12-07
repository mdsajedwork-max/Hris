## Why

The Sales route works for the employee and HR, but nobody can act on the Sales-only steps of the FRD: Sales Admin collecting the Unit Director and Sales Head signatures before HR (step 2), RSM/ASM verifying the distributor clearance letter, and Sales Admin signing the final Sales clearance (FR-CLR-08). Today the simulator fakes them. These roles do the same kind of work as IT and Accounts (release a clearance row), so they join the **Department Desk** instead of getting a new menu.

## What Changes

- **Two roles** added to the role context and simulator: `rsm` (RSM/ASM) and `salesAdmin` (Sales Admin).
- **Department Desk** extended: RSM/ASM and Sales Admin tabs and queues, following the acting role, built on the existing desk frame.
- **RSM/ASM panel**: see the employee's submitted clearance form and the uploaded distributor letter; **Verify** it or **Reject** it with a reason (the employee gets an action); then release the RSM/ASM clearance and forward to Sales Admin.
- **Sales Admin clearance panel**: verify and release the final Sales clearance (3 WD from the last working day) with the shared release control.
- **Sales Admin routing panel** (FRD step 2): at Routing for a Sales case, record the **Unit Director** and **Sales Head** signatures (who and when), then send the original to HR (4 WD from submission). Sending is blocked until both signatures exist.
- **Data**: `routing.signatures` for the two signatures, a distributor verification record on the clearance, and queue builders for the two roles.
- **Reuse**: `DeskShell`, `ClearanceDecision`, `ClearanceCell`, `EmployeeCard`, the queue registry and the SLA planner.

## Capabilities

### New Capabilities
- `sales-routing-signatures`: Sales Admin's step 2 work, the two signatures and sending to HR.
- `sales-clearance-desk`: RSM/ASM and Sales Admin clearance work in Department Desk, including distributor letter verification.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Builds on department-desk and role-desks-foundation. -->

## Impact

- Edit: `roles.ts`, `departmentQueue.ts` (department map and routing queue), `lifecycle/routing.ts` (signatures, guard), `types.ts`, Department Desk page, `queueRegistry.ts`, `ClearanceCell` (verified mark), simulator Advance for the Sales route.
- New: `components/department-desk/RsmPanel.svelte`, `SalesAdminPanel.svelte`, `SalesSignaturesPanel.svelte`, `data/exit-cases/salesActions.ts`.
- Out of scope: other departments (Admin, Store, Canteen, AEFPS, Legal), notifications to distributors, backend.
