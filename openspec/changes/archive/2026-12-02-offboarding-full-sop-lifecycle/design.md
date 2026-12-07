## Context

The offboarding module is a client-only SvelteKit 5 mock. State lives in `src/routes/offboarding/+page.svelte` as `records = $state<SeparationRecord[]>`, and handlers (`handleAdvanceStage`, `handleToggleClearance`, `handleArchiveRecord`) mutate the records by numeric stage id with hard-coded branches (1–8). `StageActionController` switches on those same ids for its copy and CTAs. Clearances are a fixed list of 8 `deptId`s, and checklist ticks sit in `ClearanceMatrix` local state or in a parent `checkStore`. There is no backend, no auth and no persistence. See proposal.md for motivation and the specs for the requirements.

## Goals / Non-Goals

**Goals:**
- One declarative step catalog that drives the stepper, the action panel, the gates, SLA and voucher stamps. No more `switch (id)` in multiple places.
- Pure lifecycle functions that are unit-testable without the UI.
- Keep the existing visual language (dossier header, sticky bar, silk final banner) and swap the data underneath.

**Non-Goals:**
- Real role-based access. Department users get no logins; the Super Admin is the only actor.
- Persistence or API. State resets on reload, as it does today.
- Backfill/replacement requisition. Real holiday calendars: working days skip Fri/Sat only (BD weekend), and there is a single configurable holiday list.

## Decisions

1. **Step catalog as data (`offboardingSteps.ts`)**
   Each `StepDef` = `{ id: StepKey, order, name, ownerDept, clause, slaWd, slaAnchor: 'prev' | 'lwd', appliesTo(case) => boolean, workItems(case) => WorkItemDef[], canReturn: boolean }`. Steps use string keys (`notice`, `acceptance`, `handover`, `clearance`, `topsheet`, `billing`, `iac`, `approvals`, `payment`, `closure`), not numbers, so inserting Billing does not renumber everything.
   *Alternative:* keep numeric ids and add cases. Rejected because it spreads SOP knowledge across 3+ files, which is the root cause of today's gaps.

2. **Case state shape**
   `SeparationCase` extends the existing record with `route`, `status: 'Active' | 'Withdrawn' | 'Cancelled' | 'Closed'`, `steps: Record<StepKey, StepState>` (`status: upcoming | in-progress | completed | skipped | returned`, `startedAt`, `completedAt`, `returnQuery?`), `work: Record<workItemId, WorkItemValue>`, `clearances` (route-derived list, each with `resolution?`), `approvals`, `payment`, and `activity: ActivityEntry[]`. The `settlement` breakdown is **derived** by `computeTopSheet(case)` and is no longer hand-mutated in the handlers. This removes the current bug where the AEFPS deduction overwrites for any dept.

3. **Lifecycle engine (`offboardingLifecycle.ts`)**, pure functions returning a new case:
   `initiateCase`, `setWorkItem`, `resolveClearance`, `completeStep` (checks gate → returns `{ ok, missing[] }`), `returnToHr`, `withdrawCase`, `reopenStep`, `confirmPayment`, `closeCase`. Every mutation appends an `ActivityEntry { at, step, action, performedBy: 'Super Admin', onBehalfOf, remarks }`. The page holds `records` and calls `records = records.map(r => r.enroll === id ? fn(r, ...) : r)`.
   *Alternative:* a class or store per case. Rejected because pure functions fit the existing `$state` map pattern and are easy to test.

4. **Parallel steps 3 and 4**
   Completing `acceptance` starts both `handover` and `clearance`. The `topsheet` gate requires both to be completed. The stepper renders them as a split segment.

5. **Route-derived clearances**
   `clearanceDeptsFor(route, type)` returns the base 8 (supervisor, admin, store, canteen, aefps, it, finance, others-optional). HR's old "clearance" becomes the Step 3 exit-interview and cross-check, so it is not a clearance row. Sales adds `rsm_asm`, `distributor`, `sales_admin`. The `deptId` union grows to match.

6. **SLA**
   `addWorkingDays(date, n)` skips Fri/Sat plus the holiday list. Due date = anchor + slaWd, where the anchor is the previous step's completion (Steps 1–3) or the LWD (Steps 4+, per the SOP note). `isOverdue(step, today)`. Clearance rows use their own dept SLA, anchored on LWD − 3 WD (the "last three working days" rule).

7. **UI composition**
   - `ClearancePipeline`: iterates the catalog and shows skipped/returned/overdue states.
   - `StageActionController` becomes a shell: header copy from the catalog, then `<StepWorkPanel step>` renders the work items generically (checkbox, date, text, amount, select), then the gate summary, then the actions (Complete, Return with query, Reopen).
   - Bespoke panels only where the generic one is not enough: `ClearanceMatrix` (per-dept accordion, reused), `SettlementTopSheet` (computed lines + adjustments), `ApprovalsPanel` (sequenced signatures), `PaymentPanel`.
   - New `ActivityLog` drawer in the dossier.
   - `ConfirmDialog` is reused for irreversible transitions (the existing `pending` confirm pattern in `StageActionController`).

8. **Overall status / KPIs**
   Derive `overallStatus` from the steps: In Clearance (≤ Step 4), In Settlement (5–6), In Audit (7), In Approval (8), Payment (9), Closed. Withdrawn and Cancelled are excluded from active KPIs. The existing directory filters are remapped to these values.

## Risks / Trade-offs

- [Large data-model change breaks many components at once] → Land it behind an adapter: migrate mock records via `toCase(legacyRecord)` first, then switch components one at a time, running `npm run check` after each.
- [Generic work-item renderer looks plainer than today's bespoke checklists] → Keep `ClearanceMatrix` visuals and use the generic renderer only for the simpler steps (1, 2, 6, 7, 10).
- [Pro-rata notice / gratuity formulas are policy-sensitive] → Isolate them in `computeTopSheet`, keep the current mock formulas, and mark them for HR policy confirmation.
- [Parallel Steps 3 and 4 complicate the linear stepper] → Render them as a stacked pair within one column.

## Migration Plan

Client-only mock, so there is no data migration beyond rewriting `offboardingMockData.ts` seeds. Keep one seed case per interesting state: new intake, sales route in clearance, returned by IAC, awaiting GCPO, death case at payment, closed, withdrawn. Rollback = revert the change.

## Open Questions

- Exact gratuity and pro-rata notice formulas: keep the current mock values until HR confirms.
- Holiday list source: a static array for now.
