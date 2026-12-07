## Why

A learner cannot see the live trainings they attended. My Courses mixes live trainings into the course grid as course cards, which show only "N of M sessions attended". The dashboard shows trainings only while sessions are still to come. Courses (pre-recorded e-learning) and trainings (in person or live online) are different things and need their own views.

## What Changes

- The Learn menu item **My Courses** becomes **Courses & Trainings**. The route stays `/learning-development/learn/courses`.
- The page gets three pill tabs:
  - **Courses:** e-learning only, enrolled and finished. It keeps today's filters (All, In progress, Completed, Mandatory, Optional), the sort, the search and the course cells. Its amber panel stays "Due soon".
  - **Trainings:** live trainings only, with **Upcoming | Past** filters.
    - **Upcoming:** the dashboard's training card (next session, In person or Online, Join).
    - **Past:** each finished training with each session marked attended or missed (from attendance), the attended count, the certificate when one is issued, and recording Watch links where available.
    - The amber panel becomes "Coming up", listing the next sessions.
  - **Browse:** unchanged. It is kept because the FDD requires it (FR-9.5, Available Courses).
- Hero figures follow the active tab.
- Links that point at `?tab=browse` keep working. `?tab=trainings` opens the Trainings tab.

## Capabilities

### New Capabilities
- `ld-courses-and-trainings`: the learner's Courses & Trainings page, with separate Courses, Trainings (upcoming and past, with attendance) and Browse tabs.

### Modified Capabilities
<!-- None archived; replaces the presentation of "My Courses" from the unarchived ld-elearning-platform / ld-ui-offboarding-alignment changes. -->

## Impact

- `src/lib/data/learning-development/menu.ts`: the label.
- `src/routes/learning-development/learn/courses/+page.svelte`: the tabs, and the Courses tab filtered to e-learning.
- `progress/learner.ts`: a `trainingHistory` helper (past trainings with per-session attendance), reusing `myTrainings` and `pastTrainings`.
- New `learn/PastTrainingRow` or reuse of `PastTrainingCell`, extended with per-session attendance marks.
- `attendance/rules.ts` `markOf` is read-only reused.
- No data or storage changes.
