## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI). Requires `exit-cases-and-team-exits` to be applied first.

## 1. HR logic

- [x] 1.1 Add `data/exit-cases/variants.ts` (exit type to skipped steps, waived items) and make stage and SLA modules read it. Verify death and dismissal skip the right steps by reasoning and `npm run check` passes.
- [x] 1.2 Add pure validators (`validateAccept`, `validateTopSheetLine`, `closeChecklistComplete`) and `hrActions.ts` wrappers over `registry.act`. Verify the reject-without-reason and manual-line-without-reason cases block and `npm run check` passes.
- [x] 1.3 Add lifecycle variants: hold and reject at acceptance, edit and publish Top Sheet lines with versions, close checklist, `startCase`. Verify each logs an activity entry and `npm run check` passes.
- [x] 1.4 Extend `actionsFor` with HR kinds (to accept, interviews, clearances ready, Top Sheets, returned, withdrawals, corrections). Verify seed counts by reasoning and `npm run check` passes.

## 2. Exit Desk home

- [x] 2.1 Add the route `exit-desk/+page.svelte` with hero summary and the amber "Needs HR" panel using `ActionList`. Verify `npm run check` passes.
- [x] 2.2 Add the stage board (tabs, search, route and type filters) using `CaseCard` and `CellGrid`. Verify `npm run check` passes.
- [x] 2.3 Add the Start a case modal (type selector and variant fields, one-active-case guard). Verify `npm run check` passes.

## 3. Case workspace

- [x] 3.1 Add the workspace shell (`?case=`), left summary panel, 6-step stepper with collapsed finished steps. Verify `npm run check` passes.
- [x] 3.2 Add `AcceptPanel` (LWD, notice decision with live deduction, Accept, Hold, Reject). Verify `npm run check` passes.
- [x] 3.3 Add `InterviewPanel` (schedule, mode, template, record, blocks Top Sheet). Verify `npm run check` passes.
- [x] 3.4 Add `ClearanceWatch` (read-only `ClearanceBoard` with ageing, gate exception, document cross-check checklist). Verify `npm run check` passes.
- [x] 3.5 Add `TopSheetPanel` (editable `LedgerList`, manual lines with reason and attachment, payment type, publish and recalculate with versions, recoverable and bank checks). Verify `npm run check` passes.
- [x] 3.6 Add `ApprovalsPanel` (reuse `ApprovalChain`, returned file fix and resubmit) and `ClosePanel` (checklist, release letter, archive, certificate request). Verify `npm run check` passes.
- [x] 3.7 Add exception dialogs: withdrawal decision, correction acknowledge, recoverable handling, nominee documents. Verify `npm run check` passes.

## 4. Navigation and wrap-up

- [x] 4.1 Add Exit Desk to `Sidebar.svelte` with badge and HR gating, and the HR option in the simulator. Verify `npm run check` passes.
- [x] 4.2 Report what was built and ask the user to test: accept, hold, reject, interview gate, Top Sheet versions, returned file, close, death and dismissal cases, withdrawal, light and dark themes, narrow width.
