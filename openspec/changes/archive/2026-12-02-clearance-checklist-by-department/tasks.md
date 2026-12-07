## 1. Data and resolution

- [x] 1.1 Add `DeptList` and change the `checklists` group to `{ global, departments }` in `exit-settings/defaults.ts`. Add `ClearanceDef.checklistByDept` in `self-exit/config.ts`. Update `readConfig` and `applyToConfig`, and add the old-save migration in `settings.load` (D1). Verify that `npm run check` passes and that an array saved under `checklists.it` loads as `{ global, departments: [] }` (by reading the code).
- [x] 1.2 Add `resolveChecklist(def, department)` in `self-exit/clearance.ts` (normalise names, add or replace, drop duplicate labels) and use it in `buildClearances` (D2). Verify with a small `assert` self-check beside the helper covering add, replace, no match, name matching and a duplicate label.
- [x] 1.3 Update `validateChecklists` for empty and duplicate labels per list, and for empty and duplicate department names per clearance (D5). Verify that `npm run check` passes.

## 2. Editor

- [x] 2.1 `ChecklistsTab.svelte`: chips for "All employees" and each department plus "+ Department" (an input with a datalist of case departments, D3); edit the selected list; mode selector and "Remove department list" for a department; global items shown greyed in add mode; errors mapped to rows (D4, D5). Verify that a department list with a mode survives Save and reload, and that Restore removes all department lists.

## 3. Check

- [x] 3.1 Run `npm run check` with 0 errors, then ask the user to test against `specs/clearance-checklists-by-department/spec.md` (for example, a Sales IT list in add mode, then accept a Sales case as HR).
