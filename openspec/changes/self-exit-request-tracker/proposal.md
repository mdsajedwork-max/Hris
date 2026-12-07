## Why

After submitting, the employee currently sees only a "request submitted" message and has no way to follow what happens next. They need an overview dashboard that shows where the request is in the approval chain, what is happening, any fixes or comments that need them, and a way to edit when something is sent back. It must look and feel like the rest of the self-exit pages so it reads as one continuous process.

## What Changes

- The Self Exit Process page becomes state-driven at the same URL: no request -> existing overview/landing; active request -> tracker dashboard; closed request -> read-only tracker.
- New tracker dashboard in the self-exit visual language: hero-style header card (headline, reference, last working day countdown, contextual action) with the section tucked underneath: an amber "Needs your attention" panel on the left and the journey on the right.
- Six-stage track: Application -> Supervisor -> HR -> Department heads (parallel clearances) -> HR final check -> Accounts settlement. Each stage is waiting, current, done or returned. Stage detail shows owner, time in stage and target.
- Department clearance grid (merged bordered cells) with a status mark per department.
- Activity timeline (completed steps, comments, fix requests) with unread markers.
- Fix flow: a reviewer can return the request with a note and flagged sections. The employee opens **Update request**, the existing form opens in edit mode with only the flagged steps editable and the note pinned, and resubmitting sends it back to the stage that asked.
- Comments: the employee can read and reply to a stage thread; withdrawing the request is available while it is active.
- The submit confirmation screen of the resignation form is replaced by a redirect into the tracker.
- Mock data and in-memory state only; no backend.

## Capabilities

### New Capabilities
- `exit-request-tracker`: Request lifecycle display for the employee, covering the stage track, department clearances, attention list, activity timeline, fix and edit flow, comments, withdraw and the state-driven page.

### Modified Capabilities

## Impact

- Edit: `src/routes/offboarding-management/self-exit-process/+page.svelte` (choose landing vs tracker by request state)
- Edit: `src/lib/data/resignationForm.svelte.ts` (submit creates a request; edit mode with flagged steps and pinned notes), `Confirmation.svelte` (redirect), `apply/+page.svelte` (edit mode)
- New: `src/lib/data/exitRequest.svelte.ts` (types, mock request, stage progression, fixes, comments, events)
- New: `src/lib/components/self-exit/Tracker*.svelte` (header, stage track, stage detail, department grid, attention panel, timeline, comment thread)
- Reuses `Stepper`, `Card`, `Button`, `Textarea`, `StatusMark`, `DotRipple`, `SummaryPanel` patterns; no new dependencies.
- Assumptions recorded: same URL state-driven; only flagged sections editable after a fix request; employee may reply to comments.
