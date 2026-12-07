## 1. Bug fixes

- [x] 1.1 Store checklist ticks per record (`ClearanceMatrix.svelte` and data model); verify ticking on case A does not show on case B and persists when returning.
- [x] 1.2 Make Esc modal-aware in `+page.svelte`; verify Esc with a modal open closes only the modal.
- [x] 1.3 Show header Exit Interview / Top-Sheet only in dossier view; verify they are absent in the directory view.
- [x] 1.4 Expose the ordered visible queue from `SeparationDirectory` and use it for Prev/Next and "Case X of Y" with disabled ends; verify a filtered queue of 2 shows "Case 1 of 2" and no wrap.
- [x] 1.5 Open the new case's dossier after intake submit; verify by creating a separation.

## 2. Simplification

- [x] 2.1 Remove the FAB and bottom return/Prev/Next bar in `+page.svelte`; verify only breadcrumb, sticky bar and Esc return to the directory.
- [x] 2.2 Make the stage controller's action the single primary action and demote duplicate Exit Interview / Top-Sheet buttons to secondary links; verify one primary button per stage.
- [x] 2.3 Enable a checklist department's Clear action as soon as all its checks are ticked; verify for Admin and IT. (Already true in ClearanceMatrix: buttons are disabled only until all checks are ticked; no change needed.)
- [x] 2.4 Add a shared confirm dialog for stage 5-8 advance and archive; verify cancel changes nothing and confirm advances.

## 3. Verification

- [x] 3.1 Run `npm run check` and verify 0 errors.
- [ ] 3.2 Walk a case from clearance to disbursement and verify no dead ends or duplicate prompts.
