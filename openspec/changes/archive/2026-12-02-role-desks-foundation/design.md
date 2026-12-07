## Context

`exit-cases-and-team-exits` and `exit-desk-hr` produced the registry, `roleContext` (employee, supervisor, hr), `actionsForRole`, `CaseCard`, `ActionList`, `PageHero`, `MonthSlider`, `GlowCta`, and two role pages that each repeat the same frame. Lifecycle already has `approveNext`, `holdApproval`, `resumeApproval`, `publishTopSheet`. See proposal.md.

## Goals / Non-Goals

**Goals:** one frame, one queue per role, lane-aware approval actions, no visible change to existing desks.
**Non-Goals:** the new desks' screens; backend.

## Decisions

### D1. DeskShell with snippets
`DeskShell` props: `title`, `sub`, `stats`, `panelTitle/panelSub/panelFooter`, `base`, `actions` (ActionItem[]), `month` (bindable), snippets `panelExtra`, `tabs`, `headerActions`, `grid`, `caseView`, plus `allowed` and `deniedText`. It renders hero, amber panel (`ActionList` or a custom `panel` snippet), the tabs + `MonthSlider` + header actions row, then `grid` or `caseView` depending on `?case=`. Alternative: copy the page twice more. Rejected: four copies of one layout.

### D2. Roles
Extend `Role` in `roles.ts` with six values and labels, plus mock person names (IT Officer, Accounts Officer, IAC Auditor, Head of IAC, CFO, GCPO). `role.svelte.ts` unchanged except for the wider type.

### D3. Queue registry
`queueRegistry.ts` maps a role to a builder `(cases) => ActionItem[]`. `actionsForRole(role, cases)` looks it up, defaulting to `[]`. Supervisor and HR builders move into the registry; later changes register IT, Accounts and the approval lanes. This also removes the circular import risk between `selectors` and the role queues.

### D4. Lane configuration
`APPROVAL_LANES` in config: `{ stepId, roles: Role[], needs: 'any' | 'all' }` in chain order. Defaults: iac -> ['iac']; headIac -> ['headIac']; headHrCfo -> ['hr','cfo'] with `needs: 'all'`; gcpo -> ['gcpo']; payment -> ['accounts']. `APPROVAL_CHAIN` keeps labels and SLAs. O-4 is answered by editing this table.

### D5. Lifecycle lanes
`lifecycle/lanes.ts`: `signStep(r, stepId, role, by, ctx)` validates lane, records `ApprovalStep.signatures`, moves the step to done when `needs` is met and promotes the next step (stage moves to payment as in `approveNext`). `returnStep(r, stepId, role, by, reason, ctx)` reuses `holdApproval` semantics and records who held. `rejectFile` is a return flagged `rejected` that also clears the chain on next publish. `approveNext` stays for the simulator and calls `signStep` with the owner role. New field `ApprovalStep.signatures?: { role: string; by: string; at: string }[]`, `heldBy?`, `rejected?`.

### D6. Layout of the frame
```
+--------------------------------------------------------------+
| HERO (DotRipple)  title . sub                                |
|   figures                                                    |
+----------------+---------------------------------------------+
| AMBER panel    | [tabs ...]            < month >  [header CTA]|
|  Needs you     |  grid (CaseCards)    or   case view         |
+----------------+---------------------------------------------+
```

## Risks / Trade-offs

- [Moving two live pages onto the shell] -> pure move, same markup in snippets; checked by `npm run check` and a manual pass of both desks.
- [Lane config drifts from the chain] -> a single source of step ids with a type check on lane keys.
- [Dual signature semantics unconfirmed (O-4)] -> `needs` is config.

## Migration Plan

No storage change; `signatures` is optional. Rollback is a revert.

## Open Questions

- None blocking.
