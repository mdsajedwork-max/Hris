## Context

Guide steps are data in `guide/steps.ts` (`go`, `target`, bilingual `title` and `text`, optional `task`/`action`). Targets are `data-guide` attributes; a missing target falls back to a centred step, so a stale target shows no highlight rather than breaking. Checked: all admin views and all targets exist except `decision-notice`, which was on the dashboard and now has no element. See proposal.md.

## Goals / Non-Goals

**Goals:** accurate routes, targets and wording for the MDP page; one new Mine step.
**Non-Goals:** new acts for other L&D flows (courses, trainings, library); changing task logic, actions, controls or the admin acts.

## Decisions

- **Edit data, not the engine.** Only step entries change. Alternative: a new engine feature, not needed.
- **Decision notice moves with the data.** Point the step at the Mine tab and add `data-guide="decision-notice"` to the notice list in `MineSummary.svelte`. Opening the MDP clears the notice, so the step still reads "it clears once they open the MDP".
- **New step placement.** After the "cycle is open" banner step and before the first editor step, `go: learn/mdp`, `target: mdp-list` (already on the Mine rows). The employee at that point has a draft, so the strip shows Continue.
- **Bangla.** Plain office Bangla matching the existing glossary; reworded steps keep MDP and TNA in English.

## Risks / Trade-offs

- The Mine step highlights rows that depend on cycle data → falls back to centred if the target is missing, as for every step.
- Guide self-checks may count steps → check `selfcheck.ts` for step-count asserts and update them.
