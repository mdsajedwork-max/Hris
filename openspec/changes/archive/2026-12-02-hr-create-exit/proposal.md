## Why

An employee may not be able to resign through the self-exit screens (no access, or not comfortable with the system). HR needs to create the resignation on their behalf, with the same flow and rules, without a modal and with the same polished hand-over animation the employee sees.

## What Changes

- **Create an exit button** beside the month slider on the Exit Desk board row, opening a full page `/offboarding-management/exit-desk/create` (no modal).
- **Same three steps and UI as the employee form** (Employee, Exit, Review), with HR as the actor:
  - HR picks the employee (people with an active case are disabled); master data is shown read-only.
  - Skipped for HR: "details are correct" confirmation, report a correction, the typed-name signature (replaced by one attestation: the employee asked HR to submit this), and the mandatory signed letter (HR may attach a scan or tick "paper letter on file").
  - Not skipped: last working day, notice rule and shortfall estimate, off-day note, reason.
- **Routing is skipped**: the case is created already past Routing, so it **stops at HR acceptance**; HR then accepts in the normal workspace. The activity log records "HR submitted on behalf of {name}".
- **Same submit animation**: hero floods blue, the form slides under the hero, the hero text swaps, and the HR case workspace unrolls in place; the URL quietly becomes `/exit-desk?case=ID`. Reduced motion swaps instantly.
- **Reuse**: the animation sequence is extracted from the employee apply page into a shared helper used by both pages; the form store becomes creatable per employee instead of a single global one.

## Capabilities

### New Capabilities
- `hr-create-exit`: HR creating a resignation on behalf of an employee: page, steps, skipped checks, resulting case state, audit entry and submit transition.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Builds on exit-desk-hr and self-exit-frd-alignment. -->

## Impact

- New: `exit-desk/create/+page.svelte`, a shared submit-transition helper, an HR create button on the Exit Desk row.
- Edit: `form.svelte.ts` (instance per employee, `onBehalf` mode), `StepYou`/`StepExit`/`StepReview` (take the form via context), employee `apply/+page.svelte` (uses the shared helper), `registry.add` call for HR creation, `createRequest` metadata (`createdBy`).
- Out of scope: other exit types (existing Start a case code stays unused), notifying the employee, backend.
