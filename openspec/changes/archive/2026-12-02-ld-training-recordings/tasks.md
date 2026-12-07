## 1. Data and rules

- [x] 1.1 Add `Recording` type and `recordings` field on `IltTraining` in `training/types.ts`; read missing as `[]`
- [x] 1.2 Add `training/draft.ts` and `training/validation.ts` handling: http(s) link check, title required
- [x] 1.3 Create `recordings/rules.ts`: `canAddRecording`, `canDeleteRecording`, `sessionEnded` (reuses `joinState`)
- [x] 1.4 Add `pastTrainings` helper in `progress/learner.ts` (finished live trainings with watchable recordings)
- [x] 1.5 Add `recordings` to `training/seed.ts` with a sample recording on one ended session; bump the training storage key

## 2. Store

- [x] 2.1 Add add, delete and invite actions to `training/store.svelte.ts`, each re-checking the role rule
- [x] 2.2 Record who added and when; keep history entries consistent with existing training history

## 3. Trainings UI

- [x] 3.1 Add a Recordings panel to the training detail page: list, add form (title, link), delete (admin only)
- [x] 3.2 Show "Add recording" only on ended sessions; show the session-not-ended message otherwise
- [x] 3.3 Admin invite picker for a recording (employee list, add and remove invites)

## 4. Learner UI

- [x] 4.1 Add a Past trainings section on `routes/learning-development/learn/+page.svelte` using the helper from 1.4
- [x] 4.2 Create a `PastTrainingCell` component for each finished training with its watchable recordings and Watch links (`target="_blank" rel="noopener"`)
- [x] 4.3 Ensure finished trainings leave "Your trainings" and show only in Past trainings

## 5. Verification

- [x] 5.1 Add a self-check covering: ended-session gate, trainer vs admin add and delete rules, learner visibility for enrolled vs invited vs neither
- [x] 5.2 Run `npm run check` and fix type and lint errors
- [x] 5.3 Hand off to the user for manual UI testing of the Trainings and learner flows
