## Context

Requires `role-desks-foundation` (`DeskShell`, queue registry, roles it and accounts, lane for payment). Existing: `ClearanceTask` with `duesAmount`, `duesHead`, `assets.damageValue`; `ClearanceDecision` with comment rule; estimate maps `duesHead` and asset damage; `recordPayment` generates a mock reference; Top Sheet snapshots. See proposal.md.

## Goals / Non-Goals

**Goals:** IT and Accounts screens with minimal new code; amounts flow into the existing estimate.
**Non-Goals:** other departments, bulk upload, backend.

## Decisions

### D1. Department panel per role, one page
`department-desk/+page.svelte` renders `DeskShell` with `tabs` driven by the role: IT -> [Clearances]; Accounts -> [Clearances, Payments]. The queue builder `departmentQueue(role)` returns open clearances where `task.id` is `it` or `finance` plus, for Accounts, payment-ready cases. Dept id mapping: it -> 'it', accounts -> 'finance'.

### D2. Panels
- `ItClearancePanel`: two `Checkbox`es (email and login disabled, other access revoked), a damage value `Input`, then `ClearanceDecision`. Cleared requires both checks (validator `validateItRelease`). Damage value is written to `ClearanceTask.itDamage` and mapped to asset damage dues.
- `AccountsClearancePanel`: a small editable list of `{ head, amount, direction, comment }` (reuse `ListInput` pattern with a head `Select` per row), total, then `ClearanceDecision`. Validator `validateAccountsRelease` (dues need at least one line).
- `PaymentPanel`: shows net (`SettlementStatement` summary), payment type, masked bank (`maskAccount`, `bankComplete`), inputs for reference, date, amount (default net), `Record payment`. Recoverable shows the amount owed and `Raise recovery`.

### D3. Data additions
`ClearanceTask.checks?: { emailDisabled: boolean; accessRevoked: boolean }`, `ClearanceTask.lines?: { head: 'salary' | 'advance' | 'loan' | 'tada' | 'others'; amount: number; direction: 'payable' | 'due'; comment: string }[]`. Release functions in `lifecycle/exitTasks.ts` accept the details and set `duesAmount` to the sum of due lines (so the existing gate and dues display work).

### D4. Estimate mapping
`estimate.ts` gets a small mapping table: due lines advance -> `advance`, loan -> `loan`, others -> `other`, salary -> `other`; payable lines tada -> `tada`, salary -> `otherBenefit`, others -> `otherBenefit`. Applied after the existing heads, so no second engine.

### D5. Payment recording
`recordPaymentWith(r, { reference, paidOn, amount }, ctx)` in `lifecycle/settlement.ts` (the simulator's `recordPayment` calls it with generated values). Validator `validatePayment` blocks empty reference and, for Online, incomplete bank. Guard that the payment step is current (GCPO done).

### D6. Layout
```
HERO Department Desk (IT | Accounts)   figures
+----------------+---------------------------------------------+
| AMBER Needs    | [Clearances] [Payments]     < month >       |
|  you           |  CaseCards                                   |
|  list          |  case: EmployeeCard + header                 |
|                |   one panel: IT checks | Accounts lines |    |
|                |   Payment form                               |
+----------------+---------------------------------------------+
```

## Risks / Trade-offs

- [Two departments only] -> panels are per-department components and the queue is keyed by department id, so adding Admin or Store later is a new panel plus a catalog entry.
- [Mapping Salary or Others lines to estimate heads is an assumption] -> table in one place, flagged pending with the other open issues (O-3).
- [Simulator's dues use the old single amount] -> keep working: lines optional, `duesAmount` still honoured.

## Migration Plan

Optional fields only; no storage change. Rollback is a revert.

## Open Questions

- Whether Salary payable lines should adjust the pro-rata salary head instead (kept as other benefit for now).
