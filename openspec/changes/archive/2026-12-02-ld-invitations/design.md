## Context

- `trainingStore` (`ld-training-v4`) launches in four places: `create` (when the status is published), `update` (launch), `setStatus` (to published), and `addPeople`. Each writes an "Invited N people" or "Added N people" history entry.
- E-learning courses have `email: { subject, body }`, and `DEFAULT_EMAIL` lives in `seed.ts`. Live trainings have no email.
- Learner status comes from `progressStore` (`ld-progress-v1`), keyed by training and employee.
- The `[section]` placeholder serves `/learning-development/invitations` today.

Requirements are in `specs/ld-invitations/spec.md`.

## Goals / Non-Goals

**Goals:**
- One place where batches are created, so every launch path records one.
- Pure rendering and selectors, covered by the self-check.

**Non-Goals:**
- Sending real email, and accept or decline responses.

## Decisions

1. **Data.**
   ```
   InvitationBatch { id, trainingId, sentAt, mandatory, recipients: string[], email: {subject, body}, reminders: { at, recipients: string[] }[] }
   ```
   Batches live in `trainingStore.invitations`, under the same storage key as the trainings, so a launch and its batch are saved together. The key moves to `ld-training-v5`, which reloads the seed. The seed builds the backfill batches.

2. **One creation point.** The store gets a private `recordBatch(t, recipients, at)`, called from the four launch paths next to the existing history entries (`create` and `update` launch, `setStatus` to published, `addPeople` with the new IDs). It snapshots `mandatory` and `email` by copying them.

3. **Live-training email.** `IltTraining` gets `email`. `TrainingDraft` already has `email`, so `fromDraft` now keeps it for both kinds. The default for live trainings is `DEFAULT_ILT_EMAIL`, whose body includes `{{sessions}}`. `CourseDetails` shows the subject and body fields for both kinds, and the placeholder hint lists `{{sessions}}` for live trainings.

4. **Rendering** (`invitations.ts`, pure):
   - `renderEmail(text, training, employee)` replaces known placeholders with a regex (`/\{\{(\w+)\}\}/g`) and leaves unknown ones as written.
   - `{{sessions}}` becomes lines in the form `• 12 Oct 2026 · 09:30 · Factory Training Hall`.
   - Dates use `formatDate`.
   - It always renders against the *current* training data, but uses the batch's snapshot of the email text.

5. **Selectors** (`invitations.ts`):
   - `batchRows(batches, records, today)`: started, not started and reminders for each batch.
   - `outboxFigures(...)`.
   - `attention(...)`: slow starters at 14 days or more, and live sessions within 7 days that have people who have not started.
   - `recipientRows(batch, records)`.

   Learner status comes from `progressStore`. A missing record counts as Not started.

6. **Reminders.** `trainingStore.remind(batchId)` collects the batch's recipients whose progress is Not started, appends `{ at, recipients }`, writes the training history entry "Reminded N people", and saves.

7. **Page.** `routes/learning-development/invitations/+page.svelte` follows the desk pattern: `PageHero`, then the joined grid with an `AmberPanel` and chips. Batch cards show a small dot-fill bar of started vs not started, reusing `.dotfill` from `viz.css`. The batch view has the rendered email in a "mail" card (From L&D, To, Subject, body with line breaks), a recipient picker (`Select`), the recipient table, and the reminder history. The components are `invitations/BatchCard.svelte`, `BatchView.svelte` and `EmailPreview.svelte`.

## Risks / Trade-offs

- [The storage key bump resets saved mock data] → The same approach as earlier L&D changes.
- [Backfilled batches use current participants, not the people invited at launch] → This is acceptable for seed data and stated in the spec.
- [Progress records may be missing for brand-new launches until the overview runs] → `progressStore.ensure()` already runs in the L&D layout, and the page calls it on mount too.
