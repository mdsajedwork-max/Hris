## 1. Separation Intake Modal Component

- [x] 1.1 Create `src/lib/components/offboarding/SeparationIntakeModal.svelte` with full form inputs (employee info, separation type, last working day, notice period, handover notes) strictly styled with HRIS tokens and responsive layout.
- [x] 1.2 Implement helper scaffold in `src/lib/data/offboardingMockData.ts` to generate standard 8-department clearance checklists and SOP stages for newly registered records.
- [x] 1.3 Wire `SeparationIntakeModal` to `src/routes/offboarding/+page.svelte` with `+ New Separation` header CTA and verify form submission adds the record to directory and updates KPIs.

## 2. Dossier Simplification & Layout Refactor

- [x] 2.1 Remove `dossierTab` state and sub-tab switcher buttons from `src/routes/offboarding/+page.svelte` and ensure dual-column workspace renders seamlessly across all screen breakpoints.
- [x] 2.2 Clean up `StageActionController.svelte` to remove `Fast Clear All` and `Reset Record` buttons and retain genuine stage advancement actions.

## 3. Exit Interview & Design System Consistency

- [x] 3.1 Refactor `ExitInterviewModal.svelte` to default to unselected star ratings, empty reason selection, and blank feedback textarea for interactive entry.
- [x] 3.2 Verify visual consistency across light and dark modes, ensuring correct border tokens, typography, and button heights (`h-9`).
