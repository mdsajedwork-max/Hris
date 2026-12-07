## Why

Today only two clearances check anything specific, and both are fixed in code. IT has two hardcoded checkboxes. Admin has an asset list in the clearance catalog that is copied into each case. Every other department just releases, and five of them (Admin, Store, Canteen, AEFPS and Legal) have no desk at all, so nobody in the app can work their clearance. The System Admin needs to set a standard checklist for each department, and the department needs to adjust it for each employee.

## What Changes

- **Checklist templates in Exit Settings.** A new "Clearance checklists" tab holds one list of items for every clearance in the catalog. The System Admin (and Super Admin) can add, rename, reorder and remove items. Save, validation and "Restore defaults" work like the other tabs.
- **Starting lists:**
  - Admin keeps today's asset list.
  - IT gets its two checks, "Email and login ID disabled" and "Other system access revoked".
  - Every other clearance gets 2–3 sensible starter items.
- **Copied into each case.** When HR accepts, every clearance gets a copy of its template. Editing a template later does not change cases that are already open.
- **Adjusted for each employee.** The department that owns a clearance can tick and untick items, add items, remove items, and record an optional damage value (৳) on an item. Adding and removing items is written to the case history.
- **Release rule.** "Cleared" needs every item ticked. "Cleared with dues" and "Rejected" may release with items still open, using the comment they already require.
- **Item damage counts toward dues.** Damage values on items count toward that clearance's dues head in the settlement estimate, as the Admin asset damage does today.
- **New Department Desk lanes: Admin, Store, Canteen, AEFPS and Legal.** Legal also works the Director nomination withdrawal clearance.
  - These lanes get their own queue, sidebar badge, Dev simulator role, and Super Admin default lane.
  - Each one works through a checklist panel.
- **Existing departments:**
  - **BREAKING (data):** IT's hardcoded checks become its checklist, and the per-case `checks` field is removed.
  - Accounts keeps its amount lines, and RSM/ASM keeps its distributor-letter check, each with the checklist above.
  - Supervisor and Head of Department tick theirs on Team Exits.
  - Distributor is outside the company and has no checklist.
- **Employee tracker.** The tracker shows each department's items that are still open, instead of the Admin-only asset list.
- **Not in scope:** templates that differ by route, required versus optional items, and the older `/offboarding` module.

## Capabilities

### New Capabilities
- `clearance-checklists`: admin-set checklist templates for each clearance, the copy made for each case and how a department adjusts it, the release rule, and the desk lanes that work every clearance.

### Modified Capabilities
_None. There are no main specs for Offboarding. In-flight changes are unaffected: `offboarding-superadmin-view` gets the new lanes through its lane list, and `offboarding-desk-v3-style` provides the desk frame the new lanes use._

## Impact

- Data:
  - `self-exit/types.ts`: `AssetItem` becomes `ChecklistItem`, `ClearanceTask.assets` becomes `items`, and `checks` is removed.
  - `self-exit/config.ts`: the catalog gets `checklist` in place of `assets`.
  - `self-exit/clearance.ts`: `buildClearances` and the release rule.
  - `lifecycle/exitTasks.ts`: item actions.
  - `self-exit/estimate.ts`: item damage.
  - `exit-cases/registry.svelte.ts`: `DATA_VERSION` is bumped, so saved sample cases rebuild.
- Settings: `exit-settings/defaults.ts`, `settings.svelte.ts` and `settingsValidation.ts` get a new `checklists` group, plus a new `ChecklistsTab.svelte`.
- Roles and desks:
  - `exit-cases/roles.ts` gets 5 roles.
  - `departmentQueue.ts` gets `DEPT_CLEARANCE` entries.
  - `department-desk/+page.svelte` gets lanes and views.
  - `Sidebar.svelte` updates the badge role list.
- UI:
  - New `exit-cases/ChecklistEditor.svelte`, used by every department panel and by the Team Exits clearance panel.
  - `ItClearancePanel` is simplified.
  - The tracker's `AssetList` becomes a checklist list.
