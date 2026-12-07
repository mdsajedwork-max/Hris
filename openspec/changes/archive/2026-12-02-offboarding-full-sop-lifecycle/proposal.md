## Why

The offboarding module models a simplified 7-stage flow that diverges from SOP `SOP/AVG/HR/24/005/v1-595`: it misses the Billing step, the Head HR / CFO acknowledgement, the Sales and Death routes, the notice-period decision, handover-takeover, rework loops, and case closure. A Super Admin must be able to drive every step of every department's work from one panel so that no employee's exit — from initiation to release — has a gap.

## What Changes

- **BREAKING (data model)**: Replace the 7-stage `SOPStage[]` with a 10-step SOP lifecycle (plus Initiation), each step carrying owner department, SOP clause, SLA (working days, measured from the Last Working Day where the SOP says so), required work items, and a gate.
  1. Separation Notice → 2. HR Acceptance & Notice Decision → 3. Handover & Exit Interview → 4. Departmental Clearances → 5. HR Final Settlement (Top Sheet) → 6. Billing → 7. IAC Audit → 8. Approvals (Head HR, Head F&A/CFO, GCPO) → 9. Payment → 10. Closure & Release.
- **Route-aware initiation**: Intake selects separation type and job-station route (Corporate / Factory / Sales). The route determines which steps, clearance departments and forms apply (e.g. Sales adds RSM/ASM, distributor clearance, Sales Admin verification; Death skips notice and exit interview and pays a nominee; involuntary exits allow company-paid notice).
- **Step work panels**: Each step renders its own work checklist and data capture (letters, LWD, notice decision, handover items, clearance dues/damage, top-sheet lines, audit remarks, approvals, payment reference, release letter, archive).
- **Gates and rework**: A step cannot complete until its gate is met. IAC and approvers can **return** the file to HR with a query; a department in "Action Required" loops until resolved. Cases can be **withdrawn/cancelled** before Step 5.
- **Super Admin "act on behalf"**: Every action records `performedBy` (Super Admin) and `onBehalfOf` (owner department) with timestamp and remarks into a case activity log.
- **Top-sheet ownership fix**: Top sheet owner moves from Finance to HR (SOP 6.1.5, 6.6.2 #8).
- **SLA tracking**: Each step shows due date and overdue state.
- Closure ends at release/experience letter + archive (SOP 6.5). Backfill/replacement requisition is **out of scope**.

## Capabilities

### New Capabilities
- `offboarding-lifecycle`: The SOP step model, route selection, step gates, rework/return and withdrawal, SLA timing, and closure.
- `offboarding-step-work`: The per-step work items and data each department performs, including route-specific clearance departments and settlement computation inputs.
- `offboarding-admin-actions`: Super Admin acting on behalf of any department, with a per-case activity/audit log.

### Modified Capabilities
<!-- None: no main specs exist yet under openspec/specs/. -->

## Impact

- `src/lib/data/offboardingMockData.ts`: new step/route/work-item/activity types, migrated mock records, new factory for intake.
- `src/routes/offboarding/+page.svelte`: state machine handlers replaced by a lifecycle helper.
- `src/lib/components/offboarding/`: `ClearancePipeline` (10 steps), `StageActionController` (per-step work + gates + return), `ClearanceMatrix` (route-driven departments), `SeparationIntakeModal` (route + type), `SettlementTopSheet` / `SettlementSlipModal` (HR-owned, signatories incl. CFO), new activity log and step work components.
- Client-side mock only; no backend or auth changes. Assumption: "relace" in the request means **release** (case closes at release letter + archive).
