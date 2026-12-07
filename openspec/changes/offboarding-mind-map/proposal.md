## Why

The L&D module has a mind map (`/learning-development-map`) that shows every page and flow step, who acts, the decisions, the hand-overs between roles, and opens any step's screen in its state with mock data. Offboarding has the same need, more so: its flow is a relay across 12 roles and 6 desks (FRD steps 1 to 12), and today a reviewer has to switch roles and walk a case by hand to see any desk in a given state.

## What Changes

- **Shared map renderer.** The pan, zoom, expand, hand-over arrows, details card and Open this screen now live in one component and one tree-building factory. The L&D map becomes a thin wrapper over it, with no change to how it looks or behaves.
- **Offboarding map** at `/offboarding-map`: root, then one panel per actor (Employee, Supervisor, HR, Departments, Approvers, System Admin), pages per screen or role (Department Desk: IT, Accounts, RSM/ASM, Sales Admin; Approval Desk: IAC, Head of IAC, CFO, GCPO), flow steps typed as user action, system, decision or result, and dashed hand-overs that carry the FRD flow from resignation to closed case.
- **Open this screen** per shape: switches the acting role (per shape, since desks are shared) and opens the page, tab or case.
- **Demo states from existing seeds.** The registry already holds sample cases built by the real lifecycle (hold, reject, correction, withdrawal request, returned, rejected, recoverable, death, closed, every approval lane). A state names a role, a desk address and a sample case by name (not by `seed-N`). Opening one with `?demo=<id>` first re-seeds the sample cases (keeping the employee's own case) so each click shows a clean state.
- **Small wiring:** a `+layout.svelte` for `offboarding-management` that applies `?demo=` once the registry is ready; the root layout also leaves `/offboarding-map` without the app frame; `?tab=` (or filter) read on Team Exits, Department Desk, Approval Desk and Exit Settings so tab shapes open on their tab.
- **Pass 1 (this change)**: all of the above. **Pass 2 (tracked here, later)**: employee-side states (tracker at each stage, returned for fix, correction flagged, withdraw, certificate request), which need the employee's own case seeded.

## Capabilities

### New Capabilities
- `offboarding-mind-map`: the offboarding menu, roles, flows and hand-overs as a mind map, and opening a step's screen in its state with mock data.

### Modified Capabilities

## Impact

- New shared renderer component and map-building factory; `routes/learning-development-map/+page.svelte` and `data/learning-development/mindmap.ts` reworked onto them (behavior unchanged).
- New `routes/offboarding-map/+page.svelte`, `data/offboarding-map/` (tree, targets, hand-overs, demo states), `routes/offboarding-management/+layout.svelte`, edits to `routes/+layout.svelte` and four desk pages for `?tab=`.
- A registry helper to refresh the sample cases for demo use.
