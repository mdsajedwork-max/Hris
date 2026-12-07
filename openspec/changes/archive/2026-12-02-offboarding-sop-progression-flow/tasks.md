## 1. SOP Progression Controller & Component Implementation

- [x] 1.1 Create `StageActionController.svelte` to render contextual SOP stage guidance, owner details, SLA targets, and progression CTAs for stages 3 through 7
- [x] 1.2 Wire interactive stage progression methods in `src/routes/offboarding/+page.svelte` (advance stage, fast clear, archive, and reset) with reactive KPI recomputation
- [x] 1.3 Update `ClearancePipeline.svelte` to allow interactive stage selection and render dynamic step statuses
- [x] 1.4 Update `SettlementSlipModal.svelte` to reflect live stage-based signature seals on the 4 approval lines
- [x] 1.5 Verify code health and type integrity with `npm run check`

## 2. Interactive Flow Verification

- [x] 2.1 Test full lifecycle progression in browser from Step 3 through Step 7 to Disbursed and capture Light Mode state
- [x] 2.2 Inspect and capture Dark Mode state for the active stage controller and dynamically updated settlement voucher
