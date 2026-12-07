## Context

See proposal.md for why. Today the L&D map is three things: a renderer page (about 420 lines, generic apart from four imports), a data file that builds the tree and resolves targets and hand-overs through module-level state (`n` counter, `keyed`, `PARENT`), and `demo.svelte.ts`. Offboarding differs in ways that shape the approach:

- Sample cases already exist and are deterministic: `seedCases()` builds them with the real lifecycle, ids `seed-<index>` plus `seed-death`. Most states need no seeding code, only a role and `?case=<id>`.
- State persists in localStorage (no reload reset as in L&D), so a case that was approved stays approved.
- Roles are many (12) and desks are shared, so the role belongs to a shape, not only to its panel.
- The role comes from `roleContext` (localStorage `exit-role-v1`); desks check it themselves and show a "for another role" notice otherwise.
- There is no layout above the six `offboarding-management` routes; each loads the registry itself (`DeskLayout`, self-exit layout).

## Goals / Non-Goals

**Goals:**
- One renderer and one map builder for both modules; L&D unchanged to the eye and to the user.
- Offboarding states open the same way every time.
- Demo links survive a reorder of the sample cases.

**Non-Goals:**
- Employee-side states (Pass 2), which need the employee's own case seeded.
- Any change to how the desks, lifecycle or seeds behave.
- Generating the tree from the FRD or the routes (kept by hand, like L&D).

## Decisions

**1. Shared renderer in `src/lib/mindmap/`.** `MindMap.svelte` holds the whole current page body. Props: `map` (tree, links, parent lookup, trail), `title`, `back` (href and label), `actAs(node)`, `demoHref(id)` and `roleLabel(role)`. The L&D page becomes a wrapper passing L&D's values. Alternative, copying the page: faster, but about 400 lines of pan, zoom and layout would then drift in two places.

**2. Map builder as a factory.** `mapKit()` returns the shape helpers (`panel`, `page`, `part`, `act`, `sys`, `dec`, `out`) with their own id counter; `buildMap(root, { base, targets, panelRoles, handovers })` returns `{ root, parent, links, trail }`. It carries the target filling (own target, else nearest above), the `parent / label` disambiguation and the hand-over lookup that `mindmap.ts` has now. `MapNode.role` becomes a plain string; each module narrows it where it uses it. `mindmap.ts` keeps its exports (`LD_MAP`, `LD_LINKS`, `PARENT`, `trail`, `KIND_LABEL`) so little else moves.

**3. A target is `[address?, demo?, role?]`.** The third entry lets a page override the panel's role (Departments: IT, Accounts, RSM/ASM, Sales Admin; Approvers: IAC, Head of IAC, CFO, GCPO). Roles inherit downward, so a flow step under "Accounts" acts as Accounts without repeating it. L&D leaves the third entry empty and keeps its panel roles.

**4. Tree grouped by actor.** Panels: Employee (Self Exit Process: Overview, Apply, Tracker), Supervisor (Team Exits), HR (Exit Desk, Create an exit), Departments, Approvers, System Admin (Exit Settings: six tabs). Same as the sidebar's desks, split by who acts. Flow steps follow FRD section 4.1; decisions carry the rules from section 4.2 and the lane logic in `lanes.ts`.

**5. Offboarding demo states name a sample by person, not by id.** A state is `{ role, href, sample? }` where `sample` is a name such as `'Lamia Parvin'`. `seed.ts` exports `sampleId(name)`, which finds the spec's position (and maps the death case to `seed-death`); `demoHref(id)` then yields `…?case=<id>&demo=<id>`. Reordering or inserting samples cannot break links; renaming one fails loudly at map build (a warning like the L&D link lookup). Alternative, hard-coded `seed-N`: breaks silently on any edit to the list.

**6. `?demo=` restores the samples first.** `registry.refreshSamples()` replaces the cases with `[...seedCases(todayIso()), employee's own case]` and clears the simulated clock, the same replacement `load()` already does for an older seed set. Alternative, leaving state as is: a demo link would show whatever an earlier click changed. Cost: other cases added by hand (HR-created) are dropped when a state opens; acceptable for a demo path.

**7. Applied from a new `offboarding-management/+layout.svelte`.** It runs `applyDemo(id)` once per `?demo=` value when `registry.ready` (as the L&D layout does with its `ready` flag): switch role, then refresh samples. Children's `onMount` (which loads the registry) runs before the parent's, so the registry is ready by then. The brief wrong-role notice before the switch is accepted, as in L&D. **Open this screen** also sets the role in the map tab before opening, so plain (non-demo) targets work too.

**8. Tabs from the address.** Each of Team Exits, Department Desk, Approval Desk and Exit Settings reads `?tab=` in an `$effect`, exactly as Exit Desk does, and ignores a value it does not have (Department Desk and Approval Desk already fall back to their first tab).

**9. Route and frame.** The map is at `/offboarding-map`. The root layout's check becomes "path starts with one of the two map paths". There is no sidebar link, as with the L&D map.

## Risks / Trade-offs

- [The L&D refactor breaks the finished L&D map] → Keep its exports and visual constants unchanged, move code without editing it, run `npm run check`, and ask the user to open the L&D map and a few states before this is called done.
- [A demo opens the wrong lane for an approval file, since the lane order comes from settings] → Resolve each approval state's role from the chain when writing the targets (the lane whose step is current or held), and flag any that does not match when the user opens them.
- [The refresh drops the user's own tinkering] → Only on the `?demo=` path; plain desk visits keep their data.
- [Seeds are relative to today, so states like overdue shift with the date] → Cases are rebuilt on each demo open, so they stay consistent with the day shown.

## Open Questions

- Whether to add a link to the map from the offboarding landing page, as neither map has one now. Can wait.
