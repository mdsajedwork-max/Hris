## Why

Each session of an instructor-led training stores its delivery as separate, loosely linked fields: `mode`, `venue` and `link`. Both `venue` and `link` are always saved, whatever the mode. Switching a session from in person to online keeps the old venue, so a session can hold a room and a meeting link at once. Some screens read `venue` directly and show that stale room for online sessions. Trainings with the same delivery for every session also need one choice per row, which is slow.

## What Changes

- **One location per session:** a session stores either an in-person venue or an online meeting link, never both. Switching mode clears the other field.
- **Delivery for all sessions:** the Sessions step offers a "Delivery for all sessions" choice above the rows. Each row follows it unless the admin overrides that session.
- **Venue at publish:** an in-person session must have a venue before a training is published. Saving a draft is still allowed without one. *(Assumption: the admin has not yet confirmed this rule; see design.md Open Questions.)*
- **Consistent readers:** every screen that shows a session's place reads it through one helper, so online sessions never show a venue.
- **Layout and controls:** the delivery control is a proper radio group with arrow-key support, and the venue and link fields keep a fixed position in the row.
- **Existing trainings:** old sessions are read as they are today (in person when `mode` is missing), with their venue text kept. Nothing is lost on read.
- **BREAKING (stored shape):** a session's stored form changes from `{ date, start, venue, mode?, link? }` to one location per session. The reader maps old records once.

## Capabilities

### New Capabilities
- `ld-session-delivery`: how a session's place is stored and entered (one location per session), how a training sets delivery for all sessions with per-session overrides, and the rules for when a training can be published.

### Modified Capabilities
<!-- None in openspec/specs/, which is empty. ld-training-delivery is complete but not archived, so this change supersedes its session-delivery requirements rather than editing a main spec. Archive order matters: archive this change after ld-training-delivery, or merge its requirements into it. -->

## Impact

- **Data:** `training/types.ts` (`Session` and the `deliveryOf` helper), `training/draft.ts` (`blankSession`, `resizeSessions`, `fromDraft`), `training/seed.ts`, `training/store.svelte.ts` (storage key bump).
- **Validation:** `training/validation.ts` (link rule per online session; venue rule per in-person session at publish).
- **Readers:** `components/learning-development/form/CourseSessions.svelte`, `TrainingView.svelte`, `learn/TrainingCell.svelte`, `overview/OverviewTab.svelte` (line 108 reads `venue` directly), `progress/learner.ts` (the "Next session" notice reads `venue` directly), `invitations.ts`.
- **Dead code:** `placeOf` in `types.ts` is unused and will be replaced by the single helper.
- **Recordings:** `RecordingsPanel` and `PastTrainingCell` read session keys (`date start`), which do not change.
