## Why

According to the official Standard Operating Procedure (`SOP/AVG/HR/24/005/v1-595`), employee final settlement follows a strict 7-stage sequential lifecycle from resignation to cheque disbursement. Currently, the offboarding UI only allows checking off departmental clearances in Step 3; once all clearances are cleared, the workflow freezes at Step 4 with no way to submit the top-sheet to Internal Audit (IAC), obtain GCPO sign-off, or execute final disbursement. 

Implementing a complete, interactive client-side dummy state machine and active stage action controller allows operators to seamlessly progress separation cases across all 7 SOP stages, observe live KPI updates, and view dynamic signature stamps on the official settlement voucher.

## What Changes

- **Active Stage Action Controller (`StageActionController.svelte`)**:
  - Add a dedicated interactive action panel within the Case Dossier directly under the SOP Stepper.
  - Dynamically renders stage-specific context, owner, SLA target, and transition actions:
    - **Step 3 (Dept Clearances)**: Show remaining clearances count and a "Fast-Clear All Units (Demo)" shortcut.
    - **Step 4 (Top-Sheet Calculation)**: Action to "Finalize Top-Sheet & Submit to IAC (Clause 6.1.5)".
    - **Step 5 (IAC Audit Review)**: Action to "Vetted & Cleared by IAC (Clause 6.1.6)".
    - **Step 6 (GCPO Sign-Off)**: Action to "GCPO Final Authorization (Clause 7.13)".
    - **Step 7 (Disbursement & Cheque)**: Action to "Issue Cheque & Confirm Disbursement (Clause 6.4)".
    - **Completed / Disbursed State**: Display official completion badge with "Archive Personal File (Clause 6.5)" and "Reset Demo Flow".
- **Real-Time Stepper & Status Synchronization**:
  - Automatically advance stage statuses (`upcoming` → `in-progress` → `completed`) and overall record status (`In Clearance` → `Ready for Audit` → `GCPO Approved` → `Disbursed`).
  - Interactive stepper clicks: Allow clicking on any stage to inspect its historical completion date, assigned owner, and SOP clause details.
- **Dynamic Settlement Slip Voucher Signatures**:
  - Update `SettlementSlipModal.svelte` so the 4 signatory lines (Prepared By, Checked By, Audited & Vetted, Authorized) render verified green stamps or pending states depending on which stages have been completed.
- **Live KPI Metrics Synchronization**:
  - Compute KPI stats (`activeSeparations`, `pendingClearances`, `readyForAudit`, `disbursedCount`, `totalDisbursedMonth`) reactively based on the current records in state.

## Capabilities

### New Capabilities
- `offboarding-progression-controller`: Implements the interactive SOP stage machine, contextual action transitions, live signature synchronization, and dynamic KPI calculations for employee offboarding cases.

### Modified Capabilities
<!-- None -->

## Impact

- **Affected Components**:
  - `src/routes/offboarding/+page.svelte` (state transitions and reactive KPIs).
  - `src/lib/components/offboarding/ClearancePipeline.svelte` (interactive stepper).
  - New component: `src/lib/components/offboarding/StageActionController.svelte`.
  - `src/lib/components/offboarding/SettlementSlipModal.svelte` (dynamic signature stamps).
- **APIs & Data**: Pure client-side state manipulation in Svelte 5 runes (`$state`, `$derived`).
