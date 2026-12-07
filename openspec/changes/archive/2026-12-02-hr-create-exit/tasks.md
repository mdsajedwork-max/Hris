## Verification note

No test runner exists. "Verify" means `npm run check` passes; for UI the implementer reports and asks the user to test (no self-testing of the UI).

## 1. Form per employee

- [x] 1.1 Export `ResignationForm`, add `createResignationForm({ profile, onBehalf })`, context helpers `setResignation`/`getResignation` defaulting to the singleton. Verify `npm run check` passes and the employee page still uses the singleton unchanged.
- [x] 1.2 Add `onBehalf` and `attested` to the form: skip details confirmation, letter and signature checks, require attestation, require a chosen employee, no draft saving. Verify the shared checks (last day, notice, reason) still block and `npm run check` passes.
- [x] 1.3 Make `StepYou`, `StepExit`, `StepReview`, `SummaryPanel` read the form from context; add the employee picker, hide correction and confirmation, show "paper letter on file" and the HR attestation when `onBehalf`. Verify `npm run check` passes.

## 2. Case creation

- [x] 2.1 Add `createExitOnBehalf(form)` in `exit-cases` (registry add, routing set by HR, stage HR acceptance, `createdBy`, event "HR submitted on behalf of {name}", one-active-case guard). Verify the guard and log entry by reading the code and `npm run check` passes.

## 3. Shared transition

- [x] 3.1 Extract the submit sequence from the employee `apply/+page.svelte` into a reusable helper taking `commit` and a result snippet; switch the employee page to it with no visual change. Verify `npm run check` passes.

## 4. Page and button

- [x] 4.1 Add `exit-desk/create/+page.svelte` (hero, amber summary, stepper, steps via context, Back/Continue/Create exit) using the shared transition and unrolling `CaseWorkspace`, then `replaceState` to `?case=ID`. Verify `npm run check` passes.
- [x] 4.2 Add the **Create an exit** button beside the month slider on the Exit Desk board row, HR only. Verify `npm run check` passes.
- [x] 4.3 Report what was built and ask the user to test: create as HR, skipped checks, shortfall, attestation block, active-case guard, the animation and URL change, reduced motion, employee flow unchanged, light and dark themes.
