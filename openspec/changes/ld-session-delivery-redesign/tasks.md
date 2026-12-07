## 1. Data shape and migration

- [x] 1.1 Change `Session` in `training/types.ts` to `{ date, start, delivery, overridden? }` with `Delivery` as a discriminated union; add `delivery` (the all-sessions default) on `IltTraining`
- [x] 1.2 Add `toDelivery(s)` for old sessions: missing or in-person → venue; online → link only; drop the leftover field
- [x] 1.3 Convert records on load in `training/store.svelte.ts`, write them back once, and bump the storage key to `ld-training-v12`
- [x] 1.4 Replace `deliveryOf` and `placeOf` in `types.ts`; keep `placeOf` as the single place helper
- [x] 1.5 Update `training/draft.ts` (`blankSession`, `resizeSessions`, `fromDraft`) to use the new shape and carry `delivery`
- [x] 1.6 Update `training/seed.ts` to the new shape, including the online sample sessions and the Factory recording's session key

## 2. Validation

- [x] 2.1 Add `placeErrors` in `training/validation.ts`: venue required for in-person sessions at publish only
- [x] 2.2 Keep the online link rule per session; include the venue rule in `validatePublish` but not `validateSubmit`
- [x] 2.3 Show the errors on the session's own row (`sessions.<i>.venue`, `sessions.<i>.link`)

## 3. Sessions form

- [x] 3.1 Add the "Delivery for all sessions" radio group above the rows in `form/CourseSessions.svelte`
- [x] 3.2 Make each row follow the all-sessions choice unless overridden; set `overridden` when the admin changes a row
- [x] 3.3 Set `overridden` only from the row's own control (false when the row matches the default); the all-sessions change never touches it; rows added later follow the default
- [x] 3.4 Render the venue and link fields in one fixed-width slot per row
- [x] 3.5 Make the delivery controls a `radiogroup` with arrow-key support and labels

## 4. Readers

- [x] 4.1 Use `placeOf` in `overview/OverviewTab.svelte` (replace the direct `s.venue` read)
- [x] 4.2 Use `placeOf` in the "Next session" notice in `progress/learner.ts`
- [x] 4.3 Check `invitations.ts`, `TrainingView.svelte`, `learn/TrainingCell.svelte` and the Schedule use the helpers
- [x] 4.4 Grep for direct `.venue` and `.link` reads and confirm none remain outside the helpers and the form

## 5. Verification

- [x] 5.1 Extend `training/selfcheck.ts` with: switch to online clears venue; old in-person; old online with a stale venue; override survives a bulk change; publish refused without an in-person venue; draft allowed without one; learner notice has no venue for online
- [x] 5.2 Run `npm run check` and fix type and lint errors
- [x] 5.3 Run the self-check through the Vite SSR loader and confirm it returns `ok`
- [ ] 5.4 Hand off to the user for manual UI testing of the Sessions step and the readers
