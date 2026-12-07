## 1. Data model

- [x] 1.1 In `self-exit/types.ts`, rename `AssetItem` to `ChecklistItem` (`done` replaces `returned`, plus `addedBy?`), `ClearanceTask.assets` to `items`, and remove `checks`. In `config.ts`, rename `ClearanceDef.assets` to `checklist` and add the starter lists (Admin: the current assets; IT: the two checks; Supervisor, HOD, Store, Canteen, AEFPS, Legal, Director, RSM/ASM, Sales Admin and Finance: 2–3 items each; Distributor: none) (D1). Verify that `npm run check` lists only the expected call sites.
- [x] 1.2 Update `buildClearances`, `estimate.ts`, `DevSimulator`, `request.svelte.ts` and `ClearanceBoard` to use `items` and `done`. Bump `SEED_VERSION` in `registry.svelte.ts` (the registry has no DATA_VERSION; this replaces the sample cases and keeps the employee's own case, which simply has no items). Verify that `npm run check` passes.
- [x] 1.3 In `exitTasks.ts`, add `setItem`, `addItem` and `removeItem`, which emit history entries and do nothing once released, and remove `setAssetReturned`. Add `releaseBlocker(task)` in `clearance.ts`, and make `setClearanceResult` refuse Cleared while items are open (D3, D4). Verify by reading the code that Cleared is refused with open items, and that dues and rejected releases still go through.

## 2. Templates in Exit Settings

- [x] 2.1 Add the `checklists` group to `SettingsValues`, `readConfig`, `applyToConfig`, `GROUPS` and `VALIDATE` (no empty or duplicate labels per clearance) (D2). Verify that `npm run check` passes and that `DEFAULTS.checklists` holds the starter lists.
- [x] 2.2 Add `exit-settings/ChecklistsTab.svelte` (the `SlaTab` pattern: draft, Save, Restore defaults), with one block per catalog clearance except Distributor, and add, rename, move up/down and remove for each item. Add the tab to the Exit Settings `TABS` (icon `ListChecks`). Verify that a save survives a reload and that Restore brings the defaults back.

## 3. Checklist editor and lanes

- [x] 3.1 Add `exit-cases/ChecklistEditor.svelte` (editable and read-only modes, a damage input when the clearance has a dues head, and Add item) and the wrappers in `departmentActions.ts` (D5). Add an optional `blocker` prop to `ClearanceDecision` that stops a Cleared release and shows the message. Verify that `npm run check` passes.
- [x] 3.2 Add the roles `admin`, `store`, `canteen`, `aefps` and `legal` to `roles.ts`. Make `DEPT_CLEARANCE` a list for each role (Legal: `legal`, `director`) and update `deptCases`, `departmentQueue`, `queueRegistry` and the Department Desk `released` stat (D6). Verify that `npm run check` passes and that the Dev simulator lists the new roles.
- [x] 3.3 Department Desk: add the 5 roles to `LANE_ROLES` and `ROLE_VIEW`. In `DeptCaseView`, render `ChecklistClearancePanel` (`ChecklistEditor` plus `ClearanceDecision` with `blocker`) for each clearance the role owns. Add the 5 roles to the Department Desk badge list in the sidebar. Verify that the Canteen lane shows its queue and case panel, and that Legal shows both of its clearances for a nominated director.
- [x] 3.4 Put `ChecklistEditor` in `ItClearancePanel` (drop its two checkboxes and the `checks` logic, keep damage), `AccountsClearancePanel`, `RsmPanel`, `SalesAdminPanel` and `team-exits/ClearancePanel` (Supervisor and HOD), and pass `blocker` to their `ClearanceDecision` (D7). Verify by search that `checks` and `emailDisabled` no longer appear outside the old `/offboarding` module.

## 4. Employee tracker

- [x] 4.1 Rename `tasks/AssetList.svelte` to `ChecklistList.svelte`, showing the open items grouped by clearance. `ClearanceBoard` passes every clearance that has open items (D8). Verify that `npm run check` passes.

## 5. Check

- [x] 5.1 Run `npm run check` with 0 errors, then ask the user to test against `specs/clearance-checklists/spec.md`, and tell them that saved sample cases reset once because of the `SEED_VERSION` bump.
