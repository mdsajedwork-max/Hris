## Context

Config constants live in `data/self-exit/config.ts` (`NOTICE_RULES`, `SLA_WD`, `ESCALATION`, `BENEFIT_RULES`, `SETTLEMENT_RULES`, `CLEARANCE_CATALOG` SLAs, `APPROVAL_LANES`) and are imported widely. Entries carry `pending` flags (FRD O-1, O-3, O-6). Documents are plain text built in `documents.ts`. Approval lane logic is in `lifecycle/lanes.ts` (`stepFor`, `signStep`). `DeskShell`, `DeskLayout`, role context and sidebar patterns exist. See proposal.md.

## Goals / Non-Goals

**Goals:** edit all business rules without a developer; no refactor of config consumers; the System Admin never sees case content.
**Non-Goals:** per-user permissions, settings history, backend, editing the clearance catalog.

## Decisions

### D1. Overrides applied in place
`data/exit-settings/store.svelte.ts` holds `overrides` (saved to `exit-settings-v1`) and, at load, calls `applyOverrides()` which mutates the exported config objects in place (`Object.assign` on `NOTICE_RULES`, `SLA_WD`, array replace for `ESCALATION` and `APPROVAL_LANES`). Defaults are deep-cloned once at module load (`DEFAULTS`) so Restore defaults works. All existing readers see new values with no refactor. Trade-off: components that already computed values show them after the next navigation, not live; acceptable for a mock. `SLA_WD` loses its `as const` readonly typing for numbers (cast).

### D2. Validation per group
Pure functions in `settingsValidation.ts` return field errors (numbers integer within bounds; factors 0 to 5; escalation thresholds ascending; lanes non-empty with payment last; templates non-empty with only known placeholders). The store saves only when valid.

### D3. Pending list
Each pending value already has a `pending` flag. The store exposes `pendingItems()` (issue id O-1, O-3, O-6, tax rate) from the flags plus a `confirmed` set saved with the overrides; marking a group confirmed sets its flags false. Employee screens already show "pending confirmation" from the flags, so they update on their own.

### D4. DoA data
`APPROVAL_LANES` entries become `{ stepId, roles, needs, minNet?: number }`. New `ALTERNATES: Record<Role, Role | null>` and `ABSENT: Set<Role>` (saved). `stepFor(r, role)` returns the current step when `role` is a lane role, or when `role` is the alternate of an absent lane role; `signStep` records `signatures[].forRole` for alternate signing. Thresholds: `chainFor(r)` marks lanes with `minNet > net` as `notRequired` and auto-skips them when they become current. Reorder: the chain order is derived from the lane table; open files keep signed steps and rebuild unsigned ones in the new order (`reconcileChain`).

### D5. Templates
`DEFAULT_TEMPLATES` for four documents with placeholders; `renderTemplate(id, vars)` replaces `{name}` and rejects unknown ones; `documents.ts` calls it. The editor shows a `Textarea` per template, an allowed-placeholder list and a preview with sample vars.

### D6. Role and layout
New `sysadmin` role (label System Admin, person "System Admin"). Page on `DeskShell` is not suitable (no cases), so the screen uses `PageHero` and `AmberPanel` (pending list) with a tab row and `Section`/`CellGrid` forms; no case access anywhere. Sidebar item always visible, role gate on the page.

```
HERO Exit Settings (interactive)       [pending count] [defaults]
+----------------+---------------------------------------------+
| AMBER Pending  | [Notice][SLAs][Escalation][Benefits]        |
|  confirmation  | [Approvals (DoA)][Templates]                |
|  O-1 notice    |  form (merged-border rows) [Save][Restore]  |
|  O-3 benefits  |                                             |
+----------------+---------------------------------------------+
```

## Risks / Trade-offs

- [In-place mutation is not reactive] -> documented; pages recompute on navigation; the settings page itself is reactive through its own state.
- [Changing the chain while files are open] -> signed steps are never altered, only unsigned ones rebuilt.
- [Wide config surface] -> each tab maps one config object, validated, with Restore defaults.

## Migration Plan

New storage key only; no case data changes. Rollback is a revert (overrides are ignored if the code is gone).

## Open Questions

- Who may be an alternate for GCPO (assumed none by default).
