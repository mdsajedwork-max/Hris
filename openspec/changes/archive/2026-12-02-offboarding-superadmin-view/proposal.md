## Why

In Offboarding, you have to switch roles in the Dev simulator to open each desk. Every desk only lets in one exact role, and the default role is Employee. Learning & Development already starts everyone as a Super Admin who can open every page without switching. Offboarding should work the same way.

## What Changes

- Add a **Super Admin** role to Offboarding. It becomes the default acting role. A role saved earlier (for example "Employee") no longer sticks, because the storage key is bumped.
- Super Admin can open every Offboarding page: Self exit process, Team Exits, Exit Desk (and Create), Department Desk, Approval Desk and Exit Settings.
- **Department Desk** and **Approval Desk**: Super Admin acts as a default lane, with no picker on the page (another lane = act as it in the Dev simulator). Lanes:
  - Department Desk: IT / Accounts / RSM-ASM / Sales Admin
  - Approval Desk: IAC / Head of IAC / CFO / GCPO

  The selected lane drives the queue, stats, desk tabs, case view and signing, exactly as if you were acting as that role. The first lane opened is the one with the most items waiting.
- Sidebar badges for Department Desk and Approval Desk show the total across all lanes for Super Admin.
- The Dev simulator still lists every role, now including "Act as Super Admin". It remains for testing single-role views.

## Capabilities

### New Capabilities
- `offboarding-superadmin-view`: one Super Admin role that can see and act on every Offboarding desk without switching roles, acting as a default lane on the desks that serve more than one role.

### Modified Capabilities
_None. There are no main specs for Offboarding yet._

## Impact

- `src/lib/data/exit-cases/roles.ts`: new role, label and person.
- `src/lib/data/exit-cases/role.svelte.ts`: default role and storage key.
- Desk pages under `src/routes/offboarding-management/`: approval-desk, department-desk, team-exits, exit-desk, exit-desk/create, exit-settings.
- `src/lib/components/layout/Sidebar.svelte`: badges. `deskBadge` already sums all lanes when the acting role is not one of the desk's roles, so this may need no change.
- No changes to case data or the workflow. Signatures still record a real lane role.
