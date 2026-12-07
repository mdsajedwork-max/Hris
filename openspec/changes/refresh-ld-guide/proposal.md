> **Superseded** by `ld-full-journey-guide` (2026-11-22): the TNA-only guide this refreshed was replaced by the full journey guide. Do not apply or archive this change.

## Why

The L&D play guide (the TNA demo) still describes screens that have changed: My MDP and Team MDPs are now one MDP page with Mine and Team tabs, the Mine tab shows a summary instead of cards, and decision notices moved off the dashboard. One step points at an element that is no longer on screen, and several texts name old pages.

## What Changes

- Move the "The employee is told" step (act 3) to the MDP page, Mine tab, and highlight the "Since you last opened it" box, which gets a `data-guide="decision-notice"` marker.
- Reword the "My MDPs" step (act 6): a status strip and one row per category, no longer "one card per cycle".
- Reword the Team steps (acts 3 and 6) and the employee and supervisor role cards: the MDP page, Team tab; the menu item is "MDP".
- Add one employee step in act 2, "Your MDP at a glance", on the Mine tab before the editor: the strip with Start MDP or Continue, the category rows with "pick N more".
- Every changed or new text keeps both English and Bangla.
- No change to the editor steps, the HR admin acts, task or real-action logic, or the guide's controls.

## Capabilities

### New Capabilities
- `ld-demo-guide-flows`: what the refreshed walk-through shows for the employee and supervisor acts after the MDP page merge.

### Modified Capabilities
<!-- No main specs exist yet; the guide's earlier behaviour lives in the unarchived ld-demo-guide changes, which this refines. -->

## Impact

- `src/lib/data/learning-development/guide/steps.ts`: text, routes, targets and one new step.
- `src/lib/components/learning-development/mdp/MineSummary.svelte`: one `data-guide` attribute.
