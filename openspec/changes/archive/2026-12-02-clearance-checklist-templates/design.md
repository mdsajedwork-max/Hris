## Context

- **Catalog:** `CLEARANCE_CATALOG` (`self-exit/config.ts`) defines every clearance. Only Admin carries a list (`assets: string[]`).
- **Copy into a case:** `buildClearances` (`self-exit/clearance.ts`) runs from `acceptRequest` (`lifecycle/exitTasks.ts`). It copies that list into `ClearanceTask.assets: AssetItem[]` (`{ id, label, returned, damageValue? }`). `setAssetReturned` ticks an item, and `estimate.ts` adds `damageValue` to `assetDamage`.
- **IT checks:** these are a fixed `checks: { emailDisabled, accessRevoked }` written on release (`ClearanceDetails`).
- **Settings:** groups live in `SettingsValues` (`exit-settings/defaults.ts`), are validated in `settingsValidation.ts`, and are applied onto the config objects by `applyToConfig` in `settings.svelte.ts`. `readConfig` and `DEFAULTS` snapshot the config. Tabs follow the `SlaTab` pattern: a draft, then `settings.save(group)` or `restore(group)`.
- **Desk lanes:** department roles come from `DEPT_CLEARANCE` (`departmentQueue.ts`, role to clearance id), with queue builders in `queueRegistry.ts`. Department Desk uses `LANE_ROLES`, `ROLE_VIEW` and a panel per role in `DeptCaseView`. The sidebar badge has its own role list.
- **Saved cases** live under `exit-cases-v1`, with a `DATA_VERSION` check in `registry.svelte.ts`.

## Goals / Non-Goals

**Goals:**
- One item model for every clearance, one editor component, and one release rule.
- Reuse the existing settings, lane and queue mechanics. No new storage.

**Non-Goals:** templates per route, required or optional items, the older `/offboarding` module (`offboardingTypes.ts` and related files), and real permissions.

## Decisions

**D1. Generalise `AssetItem` into `ChecklistItem`.**
```ts
interface ChecklistItem { id: string; label: string; done: boolean; damageValue?: number; addedBy?: string }
ClearanceTask.items?: ChecklistItem[]   // replaces assets; checks removed
ClearanceDef.checklist?: string[]       // replaces assets
```
Bump `DATA_VERSION` so saved cases rebuild from the seed, instead of writing a migration for a mock.
*Alternative:* keep the `assets` and `returned` names. Rejected, because "assets" would be wrong for Legal and Canteen, and the rename is a mechanical search across about 6 files (`estimate.ts`, `DevSimulator`, `ClearanceBoard`, `request.svelte.ts`, `exitTasks.ts`, `clearance.ts`).

**D2. Templates are a settings group applied onto the catalog.**
- Add a `checklists: Record<clearanceId, string[]>` group.
- `readConfig` builds it from `CLEARANCE_CATALOG[].checklist`.
- `applyToConfig` writes it back onto each `ClearanceDef.checklist`, the same way SLAs are applied.
- Add it to `GROUPS` so it persists, with validation for empty and duplicate labels.
- `buildClearances` keeps reading the catalog, so it picks up saved templates with no other change.
- Distributor has no list, and its row is hidden on the tab.

**D3. The copy is made at acceptance, and actions change only the copy.**
`buildClearances` maps `checklist` to items, with ids `${clearanceId}-${n}`. New actions in `exitTasks.ts`:
- `setItem(r, clearanceId, itemId, { done?, damageValue? })` replaces `setAssetReturned`.
- `addItem(r, clearanceId, label, by, ctx)` emits `"<Dept> added <label>"`.
- `removeItem(r, clearanceId, itemId, by, ctx)` emits `"<Dept> removed <label>"`.

All three do nothing once the clearance is released. Item ids for added items are `${clearanceId}-x${Date.now()}`.

**D4. The release rule is one check in the shared lifecycle.**
`setClearanceResult` refuses `cleared` while any item is unticked: it returns early, and callers get the error from a new `releaseBlocker(task)` helper in `clearance.ts` ("N items are still open"). `ClearanceDecision` takes an optional `blocker` string and shows it in place of releasing as Cleared, so every panel gets the same message.
*Alternative:* validate in each panel. Rejected, because nine panels would each repeat the check.

**D5. One `ChecklistEditor` component.**
`exit-cases/ChecklistEditor.svelte` takes the case, the clearance id and the acting department label.
- **Editable:** full-width rows, each with a checkbox, the label, an optional ৳ damage input (shown when the clearance has a `duesHead`), and a remove button. An "Add item" input with a button sits at the bottom.
- **Read-only:** once released, it shows ticks and values only.

It calls `registry.act` through new wrappers in `departmentActions.ts`. It is used by every Department Desk panel and by `team-exits/ClearancePanel`.

**D6. Five new roles are added through the existing lane mechanics.**
- Add `admin`, `store`, `canteen`, `aefps` and `legal` to `Role`, `ROLE_LABEL` and `ROLE_PERSON`.
- `DEPT_CLEARANCE` becomes `Partial<Record<Role, string[]>>`, a role-to-clearance-ids list, because Legal owns `legal` and `director`. Existing single entries become one-element lists. `deptCases`, `departmentQueue` and the desk's `released` stat iterate the list.
- `queueRegistry` builders for the new roles use `departmentQueue(role, …)`.
- Department Desk adds the roles to `LANE_ROLES` and `ROLE_VIEW` (one tab, "Clearances"), and `DeptCaseView` renders a generic `ChecklistClearancePanel` (`ChecklistEditor` plus `ClearanceDecision`) for each of the role's clearances.
- The sidebar badge list gets the 5 roles.
- The Super Admin `busiestLane` uses the expanded `LANE_ROLES` with no change.

**D7. IT, Accounts and RSM keep their extras.**
- `ItClearancePanel` drops its two checkboxes and the `checks` validation, keeping the gadget damage input and adding `ChecklistEditor` on top.
- `AccountsClearancePanel`, `RsmPanel` and `SalesAdminPanel` add `ChecklistEditor` above their existing content.
- The `ClearanceDetails.checks` field is removed.

**D8. The employee tracker lists open items for each clearance.**
`ClearanceBoard` passes every clearance that has open items to the renamed `tasks/ChecklistList.svelte` (was `AssetList`). It groups items under the clearance label, with the title "Still to return or settle".

## Risks / Trade-offs

- [Bumping `DATA_VERSION` resets saved sample cases and the employee's own test case] → This is acceptable for a mock. The user should be told it will happen.
- [Making `DEPT_CLEARANCE` a list touches every place it is read] → There are about 5 call sites. `npm run check` catches them all through the type change.
- [Starter items for Store, Canteen, AEFPS and Legal are guesses] → They are editable in Exit Settings. The proposal lists them so the user can correct them.
- [Adding 5 lanes makes the Dev simulator role list longer] → Accepted. The roles are labelled clearly.
