## Context

The employee form is `form.svelte.ts` (global singleton bound to `employee.current`), step components `StepYou/StepExit/StepReview` read that singleton, and the submit animation (flood, form slides, hero swap, tracker unroll) lives inline in `self-exit-process/apply/+page.svelte`. The HR workspace is `CaseWorkspace`. See proposal.md.

## Goals / Non-Goals

**Goals:** one flow, no copied form; same animation; HR-specific skips in one place.
**Non-Goals:** other exit types, employee notification, backend.

## Decisions

### D1. Form per employee via context
Export `class ResignationForm` and a factory `createResignationForm({ profile, onBehalf })`; the employee page keeps the exported singleton. Step components read the form from Svelte context (`setResignation` / `getResignation`), defaulting to the singleton, so they work unchanged for both pages. Alternative: copy the steps for HR. Rejected: drift.

### D2. `onBehalf` flag switches the skips
`validate(step)` skips `detailsConfirmed`, and the letter and signature checks when `onBehalf`; Review requires `attested` instead. The rest of validation (last day, notice, reason) is shared. Step components hide the correction report and confirmation checkbox, show an employee picker in step one and the attestation plus "paper letter on file" in the others, driven by `r.onBehalf`.

### D3. Employee picker
Step one gets a `Select` from `peopleOptions(registry.cases)` (active cases disabled) and sets `profile` through `profileOf`. Until chosen, Continue is blocked with "Select the employee". Draft saving is off for HR.

### D4. Case creation
`registry.add(ctx => createRequest({...}))` with `ownerId` a fresh case id, `routing` set (`by: HR`) and stage moved to HR acceptance, `createdBy: 'HR'` on the request, and an event "HR submitted on behalf of {name}". Reuses lifecycle `core`; no new lifecycle module. Guard: refuse if the employee already has an active case.

### D5. Shared submit transition
Extract the sequence into `useSubmitTransition()` (rune helper in `lib/transitions` or `components/self-exit/`): exposes `showForm`, `showResult`, `heroMode`, `flood`, `animating`, `run(commit)`; the employee page passes `commit` = submit, the HR page passes `commit` = create. The result slot is a snippet: the employee tracker body or the HR `CaseWorkspace`. Reduced motion short-circuits. After the sequence `replaceState` sets `/exit-desk?case=ID`.

### D6. Layout
```
HERO (blue flood on submit)  "Create an exit"  / "Exit created for {name}"
+----------------+---------------------------------------------+
| AMBER summary  | Stepper: Employee | Exit | Review            |
|  employee      |  step panel (same components as employee)   |
|  LWD . notice  |  [Back] [Continue / Create exit]            |
|  est. net      |                                             |
+----------------+---------------------------------------------+
after submit: form slides up, CaseWorkspace unrolls in the same slot
```
The button sits right of the month slider on the Exit Desk row (`ml-auto` group with slider).

## Risks / Trade-offs

- [Refactoring the global form touches the employee flow] -> default context equals the old singleton; employee behavior unchanged, checked by `npm run check` and a manual employee pass.
- [Transition extraction is delicate] -> move code as-is, parametrise only commit and result.
- [Skipped letter weakens the record] -> "paper letter on file" tick and the audit entry record who submitted.

## Migration Plan

No storage change. Rollback is a revert.

## Open Questions

- None blocking; employee notification is deferred.
