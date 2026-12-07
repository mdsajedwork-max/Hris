## Why

Employee, Supervisor and HR are built. The remaining FRD roles (IT and Accounts departments, IAC, Head of IAC, CFO, GCPO) all need the same page frame and the same kind of case action. Team Exits and Exit Desk already repeat that frame (hero, amber panel, month slider, tabs, card grid). Extracting it once, and adding the roles and approval-lane actions the later desks need, keeps the new desks small.

## What Changes

- **More roles** in the role context and the dev simulator's "Act as": `it`, `accounts`, `iac`, `headIac`, `cfo`, `gcpo`.
- **`DeskShell`**: one reusable page frame (interactive hero with figures, amber "Needs you" panel, month slider and tab row with header actions, card grid, case view slot, access refusal). Team Exits and Exit Desk move onto it with no visible change.
- **Queue**: `actionsForRole` gains the new roles through a registry of per-role queue builders, so sidebar badges, amber panels and card marks keep reading one list.
- **Approval lanes**: which role signs which step of the approval chain, plus lifecycle actions `signStep`, `returnStep` and `rejectFile`. A step needing two signatures (Head of HR and CFO) records both.
- **Sidebar**: **Department Desk** and **Approval Desk** items appear under Off boarding Management (always visible, role gate on the page) with count badges.
- **Simulator**: "Act as" lists the new roles.

## Capabilities

### New Capabilities
- `role-desk-shell`: the shared desk frame, extended roles, per-role queue registry and sidebar entries.
- `approval-lane-actions`: lane ownership of approval steps and the sign, return and reject actions with dual signatures.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Builds on exit-cases-and-team-exits and exit-desk-hr. -->

## Impact

- New: `components/exit-cases/DeskShell.svelte`, `data/exit-cases/queueRegistry.ts`, `lifecycle/lanes.ts`, lane config.
- Edit: `roles.ts`, `role.svelte.ts`, `queue.ts`, `types.ts` (`ApprovalStep.signatures`), Team Exits and Exit Desk pages, `Sidebar.svelte`, `DevSimulator.svelte`.
- Out of scope: the Department Desk and Approval Desk screens (their own changes), Sales Admin, RSM/ASM, System Admin, backend.
