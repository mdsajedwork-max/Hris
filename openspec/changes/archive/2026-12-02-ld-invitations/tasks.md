## 1. Data

- [x] 1.1 Add `InvitationBatch` and live-training `email` to `types.ts`. Add `DEFAULT_ILT_EMAIL` to the seed, and keep `email` for both kinds in `fromDraft`. Bump the storage key to `ld-training-v5`, and backfill one batch per launched seed training with people. Verify with `npm run check`.
- [x] 1.2 Add the store's `invitations` list, `recordBatch` (called from `create`/`update` launch, `setStatus` to published, and `addPeople`), and `remind(batchId)` with a history entry. Verify with `npm run check`.
- [x] 1.3 Add `invitations.ts`: `renderEmail`, `batchRows`, `outboxFigures`, `attention` and `recipientRows`. Extend the self-check (placeholders including `{{sessions}}` and unknown ones, the snapshot unchanged after an edit, one batch per launch plus one per Add people, reminders counting only people who have not started, the attention rules). Verify the self-check prints `ok`.

## 2. Course step

- [x] 2.1 Show the email subject and body for live trainings in `CourseDetails`, and list `{{sessions}}` in the placeholder hint. Verify with `npm run check`.

## 3. Page

- [x] 3.1 Add `routes/learning-development/invitations/+page.svelte`: hero figures, the attention panel, the All/Mandatory/Optional chips, search, and a list of `BatchCard`s (with a started vs not-started dot-fill bar). Verify with `npm run check`.
- [x] 3.2 Add `BatchView` (`?batch=`): `EmailPreview` (mail card, recipient picker), the recipient table with status pills and reminder counts, the reminder history, and "Send reminder to the N not started". Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - the outbox list and filters;
  - opening a batch, switching the preview recipient, and sending a reminder;
  - launching a new training and adding people (new batches appear);
  - the live training email with sessions.
