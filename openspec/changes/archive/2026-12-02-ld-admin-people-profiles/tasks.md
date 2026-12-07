## 1. Points rule

- [x] 1.1 Add `QUIZ_POINTS = 10` and `TEST_POINTS = 50` next to `DEFAULT_POINTS` in `training/types.ts`; add optional `passedAt` to the quiz entry in `progress/types.ts`. Verify with `npm run check`.
- [x] 1.2 In `progress/store.svelte.ts` `recordQuiz`, set `passedAt` on the first pass and keep it; in `progress/learner.ts` `goLive`, set `passedAt` from the module's last finished lesson. Verify with `npm run check`.
- [x] 1.3 In `progress/points.ts` replace `pointsFor` with dated credits (design decision 1, simulated records via `goLive`, decision 2) and use them in `pointsEarned` and `learningKpi`. Update `training/selfcheck.ts`: the old `=== 250` case, plus quizzes + final + completion = 180, retake adds nothing, pre-assessment and live give 0, year split across Dec/Jan, missing `passedAt` falls back to `startedAt`. Verify the self-check prints `ok` and `npm run check` passes.
- [x] 1.4 Add `pointsLeaderboard(d, { year, department })` (decision 4) with self-check cases: department filter re-ranks from 1, zeros dropped, ties by name, all-time vs year. Verify the self-check prints `ok`.

## 2. Profile data and search

- [x] 2.1 Add `q` to `PeopleFilters`/`NO_FILTERS` and apply it in `peopleRows` (name or ID, case-insensitive substring); self-check a name match and an ID match combined with a department filter. Verify the self-check prints `ok`.
- [x] 2.2 Add `learnerProfile(d, employeeId, sheets, certificates)` to `progress/metrics.ts` (decision 5), returning null for an unknown ID and dashes (null) for figures that do not apply; self-check counts, rank equal to `pointsLeaderboard` position, no-enrollment person, unknown ID. Verify the self-check prints `ok`.

## 3. Access

- [x] 3.1 In `menu.ts` add an admin-only path list (`people/`) checked by `canOpen`. Self-check `canOpen('trainer', '/learning-development/people/E1001') === false` and true for admin. Verify the self-check prints `ok`.

## 4. UI

- [x] 4.1 `overview/PeopleTab.svelte`: search box bound to `?q=`, empty message, rows link to `/learning-development/people/[id]`. Verify with `npm run check`.
- [x] 4.2 `overview/OverviewTab.svelte`: admin-only Top performers card (top 10, this year / all time switch, department select, empty message, rows link to the profile). Verify with `npm run check`.
- [x] 4.3 New `routes/learning-development/people/[id]/+page.svelte`: identity, figures hero, enrollments table, attendance counts, pre vs final, certificates, not-found state with link back to Overview. Verify with `npm run check`.

- [x] 4.4 New admin-only `routes/learning-development/people/+page.svelte` ("Learners" in the Manage menu): every employee, enrolled or not, with name/ID search and department filter; rows open the profile. Verify with `npm run check`.

## 5. Verification

- [x] 5.1 Run `npm run check` and the self-check, then ask the user to test as admin and as trainer: Overview card and filters, People search and export, profile figures against Achievements for the same person, and that a trainer is blocked from a profile URL.
