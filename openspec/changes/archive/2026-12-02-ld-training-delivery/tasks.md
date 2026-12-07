## 1. Data

- [x] 1.1 Add `mode?` and `link?` to `Session` and `deliveryOf(s)` in `training/types.ts`. Make `blankSession` default to in person. Verify with `npm run check`.
- [x] 1.2 Validation: an online session needs an http(s) link, with the error on that row. Verify with self-check cases (missing link, bad link, valid link, in person with no link).
- [x] 1.3 Add `myTrainings(mine, today)` and `joinState(session, hours, now)` with `JOIN_EARLY_MIN = 15` to `progress/learner.ts`. Add self-check cases: sorting by next session, finished trainings left out, early, open, and ended at the boundaries. Verify the self-check prints `ok`.
- [x] 1.4 Sample data: make a mix of sessions online with sample meeting links, at least one today or tomorrow per department, and keep in-person ones. Bump the training, progress, requests, certificates and attendance storage keys. Verify with `npm run check` and the self-check.

## 2. Learner screens

- [x] 2.1 Add `learn/JoinButton.svelte` (a 30-second tick and `joinState`; "Join" opens the link in a new tab, "Opens 15 min before" is disabled, nothing shows after the end) and `learn/TrainingCell.svelte` per design D3. Verify with `npm run check`.
- [x] 2.2 Dashboard: remove the "Your courses" section and add **Your trainings** (a `CellGrid` of `TrainingCell`, with the empty state "No trainings coming up"). Remove the unused `CourseCell` import if nothing else on the page uses it. Verify with `npm run check`.
- [x] 2.3 Schedule and the course player's live-training view show the delivery per session, with `JoinButton` for online sessions. Verify with `npm run check`.

## 3. Admin

- [x] 3.1 `CourseSessions` row: an In person / Online choice (pills) and Venue or Meeting link to match. Verify with `npm run check`.
- [x] 3.2 `renderEmail` session lines and `TrainingView` sessions use `deliveryOf` ("Online: <link>" or the venue). Add a self-check case for the email line. Verify the self-check prints `ok`.

## 4. Wrap-up

- [x] 4.1 `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - the dashboard's Your trainings for a Sales and an HR person;
  - Join before and inside the window;
  - the Schedule and player delivery lines;
  - setting a session to Online in the wizard (with and without a link);
  - the invitation email preview.
