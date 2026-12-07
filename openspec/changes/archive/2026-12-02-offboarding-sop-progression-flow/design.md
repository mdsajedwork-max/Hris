## Context

See `proposal.md` for background motivation and the SOP analysis from `policy final se (4).md`. The separation workflow requires a complete interactive lifecycle from Step 1 (Resignation Submitted) through to Step 7 (Disbursement & Cheque) and archival.

## Goals / Non-Goals

**Goals:**
- Provide a unified, contextual Stage Action Controller directly under the SOP Stepper in the Case Dossier.
- Enable step-by-step progression through:
  - Step 3 (Clearances with "Fast Clear All" demo tool)
  - Step 4 (Finalize Top-Sheet & Submit to IAC)
  - Step 5 (IAC Audit Review & Clearance)
  - Step 6 (GCPO Executive Sign-Off)
  - Step 7 (Cheque Disbursement Confirmation)
  - Lifecycle completion: File Archival and Reset.
- Synchronize signature status in `SettlementSlipModal.svelte` so the 4 signatory lines reflect live stage verification stamps.
- Reactively compute KPI statistics from the active record array.

**Non-Goals:**
- Backend database persistence or server-side API endpoints.
- Modifying payroll banking network APIs.

## Decisions

### 1. Unified Stage Action Controller vs. Scattered Buttons
- **Chosen**: A dedicated `StageActionController.svelte` component positioned directly beneath the Stepper.
- **Why**: Keeps the operator focused on the current SOP milestone, clearly explains who owns the step, what SLA applies, and provides the single primary CTA to advance the case.

### 2. State Progression Logic in `+page.svelte`
- **Chosen**: Centralized transition functions:
  - `handleAdvanceStage(targetStageId: number)`
  - `handleFastClearAll()`
  - `handleArchiveRecord()`
  - `handleResetRecord()`
- **Why**: Svelte 5 runes (`$state`, `$derived`) handle deep reactivity cleanly. All subcomponents receive callbacks and reactive properties without prop-drilling complex stores.

### 3. Dynamic Signatures on the Official Settlement Slip
- **Chosen**: Derive signatory status from `record.stages`:
  - Stage 4 completed → `Prepared By: Md. G. Kibria (HR Separation Unit)` [Verified]
  - Stage 5 completed → `Checked By: Md. Sanowar Parvez (Finance)` & `Audited By: Kazi Md. G. Kibria (IAC)` [Verified]
  - Stage 6 completed → `Authorized By: Group Chief People Officer` [Executive Seal]
  - Stage 7 completed → `Disbursed By: Finance Accounts` [Official Receipt Watermark]

### 4. Demo Ease-of-Use
- **Chosen**: Include a "Fast-Clear All Units" button in Step 3 and a "Reset Record to Default" button on disbursed/archived cases so reviewers can test the entire lifecycle repeatedly in seconds.

## Risks / Trade-offs

- **[State Volatility on Full Page Reload]** In-memory mock data resets on browser refresh.
  → *Mitigation*: Expected for dummy UI flow. Default dataset starts with different employees in different stages (e.g., Raihan Kabir in Step 3, Ashikur Rahman in Step 4) so all stages can be viewed immediately.
