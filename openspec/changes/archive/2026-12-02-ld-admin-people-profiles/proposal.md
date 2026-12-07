## Why

Admins can filter people in Overview > People but cannot search for one person or see everything about them in one place (courses, live trainings, attendance, tests, progress, points). There is also no way to see who the top learners are across L&D: the only leaderboard ranks one course at a time and lives in the learner's Achievements page.

## What Changes

- Points are earned from three sources instead of course completion alone: each module quiz passed, each final test passed, and each e-learning course completed. Live trainings and pre-assessments still earn none. A pass counts once; retakes add nothing.
- Points are dated by when they were earned, so "this year" is accurate. A module quiz pass records the time it first passed.
- Overview tab gains a **Top performers** card: employees ranked by points earned this year (all-time toggle), filterable by department.
- People tab gains a text search by name or employee ID, and each row opens the person's profile.
- New admin-only **Learner profile** page per employee: identity, KPI figures (points this year / all time, rank, completed, in progress, overdue, average progress, pass rate, attendance rate, man-hours), every enrollment with status, progress, best score and attempts, live-session attendance, pre vs final scores, and certificates earned.
- **BREAKING (data)**: every learner's points total and gift balance rises, because quizzes and tests now credit points on existing records. The Achievements page and Engagement balance show the new figures.

## Capabilities

### New Capabilities
- `ld-learning-points`: how learning points are earned, dated and totalled, shared by Achievements, Engagement and admin views.
- `ld-admin-learner-profiles`: admin search, the top-performers leaderboard on Overview, and the per-employee learner profile page.

### Modified Capabilities
<!-- none: no main specs exist yet in openspec/specs -->

## Impact

- `src/lib/data/learning-development/progress/points.ts` (point rule, new company-wide leaderboard), `progress/metrics.ts` (profile without a training), `progress/store.svelte.ts` and `progress/learner.ts` (quiz pass time), `progress/types.ts`, `training/types.ts` (point constants).
- `src/lib/components/learning-development/overview/OverviewTab.svelte`, `PeopleTab.svelte`; new profile route under `src/routes/learning-development/`.
- `menu.ts` access: the profile page must be admin only, while the Manage panel also admits trainers.
- `training/selfcheck.ts` assertions for points.
- Indirectly: `learn/achievements` and Engagement balances (same rule, higher numbers).
