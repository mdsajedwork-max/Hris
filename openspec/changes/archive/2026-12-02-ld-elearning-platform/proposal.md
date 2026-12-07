## Why

The Learning & Development module has a complete L&D Admin side (create and plan trainings, Course Builder, invitations, certificates, library, needs, attendance, analytics), but only one of the three people in the flow can actually use it. Employees are blocked from every L&D page, trainers see the admin's screens with nothing scoped to them, and all learner activity (progress, test attempts, requests) is simulated. This change completes the e-learning loop end to end, as the FDD (FDD_LD_Module_NEOS_HRIS) describes: **admin creates and targets → trainer builds and teaches → learner studies, tests and earns → admin and trainer see real results**. It is planned as one change with ordered phases so the checklist shows the full flow and each phase can be tested on its own.

## What Changes

- **Role-aware L&D menu and access** (phase 0): the sidebar's L&D group shows three panels: **Learn** (everyone), **Teach** (Trainer) and **Manage** (L&D Admin). The dev simulator gains an "acting as" person picker so the learner and trainer screens have a real identity. **BREAKING (UI only)**: the employee role is no longer blocked from the whole module; it gets the Learn panel only.
- **Learner portal** (`/learning-development/learn`, phases 1–5):
  - Dashboard: KPIs, Continue Learning, Action Center, timeline and charts (FR-9.1–9.3).
  - My Courses with Browse and enrollment requests (FR-9.4, 9.5).
  - Course player: video streaming, lessons, module quizzes, resume, feedback (FR-9.4, FR-1.5).
  - Exams: pre-test and final test with timer, attempts, submit and score (FR-4.1, 9.6).
  - Achievements: my certificates, points, Learning KPI and leaderboard (FR-9.8, 9.10, 8.5, 8.6).
  - Schedule calendar (FR-9.7).
  - My Requests: extensions and training requisitions (FR-3.3–3.6, 9.13).
  - Library with favorites (FR-9.11).
- **Real learner progress**: progress, attempts and requests that a learner creates replace the simulated records for that person and course. The admin screens that already exist (Overview, Certificates, Responses, Training Needs) read them unchanged.
- **Trainer desk** (`/learning-development/teach`, phase 6): the trainer's own courses, Course Builder limited to their courses, and teaching analytics across their courses.
- **Admin gaps** (phase 7):
  - A Running / Upcoming / Ended filter on trainings and analytics.
  - A **New batch** action that reruns a past or archived course for new people and a new date window, linked to the original.
  - Optional result verification before scores reach the learner (FR-4.3).
- **Engagement** (phase 8):
  - Admin Engagement page: gift catalogue, redemption approvals, FAQ, circulars and quotes (FR-8.1–8.4).
  - Learner side: rewards shop, Notices and FAQ (FR-9.9, 9.12).

## Capabilities

### New Capabilities
- `ld-role-panels`: role-filtered L&D menu (Learn / Teach / Manage), page access by role, and the acting-person identity.
- `ld-learner-dashboard`: the learner home page (KPIs, Continue Learning, Action Center, timeline, charts).
- `ld-learner-courses`: My Courses and Browse, enrollment requests, and the Schedule calendar.
- `ld-course-player`: watching lessons, module quizzes, resume, completion and course feedback.
- `ld-learner-assessments`: the Exams list and taking the pre-test and final test (timer, attempts, scoring, review, extension request).
- `ld-learner-achievements`: my certificates, points balance, Learning KPI and leaderboard.
- `ld-learner-requests`: My Requests (extensions and training requisitions) and their status.
- `ld-trainer-desk`: the trainer's own course list, scoped Course Builder and teaching analytics.
- `ld-course-batches`: Running / Upcoming / Ended filters and New batch for past courses.
- `ld-result-verification`: optional verification of final-test results before they reach the learner.
- `ld-engagement`: gift catalogue and redemptions, FAQ, circulars and quotes (admin and learner sides).

### Modified Capabilities
<!-- None: the earlier L&D changes (ld-course-content, ld-learning-overview, ld-certificates, ld-knowledge-library, ld-training-needs, ld-responses, ...) are not archived yet, so there are no main specs to change. Where this change alters their behaviour, it is stated in the new capability (for example, ld-role-panels replaces the "employee sees an access message" rule). -->

## Impact

- **Routes**:
  - New: `src/routes/learning-development/learn/**` and `src/routes/learning-development/teach/**`.
  - Changed: `src/routes/learning-development/+layout.svelte` (the role gate) and the admin pages that gain filters or New batch.
  - New: `src/routes/learning-development/engagement`.
- **Data** (`src/lib/data/learning-development/`):
  - `role.svelte.ts`: acting person.
  - `menu.ts`: panels and roles.
  - `progress/`: learner writes, lesson state and feedback.
  - `training/types.ts`: `batchOf`, `points`, `verifyResults`.
  - `requests/`: learner-created items.
  - New `engagement/` store.
  - Storage keys bumped where shapes change.
- **Components**:
  - New `src/lib/components/learning-development/learn/**` and `teach/**`.
  - Reused: the UI kit (`Card`, `StatCard`, `Badge`, `Table`, `Modal`, `Button`, `Stepper`), `TrainingCard`, the `overview/` charts and `content/VideoPreview`.
  - `layout/Sidebar.svelte` renders the grouped menu.
- **No new dependencies.** Videos keep coming from the existing IndexedDB media store.
- **Out of scope**: the People Manager role and team view, the standalone quiz and feedback engine (FR-4.2), a real back end and sign-in, and email delivery. Each can be its own later change.
