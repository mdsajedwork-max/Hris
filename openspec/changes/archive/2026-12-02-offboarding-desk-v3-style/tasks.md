## 1. Shared pieces

- [x] 1.1 Move the tab helpers to `src/lib/components/ui/tabs.ts` and re-export them from `learn/pill.ts` (D2). Verify that `npm run check` passes and that no L&D import changes.
- [x] 1.2 Add `exit-cases/ActionRows.svelte`: full-width action rows sorted by due date (D3), linking to `?case=`, with a dashed empty row. Verify that it type-checks and renders the same data as `ActionList`.
- [x] 1.3 Add `exit-cases/CaseRow.svelte` with the same props and derived values as `CaseCard` (D4). Verify that `CaseCard` is unchanged and that `npm run check` passes.
- [x] 1.4 Add `exit-cases/AlertStrip.svelte` (P4: text, href or onclick, optional action label) (D6). Verify that `npm run check` passes.
- [x] 1.5 Add `exit-cases/CaseBand.svelte` (eyebrow, name, designation · route, stage chip, back link) (D7). Verify that `npm run check` passes.
- [x] 1.6 Add an optional `square` prop to `MonthSlider` (D5), keeping the default look. Verify that L&D pages without `square` look the same in code (no class change on the default path).

## 2. Desks

- [x] 2.1 Team Exits: drop the panel props. Add the tabs Needs you, All, To forward, Exit tasks, Settlement and payment and Closed as `mainTab` links (`?tab=`); default to Needs you when there are items; use `ActionRows` and `CaseRow` lists; overdue `AlertStrip`; a square slider; a danger "Report a death" block. Verify that the stats and counts match the values before the change.
- [x] 2.2 Exit Desk: drop the panel and summary props. Make Inbox the grouped action list (D3), with Accept / Exit tasks / Top Sheet / Returned / Close as `mainTab` links; keep the search, type and route filters as a P9 row under the tabs; `CaseRow` lists; a "Create exit case" block; `AlertStrip`. Verify that the filters still narrow the lists.
- [x] 2.3 Department Desk: Needs you, then the lane's tabs (Clearances / Payments / Signatures) as `mainTab`; `ActionRows` and `CaseRow`; `AlertStrip`; a square slider. Verify that the Super Admin default lane and `?tab=` still work.
- [x] 2.4 Approval Desk: Needs you, Files, and Overdue (GCPO only) as `mainTab`; `ActionRows` and `CaseRow`; `AlertStrip`; a square slider. Verify that the Overdue tab appears only for GCPO.

## 3. Opened cases

- [x] 3.1 Use `CaseBand` in place of `EmployeeCard` in `team-exits/CaseView`, `department-desk/DeptCaseView` and `approval-desk/ApprovalCaseView`, and make their sections full width with lines between them. Verify that each view still shows the same fields. (Shared sections that the employee tracker also uses, such as SettlementStatement, ApprovalChain and Timeline, stay inset until the Self exit change.)
- [x] 3.2 Exit Desk: move the `CaseSummary` content into the first section of `CaseWorkspace` under `CaseBand`. Verify that no summary field is lost.
- [x] 3.3 Change the decision controls (`DecisionBox`, `ClearanceDecision`, and the department and team decision buttons) to the joined square pair, primary first, with an in-place confirm for Reject or Return. Verify by search that the touched files contain no `window.confirm` or `confirm(`, and that decisions record the same as before.

## 4. Exit Settings

- [x] 4.1 Change Exit Settings to the P1 frame (no left panel): setting groups as `mainTab`, and each problem as an `AlertStrip` with "Mark confirmed" (D8). Verify that confirming a problem removes its strip.

## 5. Check

- [x] 5.1 Run `npm run check` with 0 errors, then ask the user to test each desk, the opened cases and Exit Settings in the browser against `specs/offboarding-desk-v3-style/spec.md`.
