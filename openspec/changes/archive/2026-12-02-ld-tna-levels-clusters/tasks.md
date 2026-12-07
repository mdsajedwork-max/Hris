## 1. Rules (pure)

- [x] 1.1 Add `tna/groups.ts`: types, `matches`, `members`, `assign` (first match plus `also`, `unassigned`), `nameError`, and the level and cluster seeds. Verify with selfcheck asserts: AND across fields, OR within a field, include and exclude, empty rule matches nobody, order decides, reorder changes assignment, duplicate " mid " refused, and the seeds give Factory, Sales, Accounts & Finance, HR and IT members while Operators are unassigned.

## 2. Store

- [x] 2.1 Add `tna/groups.svelte.ts` (key `ld-tna-groups-v1`) with `ensure`, `add`, `update` (name + rule), `move`, `remove` and `resetAll`, plus a derived assignment per kind. Verify `npm run check` passes.

## 3. UI

- [x] 3.1 Add `GroupsTab.svelte` (numbered cards, rule summary, count, up/down, edit, two-step delete, View people, Not assigned row, add with an inline error). Verify the "Duplicate name" and "Delete" scenarios through the store logic.
- [x] 3.2 Add `RuleEditor.svelte` (name, four value pickers, include and exclude employee pickers, live count and list, Save/Cancel). Verify the "Live count" scenario.
- [x] 3.3 Add `PeopleDrawer.svelte` (members or unassigned, with "also matches").
- [x] 3.4 Rebuild `routes/learning-development/needs/+page.svelte`: desk layout, four hero figures, a Reset to sample groups link with confirm, an amber panel (missing level, missing cluster, empty groups, all clear) linking to tabs, and Levels | Clusters tabs. Verify `npm run check` passes.

## 4. Verify

- [x] 4.1 `npm run check` passes and selfcheck prints `ok`. Ask the user to test the page in the browser (no self-testing).
