## Context

`self-exit-frd-alignment` produced `data/self-exit/` (types, config, sla, estimate, clearance, handover, stages, notices, `lifecycle/*` actions taking a request and a `Ctx`) and components grouped `shared/form/tracker/tasks/settlement`. The request store holds one `ExitRequest`. Lifecycle actions are already plain functions over an `ExitRequest`, so they can act on any case. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** a case registry all roles share; Team Exits for steps 2, 5 and 6a; maximum reuse; layout that is guided at a glance.
**Non-Goals:** HR screens; other roles; backend; changing lifecycle rules.

## Decisions

### D1. Registry wraps the existing request type
`CaseRegistry` (rune store, `data/exit-cases/registry.svelte.ts`) holds `cases: ExitRequest[]` (reusing the type, extended with `exitType`, `team` and `owner` ids as optional fields) and exposes `act(caseId, fn)` that runs a lifecycle function with a `Ctx` and persists. The employee store becomes a view: `exitRequest.current` is `registry.byOwner(me)`. Alternative: a new Case type. Rejected: duplicates every lifecycle function.

### D2. Role context
`roleContext` store: `role: 'employee' | 'supervisor' | 'hr'`, `person`. A pure `visibleCases(cases, role, person)` selector enforces FRD section 5 visibility. Alternative: real auth. Out of scope.

### D3. Action queue as a pure selector
`actionsFor(role, cases, today)` returns `{caseId, kind, label, due}[]` using `planSla` and case state. The sidebar badge, the amber panel and the card SLA mark all read it, so counts never disagree. Same function is extended by HR later.

### D4. Reuse and extraction
Reuse as-is: `CellGrid`, `Section`, `AmberPanel`, `DotField`, `StatusMark`, `Stepper`, `FileInput`, `ConsentField`, `Timeline`, `CommentThread`, `HandoverField` (read-only), `ClearanceBoard` cells. Extract role-neutral parts (new `components/exit-cases/`): `CaseCard` (employee, stage, LWD, SLA mark), `SlaMark`, `ClearanceDecision` (Cleared / dues / Rejected control with comment rule, reused by every clearing role later), `CaseHeader`, `ActionList`. Existing employee components that hardcode `x.current` are left alone; only new shared parts take a `case` prop.

### D5. Layout (guided at a glance)
```
+--------------------------------------------------------------+
| HERO  Team Exits . N need you . N overdue . N in progress    |
+----------------+---------------------------------------------+
| AMBER PANEL    | Filter chips (stage)         [search]        |
|  Needs your    |  CellGrid of CaseCards (3 per row)           |
|  action        |   name . designation                         |
|  - Forward x2  |   Stepper-mini (7 dots)  stage text          |
|  - Handover x1 |   LWD . days left . SLA mark                 |
|  - Clearance   |  click -> case view (same page, slide in)    |
|  - Report death|----------------------------------------------|
+----------------+  CASE VIEW  Stepper: Forward | Handover | Clear|
                 |   step panel (one at a time, only what is due)|
                 |   history (Timeline) . comments              |
```
One step panel at a time keeps it simple: the stepper shows where the Supervisor is, and finished steps collapse to a one-line summary.

### D6. Death report
`reportDeath(employee, reporter)` creates a case with `exitType: 'Death'`, skipped employee steps, nominee fields pending, and an HR action. Details of HR handling are in `exit-desk-hr`.

### D7. Seed data
`seed.ts` builds cases by calling the real lifecycle actions on fresh requests (create, forward, accept, clear...) so seeds cannot drift from the rules. About 8 cases across routes and stages.

## Risks / Trade-offs

- [Employee store refactor touches many components] -> keep `exitRequest` API and make it delegate to the registry; no component edits needed.
- [Seeds depend on lifecycle code] -> seeded through the same actions, covered by the type check.
- [Local-only roles] -> acting role is a dev switch; clearly labelled.

## Migration Plan

Bump the storage key (cases v1), discard older saved data, load seed. Rollback is a revert.

## Open Questions

- Which seeded person is the logged-in Supervisor (assumed: Rahim Chowdhury, already the mock manager).
