## 1. Data model and step catalog

- [x] 1.1 Add types to `src/lib/data/offboardingMockData.ts`: `Route`, `StepKey`, `StepState`, `WorkItemDef`/`WorkItemValue`, `ClearanceResolution`, `ApprovalRecord`, `PaymentRecord`, `ActivityEntry`, and `SeparationCase` (status Active/Withdrawn/Cancelled/Closed). Extend the `deptId` union with `others`, `rsm_asm`, `distributor`, `sales_admin`. Verify with `npm run check`
- [x] 1.2 Create `src/lib/data/offboardingSteps.ts` with the 10-step catalog: owner, clause, slaWd, slaAnchor, appliesTo, workItems, canReturn. Cover the per-step items from the `offboarding-step-work` spec, the Death skips, the Sales signatures and the TSM+ handover. Verify with `npm run check`
- [x] 1.3 Add `clearanceDeptsFor(route, type)` for the Corporate/Factory base list plus the Sales extras. Verify that `npm run check` passes and a Corporate case returns no sales depts (inspect the seed in 1.6)
- [x] 1.4 Add a working-day helper (`addWorkingDays`, `isOverdue`) that skips Fri/Sat and a static holiday list, plus per-step and per-clearance due-date derivation (LWD anchor for Steps 4+, LWD − 3 WD for clearances). Verify with `npm run check`
- [x] 1.5 Add `computeTopSheet(case)`: earnings including company-paid notice, deductions from clearance resolutions and the notice shortfall, manual adjustments with remarks, net payable, and a recoverable flag when negative. Verify with `npm run check`
- [x] 1.6 Rewrite the mock seeds as `SeparationCase`s built through the lifecycle engine: new intake, corporate clearance with dues, sales in clearance, returned by IAC, awaiting GCPO, death at payment, closed, withdrawn. Verify that `npm run check` passes and the directory lists all 8

## 2. Lifecycle engine

- [x] 2.1 Create `src/lib/data/offboardingLifecycle.ts` with pure `initiateCase`, `setWorkItem`, `resolveClearance` (a cash resolution requires a receipt ref), and `completeStep` (gate check returning the missing items; `acceptance` starts `handover` and `clearance` in parallel; `topsheet` needs both). Every function appends an `ActivityEntry` with performedBy/onBehalfOf. Verify with `npm run check`
- [x] 2.2 Add `returnToHr(stepKey, query)`: allowed from billing, iac and approvals; the query is required; resets later steps. Add `reopenStep(reason)` for the last completed step only. Verify with `npm run check`
- [x] 2.3 Add `withdrawCase` / `cancelCase` (only before topsheet starts, reason required), `recordApproval` (order Head HR → CFO → GCPO), `confirmPayment` (amount must equal net payable; nominee payee for Death), and `closeCase` (release letter, inactive, archive). Verify with `npm run check`
- [x] 2.4 Add a derived `overallStatus(case)` and KPI computation that excludes Withdrawn/Cancelled. Verify with `npm run check`

## 3. Page wiring

- [x] 3.1 Replace `handleAdvanceStage`, `handleToggleClearance`, `handleExitInterviewSubmit`, `handleArchiveRecord` and `handleGoToStage` in `src/routes/offboarding/+page.svelte` with thin wrappers over the lifecycle functions. Remove the hand-mutated settlement math. Verify with `npm run check`
- [x] 3.2 Remap the directory KPI filters and `SeparationDirectory` status chips to the new overall statuses, including an Archived/Withdrawn view. Verify with `npm run check`

## 4. Intake

- [x] 4.1 Update `SeparationIntakeModal.svelte`: add a route select defaulted from the job station, keep the type select, and require employee, type, route and LWD. Death shows date of death; involuntary types show the order reference. Verify with `npm run check`

## 5. Stepper and action panel

- [x] 5.1 Refactor `ClearancePipeline.svelte` to render from the catalog: 10 steps, Steps 3/4 as a parallel pair, completed/in-progress/upcoming/skipped/returned/overdue states, due dates. Verify with `npm run check`
- [x] 5.2 Create `StepWorkPanel.svelte`, a generic work-item renderer (checkbox, date, text, amount, select) showing "on behalf of <dept>" and an optional signatory name. Verify with `npm run check`
- [x] 5.3 Refactor `StageActionController.svelte` into a shell: catalog copy, then StepWorkPanel or a bespoke panel, then the gate summary listing missing items, then actions (Complete, Return with query, Reopen, Withdraw/Cancel) through the existing confirm pattern. Delete the `switch (activeStage.id)`. Verify with `npm run check`
- [x] 5.4 Show the return banner (returned by <step>, query text) on Step 5 when it is returned. Verify with `npm run check`

## 6. Step-specific panels

- [x] 6.1 Step 2: notice decision UI (required vs served days, 4 decision options filtered by voluntary/involuntary type) with the LWD holiday warning and the clearance form variant. Verify with `npm run check`
- [x] 6.2 Step 3: handover-takeover form (shown when TSM+/Management) and the existing `ExitInterviewModal` wired to record medium, date and conducted-by. Both skipped for Death. Verify with `npm run check`
- [x] 6.3 Update `ClearanceMatrix.svelte` for the route-derived depts, the Others dept, Sales extras, a resolution with receipt ref for cash, and per-dept due/overdue. Verify with `npm run check`
- [x] 6.4 Update `SettlementTopSheet.svelte` so HR owns it and it is fed by `computeTopSheet`: adjustment rows with remarks, recoverable flag, cross-check confirm. Verify with `npm run check`
- [x] 6.5 Create `ApprovalsPanel.svelte` (Head HR → CFO → GCPO sequencing, each with a return option) and `PaymentPanel.svelte` (mode, payee/nominee, reference, amount match, recovery receipt when negative). Verify with `npm run check`
- [x] 6.6 Step 10 closure panel: release/experience letter issued, employee inactive, file archived, then Close case. The read-only closed state reuses the existing final banner. Verify with `npm run check`
- [x] 6.7 Update the `SettlementSlipModal.svelte` signatories to HR, Billing, IAC, Head HR, CFO and GCPO, stamped from the recorded actions. Verify with `npm run check`

## 7. Activity log

- [x] 7.1 Create `ActivityLog.svelte` (newest first: time, step, action, performed by, on behalf of, remarks) and open it from the dossier header. Verify with `npm run check`

## 8. Integration check

- [x] 8.1 Run `npm run check` with zero errors, then hand off to the user for manual walkthroughs: a Corporate resignation from intake to close, a Sales route with distributor clearance, an IAC return and resubmit, a Death case paid to a nominee, and a withdrawal during clearance
