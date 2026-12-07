## Context

The four desks render through `DeskShell` (`src/lib/components/exit-cases/DeskShell.svelte`), passing `panelTitle` + `actions` (or a `panel` snippet, as Exit Desk does with `HrQueuePanel`) for the amber column, pill buttons in `tabs`, `CaseCard` items in a `CellGrid` inside `grid`, a GlowCta in `headerActions`, and `caseView` / `summary` for an opened case. When `panelTitle` is omitted, `DeskShell` already runs full width and lays the tab row out as `-mx-6 gap-0 pr-6`. The L&D Learn pages (courses, submissions) rely on exactly this: `DeskShell` with hero stats, no panel, and `mainTab` links in `tabs`.

Exit Settings draws its own frame (`PageHero` + a grid with an amber column) without `DeskShell`.

The v3 building blocks already exist: `mainTab` / `mainCount` / `seg` in `src/lib/components/learning-development/learn/pill.ts`, and the patterns (P1–P9) in `hris-design-system.md` Part 8, with a live example in `routes/design-system` section 7.

## Goals / Non-Goals

**Goals:**
- Offboarding desks look like the L&D Learn and Manage pages, with no change in behaviour (see the spec, "Behaviour unchanged").
- Reuse `DeskShell`, `pill.ts` and the existing queue data. New components only where three or more call sites share markup.

**Non-Goals:**
- Self exit process and the mind map (a follow-up change).
- Any change to `DeskShell` defaults, `CaseCard` or `AmberPanel`, which L&D and Appraisal still use.
- New data, selectors or workflow steps.

## Decisions

**D1. Keep `DeskShell` and stop passing the panel props.**
Each desk drops `panelTitle`, `panelSub`, `panelFooter`, `panel` and `summary`. This takes the full-width path that L&D Learn already uses.
*Alternative:* a "v3" mode flag inside `DeskShell`. Rejected: the full-width path already exists, and a flag would risk L&D and Appraisal.

**D2. Move `mainTab` helpers to a neutral place.**
Move `pill.ts` to `src/lib/components/ui/tabs.ts`, and have `learn/pill.ts` re-export from it so L&D imports keep working. Offboarding imports from `ui/tabs`. *Alternative:* import from `learn/pill`. Rejected: Offboarding shouldn't depend on an L&D folder. This is a two-line re-export, not a rewrite.

**D3. "Needs you" content comes from the existing queues.**
- The rows are a restyled version of `ActionList`: a new `exit-cases/ActionRows.svelte` draws a full-width list (`-mx-6 divide-y border-y`). Each row has the icon, the title, the employee (taken from the case), the text, the due date or note with `SlaMark`, and links to `?case=`. Rows are sorted by `due` ascending, with undated rows last. `ActionList` stays for the remaining amber-panel users.
- Exit Desk keeps `HrQueuePanel`'s grouping. Its Inbox tab shows the group headers ("Accept · 3") as thin label rows, with `ActionRows` under each. Today's Inbox is a case list; it becomes the action list.
- The tab id is `needs` (Exit Desk: `inbox`). The default tab is `needs` when `actions.length > 0`, otherwise the desk's current default.

**D4. A case list row replaces the card on Offboarding only.**
A new `exit-cases/CaseRow.svelte` takes the same props as `CaseCard` (`c`, `today`, `href`, `waiting`) and the same derived values (stage label, segments, `SlaMark`), laid out in one row. It is used inside `-mx-6 divide-y border-y`. `CaseCard` stays as it is for L&D.

**D5. Controls at the end of the row.**
`MonthSlider` gets an optional `square` prop: 56px high, no radius, and a `border-l` divider instead of the rounded border. The default stays as it is today. The main action is a plain button with the P3 classes (`ml-auto h-14 bg-primary px-5 ...`), passed through `headerActions`, replacing GlowCta. Team Exits' "Report a death" uses the danger colour for the same block, to keep its current meaning.

**D6. The alert strip is one shared component.**
A new `exit-cases/AlertStrip.svelte` (P4) is used under the tab row through the existing `belowTabs` snippet. Desks pass the overdue actions (`a.due < today`) they already compute. Exit Settings uses the same component for each problem, with an action button ("Mark confirmed").

**D7. Opened case: one title band, sections divided by lines.**
A new `exit-cases/CaseBand.svelte` holds the eyebrow, name, designation · route, a stage chip, and a back link (`base?tab=<current>`). The four case views render it in place of `EmployeeCard`. Exit Desk passes no `summary`, and the contents of `CaseSummary` move into the first section of `CaseWorkspace`. Decision controls (`DecisionBox`, `ClearanceDecision`, and the department and team decision buttons) switch to the P6 joined pair. Their Reject or Return gets the P7 in-place confirm wherever it currently fires straight away. Nested boxes inside a case (editors, upload panels) keep their rounded inset style, per P5's scope rule.

**D8. Exit Settings becomes the v3 frame by hand.**
It doesn't use `DeskShell`. It switches to the P1 frame: `PageHero`, then `-mt-12 rounded-b-xl bg-surface`, then the section. The tabs move into a `mainTab` row and the problems into `AlertStrip`s.

## Risks / Trade-offs

- [The action rows lose the amber panel's always-visible queue while another tab is open] → The "Needs you" count stays in the tab label, and the sidebar badge stays the same.
- [Exit Desk Inbox changes from cases to actions] → One case can show more than one row. This is accepted, because it matches the other desks and the old amber panel.
- [Large surface: 5 pages and about 10 case components] → The tasks go desk by desk, each ending with `npm run check`. The user tests each desk in the browser (no self-testing in this project).
- [`CaseSummary` content moving into the workspace may make the page longer] → It becomes the first section, with the same fields. Nothing is removed.
