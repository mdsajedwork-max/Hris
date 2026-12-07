## Context

- Points are derived, never stored (`progress/points.ts`). `pointsFor` credits completed e-learning only and feeds `pointsEarned`, `learningKpi` (Achievements) and `balance()` (Engagement).
- `leaderboard(d, trainingId)` ranks one course by score; there is no company-wide ranking.
- `personProfile(d, employeeId, trainingId, marks)` in `progress/metrics.ts` covers one training (used by `MiniProfile`); `peopleRows(d, filters)` already gives per-person figures across L&D.
- Quiz results are `Progress.quizzes[moduleId] = { best, passed }` with no date. Simulated (non-`live`) records keep `quizzes` empty; `goLive()` in `progress/learner.ts` derives quiz passes from finished modules when a record goes live.
- Final attempts carry `at`. Attendance marks live in `attendanceStore`, certificates in `certificateStore`.
- Access: `menu.ts` maps any non-learn/teach path to `manage`, which admits `admin` and `trainer`. The profile must be admin only.

## Goals / Non-Goals

**Goals:**
- One pure point rule used by every screen.
- Company-wide ranking and a full person view built from existing selectors.

**Non-Goals:**
- Per-course configurable quiz/test points (fixed constants for now).
- Points for live trainings, attendance or feedback.
- Storing points or a points history; awarding/revoking points manually.
- A trainer-scoped view of their own learners.

## Decisions

1. **Point rule as dated credits.** Replace `pointsFor` with `credits(x: Enrollment): { pts, at }[]`: one per passed quiz (`QUIZ_POINTS = 10`, dated `quizzes[m].passedAt ?? p.startedAt`), one for the first passing final (`TEST_POINTS = 50`, dated `attempt.at`), one for completion (`pointsOf(t)`, dated `completedAt`). `pointsEarned` and `learningKpi.yearPoints/allPoints` sum these, so Achievements and Engagement change with no edits to their pages. Constants sit next to `DEFAULT_POINTS` in `training/types.ts`.
   - Alternative: per-course `quizPoints`/`testPoints` fields on the course form. Rejected for now; adds builder UI and data shape for no requested need.

2. **Simulated records count their quizzes.** For a non-live record, quiz passes are taken from `goLive(t, p, today).quizzes` (pure, already the rule used when a record goes live), so seeded learners earn quiz points and their totals do not jump when they first act.
   - Alternative: count quiz points only for live records. Rejected: the leaderboard would be almost empty on seed data and totals would change on first action.

3. **Quiz pass date.** `recordQuiz` sets `passedAt` the first time `passed` becomes true and keeps it after. `goLive` sets `passedAt` from the module's last finished lesson time. Old records without it fall back to `startedAt` (spec).

4. **`pointsLeaderboard(d, { year?: string, department?: string })`** in `points.ts`: group `enrollments(d)` by employee, sum credits (filtered by year when given), drop zeros, sort points desc then name, add rank. The profile's rank comes from the same function (this year, all departments) so they cannot disagree.

5. **`learnerProfile(d, employeeId, sheets, certificates)`** in `metrics.ts`: identity, the person's `peopleRows` figures, every enrollment with best final, attempts, attended, points per enrollment, pre vs final, attendance counts across their live trainings, certificates. `personProfile` stays as is for `MiniProfile`.

6. **Search in `PeopleFilters`.** Add `q` to `PeopleFilters`/`NO_FILTERS`, applied in `peopleRows` (name or id, case-insensitive substring), kept in the URL as `?q=` like the other filters. Export already uses the shown rows.

7. **Route and access.** Page at `routes/learning-development/people/[id]/+page.svelte` (manage panel, not in the menu). In `menu.ts`, add an admin-only path list checked by `canOpen` (`people/`), so the existing layout gate blocks trainers. The Top performers card renders only when `ldRole.role === 'admin'`.

8. **UI reuse.** Profile uses `PageHero` for figures, `Avatar`, `Badge`, the `RosterTable` look for the enrollment table, and `Section`. The Top performers card follows the Achievements leaderboard markup (amber ranks 1-3) inside `OverviewTab`.

## Risks / Trade-offs

- [Every balance rises at release] → Accepted by the user; noted as BREAKING in the proposal. Redemptions stay valid because balances only go up.
- [Old quiz passes dated by `startedAt` may fall in the wrong year] → Only affects records from before this change; all-time totals are exact.
- [Leaderboard recomputes over all enrollments on each render] → 40 employees in mock data; fine. Memoise with `$derived` per filter.
- [Admin-only list in `menu.ts` is a second access mechanism] → Kept to one short array next to `PANEL_ACCESS`.
