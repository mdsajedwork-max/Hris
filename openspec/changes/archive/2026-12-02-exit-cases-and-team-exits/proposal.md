## Why

The self-exit module serves one role (the employee) from a store that holds a single request. The FRD (`NC/FRD/HR/OFB/001`) has eight more roles who act on the same cases. Supervisors and HR cannot be built on a one-request store, so this change adds a shared case list and delivers the smallest role first: the Supervisor / Dept Head (FRD steps 2, 5, 6a). HR follows in `exit-desk-hr`.

## What Changes

- **Case foundation**: a case-list store seeded with mock cases at different stages and routes. The employee's own request becomes one entry. All lifecycle actions already in `data/self-exit/lifecycle/` are reused unchanged and called with a case instead of the single request.
- **Role context**: a small "acting as" store (Employee, Supervisor, HR) that the dev simulator switches. It drives which cases a role sees (Supervisor: own team only, per FRD section 5) and which sidebar items show.
- **Sidebar**: a new **Team Exits** item under Off boarding Management with a count badge for actions waiting.
- **Team Exits screens** (`/offboarding-management/team-exits`): a hero, a "Needs your action" amber panel, a team case grid, and a case view with three small steps: Forward to HR (step 2, SLA 3 WD, Sales 4 WD via Sales Admin), Acknowledge handover (step 5), Release supervisor and Head of Dept clearance (step 6a: Cleared, Cleared with dues, Rejected; comment required unless Cleared). A **Report a death** action opens an HR-initiated case.
- **Reuse over new code**: shared role-neutral pieces are extracted from the employee screens (case card, SLA mark, clearance status control, stage header) so the Exit Desk can use them too.

## Capabilities

### New Capabilities
- `exit-case-registry`: the shared list of separation cases, role context and per-role visibility, seeded mock data, and the sidebar entry with count badges.
- `team-exits`: the Supervisor / Dept Head inbox and case view covering forwarding, handover acknowledgement, clearance release and death reporting.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Builds on the in-flight self-exit-frd-alignment change. -->

## Impact

- New: `src/lib/data/self-exit/` extended or a sibling `src/lib/data/exit-cases/` (registry, role store, seed data, selectors); `src/routes/offboarding-management/team-exits/`; `src/lib/components/exit-cases/` shared pieces; `Sidebar.svelte` (one item, badge).
- Edit: `request.svelte.ts` reads its case from the registry; `DevSimulator.svelte` gains an "act as" switch.
- Out of scope: HR screens (next change), clearing departments, Sales Admin, Finance, IAC, GCPO and System Admin screens; backend.
