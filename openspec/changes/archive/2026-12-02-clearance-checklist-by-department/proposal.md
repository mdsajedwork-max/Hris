## Why

`clearance-checklist-templates` gives every clearance one checklist, the same for every leaver. Leavers from different departments need different checks: an IT leaver from Sales also has CRM access and a tablet, and an Admin leaver from Production returns a helmet and boots instead of a car. The System Admin needs to keep one global list per clearance and, where it matters, give an employee department its own list.

## What Changes

- **Department lists for each clearance.** On the Clearance checklists tab, each clearance keeps its **global list** (all employees) and can have lists for specific **employee departments** (for example Sales or Production).
- **A mode on each department list.** The admin picks one per list:
  - **Add to global:** the global items plus the department's items.
  - **Replace global:** only the department's items.

  A new department list starts as "Add to global" with no items, so it changes nothing until items are added.
- **Choosing departments.** The admin picks from the HRIS's existing departments (the department master, plus any department on an employee record). Departments are never created here. Matching ignores upper and lower case and extra spaces.
- **Picking the list when HR accepts.** Each clearance uses the list for the employee's department if one exists, otherwise the global list. Duplicate labels are dropped, so an item in both the global and the department list appears once. Cases already accepted keep their copy.
- **Removing a department list** makes that department use the global list again for new cases. "Restore defaults" removes every department list and brings back the global starter lists.
- **Validation:** no empty or duplicate label within one list, no empty department name, and no department listed twice for the same clearance.
- **Not in scope:** lists by route (Corporate, Factory, Sales), a maintained department master list, and per-designation lists.

## Capabilities

### New Capabilities
- `clearance-checklists-by-department`: department lists for each clearance's checklist template, their "add" or "replace" mode, and how the list for a case is chosen when HR accepts.

### Modified Capabilities
_None. There are no main specs. This builds on the in-flight `clearance-checklist-templates` change (`clearance-checklists` capability), which should be archived first._

## Impact

- `src/lib/data/exit-settings/defaults.ts`: the `checklists` group changes shape, from `Record<id, string[]>` to `Record<id, { global: string[]; departments: DeptList[] }>`.
- `settings.svelte.ts`: applies department lists onto the catalog, and migrates an old saved value (a plain list becomes `global`).
- `settingsValidation.ts`: the new rules.
- `src/lib/data/self-exit/config.ts`: `ClearanceDef.checklistByDept`.
- `self-exit/clearance.ts`: `buildClearances` resolves the list from `profile.department`.
- `src/lib/components/exit-settings/ChecklistsTab.svelte`: a department picker and a mode for each clearance.
- No change to per-employee editing, the release rule, desks or the tracker.
