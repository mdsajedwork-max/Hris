## Why

FDD-02 FR-1.4 and Workflow 5.1 say that an assigned employee is notified with the course's email template when a training is assigned. The app records only "Invited N people" in a training's history, so there is no way to see who was told what, when, or whether they were reminded. The "Invitations" sub-menu is still a placeholder.

## What Changes

- **Invitation batches.** Each launch ("Publish & invite", or a Pending training published from the desk) and each "Add people" creates one batch, holding:
  - the training, Mandatory or Optional (copied when sent), and the sent date and time;
  - the recipients;
  - the email subject and body as written at that moment.

  Batches are never edited afterwards.
- **Invitations page** (`/learning-development/invitations`), an outbox:
  - hero figures: sent, mandatory, optional, reminders sent, not started yet;
  - a "Needs attention" panel: people invited 14 or more days ago who have not started, and live sessions within 7 days that have participants who have not started;
  - All / Mandatory / Optional chips, search, and a list of batch cards.
- **Batch view** (`?batch=<id>`):
  - the rendered email for one recipient (switchable), with placeholders filled in;
  - the recipient list with department, learning status (from the progress records) and reminders received;
  - **"Send reminder to the N not started"**, which records a reminder on the batch with its date.
- **Live trainings get an email template** (subject and body) in the Course step, pre-filled with a default that uses a new `{{sessions}}` placeholder. **BREAKING (data):** this field is added to instructor-led trainings.
- Placeholders for both kinds: `{{name}}`, `{{course}}`, `{{start}}`, `{{due}}` (finish date), and `{{sessions}}` (live trainings only).
- Existing launched trainings get one batch each, rebuilt from their launch date and participants, so the page is not empty.

### Assumptions (accepted by proceeding)
- An outbox only: accept, decline and propose-new-time stay in the separate "Responses" sub-menu (not in the FDD). No real email is sent. Reminders are manual; there is no automatic schedule. Visible to L&D Admin and Trainer.

### Non-goals
- Delivery and open tracking, notifications for enrollment or extension requests (FR-3.3 to FR-3.6 are not built), and editing or deleting batches.

## Capabilities

### New Capabilities
- `ld-invitations`: recording an invitation batch on every launch and on Add people, the Invitations outbox with batch detail, the rendered email preview and manual reminders, plus the email template for live trainings.

### Modified Capabilities
_None in `openspec/specs/`._ The live-training email template adds a field to the in-flight `ld-create-plan-training` and `ld-training-roadmap` Course step.

## Impact

- `src/lib/data/learning-development/training/` (types `InvitationBatch` and live-training `email`, store batch creation, a storage key bump with a seed backfill, draft and `fromDraft`).
- New `src/lib/data/learning-development/invitations.ts` (pure `renderEmail` and batch selectors).
- `CourseDetails.svelte` (email fields for live trainings).
- New route `src/routes/learning-development/invitations/` and components under `src/lib/components/learning-development/invitations/`.
- No new dependencies.
