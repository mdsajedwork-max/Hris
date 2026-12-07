## Why

Two departments hold most of the weight in an exit: **IT** (access and asset damage, 1 WD) and **Accounts** (dues for Salary, Advance, Loan, TA/DA and Others, 4 WD, and the final payment, 3 WD). Both release a clearance on the same case. Building these two covers the departments panel without building every department, and the same screen can host more departments later.

## What Changes

- **Department Desk** sub-menu (`/offboarding-management/department-desk`), built on `DeskShell` from `role-desks-foundation`. The page follows the acting role (IT or Accounts), shows that department's queue, a Clearances tab, and for Accounts a Payments tab.
- **IT clearance** (FRD step 6, FR-CLR-07): release Cleared / Cleared with dues / Rejected using the shared `ClearanceDecision`, with three IT checks: email and login disabled, other system access revoked, gadget damage value (flows to deductions).
- **Accounts clearance** (step 7, FR-SET-09): state each due head (Salary, Advance, Loan, TA/DA, Others) as lines with an amount and direction (payable or due) and a comment; the total flows into the Top Sheet estimate.
- **Accounts payment** (step 11, FR-APR-05): after GCPO's instruction, record cheque number or transaction ID, date and amount; the employee is notified and the case moves to HR closure.
- **Reuse**: `CaseCard`, `ActionList`, `ClearanceDecision`, `ClearanceCell`, `AssetList`, `SettlementStatement`, `Timeline`, `EmployeeCard`, `DeskShell`.

## Capabilities

### New Capabilities
- `department-desk`: the screen, role gating, queues and tabs for IT and Accounts.
- `department-clearances`: IT checks, Accounts due lines, and how both feed deductions and the settlement estimate.
- `accounts-payment`: recording the payment after GCPO's instruction.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Depends on role-desks-foundation. -->

## Impact

- New: `routes/offboarding-management/department-desk/`, `components/department-desk/*`, `data/exit-cases/departmentActions.ts`, queue builders for it and accounts.
- Edit: `ClearanceTask` (`it`, `dueLines`), `estimate.ts` (due lines to heads), `lifecycle/exitTasks.ts` (release with details), `lifecycle/settlement.ts` (record payment with details), simulator clearance dues to use lines.
- Out of scope: other departments (Admin, Store, Canteen, AEFPS, Legal), Sales Admin, RSM/ASM, bulk TA/DA upload, backend.
