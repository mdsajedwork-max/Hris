Every phase ends in a working app and a user test. Phases 0 to 3 give the first full loop: admin assigns, the learner watches and takes the test, and the admin sees real results. Run phases in order.

## 0. Foundation: panels, access and identity (ld-role-panels)

- [x] 0.1 In `menu.ts`, give every `ldMenu` entry `group` (`learn | teach | manage`), `roles` and its own `icon`. Add the Learn entries (Dashboard, My Courses, Exams, Schedule, Achievements, Library, My Requests), the Teach entries (My Teaching, Teaching Analytics) and Manage › Engagement. Each new entry points at a placeholder page until its phase. Verify with `npm run check`.
- [x] 0.2 In `layout/Sidebar.svelte`, render the L&D group as panel labels with the entries for `ldRole.role`, and drop the index-paired `ldIcons`. Verify each role's menu matches the spec, and the Appraisal and offboarding links are unchanged.
- [x] 0.3 Add `personId` to `role.svelte.ts` (saved, reset per role to a default person) and a person picker in `LdDevSimulator.svelte` (the lists follow D3). Verify switching person survives a reload.
- [x] 0.4 Replace the employee block in `routes/learning-development/+layout.svelte` with the path-based gate (D2). The access card links to `/learning-development/learn`. Verify Employee opens `/learn` but gets the access card on `/overview`.
- [x] 0.5 Add the shared Learn and Teach page header (eyebrow, h1, subtitle, optional pill tabs, per D12) as `learn/PageHead.svelte` and use it on the placeholders. Verify with `npm run check`.
- [x] 0.6 Phase check: `npm run check` (0 errors), then ask the user to test the menus and access for all three roles and the person picker.

## 1. Learner data and dashboard (ld-learner-dashboard, ld-learner-courses › My Courses)

- [x] 1.1 Extend `Progress` with `live`, `done`, `last`, `quizzes`, `feedback` and `extraAttempts` (D4). Bump to `ld-progress-v2` and read v1 records forward. Make `simulateWeek` skip `live` records. Verify with `npm run check`.
- [x] 1.2 Add `progress/learner.ts`:
  - `learnerProgress(course, record)` for pct, status and completedAt (D4);
  - `myEnrollments(personId)`;
  - `learnerFigures`;
  - `actionCenter`;
  - `timeline`;
  - `continueLearning`.

  Extend the self-check with these cases:
  - pct with and without a final test;
  - completion blocked by a quiz, by the final test and by mandatory feedback;
  - actions ordered by due date.

  Verify the self-check prints `ok`.
- [x] 1.3 Add `progressStore` learner writes: `markLesson`, `savePosition`, `recordQuiz` and `giveFeedback`. Each sets `live`, recalculates through `learnerProgress`, and on completion runs the existing certificate sync. Verify with the self-check and `npm run check`.
- [x] 1.4 Build `/learn` (Dashboard) per D12:
  - the Continue Learning hero;
  - 4 `StatCard`s plus the remaining figures in a compact row;
  - Action Center;
  - Timeline;
  - the progress-by-course chart and the assessment donut (reuse `overview/Columns` and `Donut`);
  - the empty state.

  Verify with `npm run check`.
- [x] 1.5 Add the learner variant of `TrainingCard` (progress bar, due or overdue chip, duration, Start / Resume / View). Build `/learn/courses` › My courses: search, the All, Mandatory, Optional, In progress and Completed filters, sort by due date or last accessed, and live-training cards with attended counts and the next session. Verify with `npm run check`.
- [x] 1.6 Phase check: `npm run check` and the self-check, then ask the user to test as Employee: the dashboard figures, filters and an overdue course; then switch person and see the data change.

## 2. Course player (ld-course-player)

- [x] 2.1 Build `/learn/courses/[id]`: the enrollment check (not-enrolled state), and the two-column layout (player and details | outline with done marks, quizzes and the final-test entry). The outline collapses under the video below `lg`. Verify with `npm run check`.
- [x] 2.2 Lesson playback: reuse or extract the playback part of `content/VideoPreview`. Add:
  - `timeupdate` tracking (save the position every 10 s and on pause; done at 90% or more);
  - "Mark as done" for links and as a fallback;
  - the "Video not available" state;
  - resume at `last`.

  Add a `ponytail:` note on the YouTube progress ceiling. Verify with `npm run check`.
- [x] 2.3 Add a shared `learn/QuestionCard.svelte` (single, multi, true/false; phase 3 reuses it). Build the inline module quiz runner on it: it scores against `quiz.passPct`, retries without limit and keeps the best score. Verify the scoring cases in the self-check.
- [x] 2.4 Final-test lock with the reason ("2 lessons and 1 quiz left"). Feedback step: stars and a comment, mandatory when `flags.feedback`. Show the average rating and count on the course cards (admin and learner). Verify with `npm run check`.
- [x] 2.5 Phase check: `npm run check` and the self-check, then ask the user to test:
  - upload a video as admin, then play it as the learner and watch it past 90%;
  - reload and resume;
  - a YouTube lesson with Mark as done;
  - a module quiz pass and fail;
  - the admin Overview showing the learner's real progress.

## 3. Tests and Exams (ld-learner-assessments)

- [x] 3.1 Add `progress/test.ts`:
  - `drawQuestions(course, personId, attempt)`, a seeded shuffle of questions and options;
  - `scoreAttempt`, with an exact match for multi-choice, scaled to `fullMark` and producing `Attempt.answers`;
  - `attemptsLeft`, including `extraAttempts`;
  - `testState` (locked, available, passed or exhausted, with the reason).

  Extend the self-check. Verify it prints `ok`.
- [x] 3.2 Build `/learn/courses/[id]/test?kind=pre|final`:
  - a question navigator with answered marks;
  - a countdown from the saved start time, continuing on reload and auto-submitting at 0;
  - submit with a confirmation;
  - a result screen with the score, pass or fail and attempts left, and the answer review when `showAnswers` is set.

  Verify with `npm run check`.
- [x] 3.3 Pre-test offered before the first lesson: one attempt, it does not block lessons, and the Action Center keeps the reminder. "Request another attempt" with a reason creates an `extend-assessment` InboxItem. Make Responses approval grant `extraAttempts + 1`. Verify the approval path in the self-check.
- [x] 3.4 Build `/learn/exams` with the Available, Assigned and Completed tabs, search, and rows showing kind, attempts used, best score and an action. Verify with `npm run check`.
- [x] 3.5 Phase check, **full loop**: `npm run check` and the self-check, then ask the user to test:
  - as Admin, create a course with 2 modules and a final test, and assign it;
  - as Employee, watch the lessons, pass the quizzes, fail the test once and pass it;
  - get the certificate;
  - as Admin, see the attempts, pass rate and question map in the analytics.

## 4. Achievements (ld-learner-achievements)

- [x] 4.1 Add `points` (optional, read through `pointsOf` with default 100, so no storage key bump is needed) to `ElearningCourse` and the wizard's Requirements section (Course rules only shows when a test is required). Add `progress/points.ts`: earned, KPI for the current year and all time, and the leaderboard per course (D7). Extend the self-check. Verify it prints `ok`.
- [x] 4.2 Build `/learn/achievements`:
  - **Certificates tab:** reuse `CertificateView`; download goes through `certificateStore.download`; Revoked and "Awaiting release" states.
  - **Points & rewards tab:** the balance tiles and the KPI widget. The shop is added in phase 8.
  - **Leaderboard tab:** a course picker, the top 10 and a highlighted own-rank row.

  Verify with `npm run check`.
- [x] 4.3 Phase check: `npm run check` and the self-check, then ask the user to test downloading a certificate (and see the admin report event), points after a completion, and the leaderboard rank.

## 5. Browse, Schedule and My Requests (ld-learner-courses, ld-learner-requests)

- [x] 5.1 Add `requestStore` learner writes:
  - `requestEnrol`, `requestExtension` and `submitRequisition`, using the existing shapes, with one pending per course and kind;
  - `myRequests(personId)`.

  Verify the duplicate rule in the self-check.
- [x] 5.2 Add the Browse tab on `/learn/courses`: visible published courses the person is not enrolled in, with "Request to join" and "Requested". Make sure approval in Responses adds the person to `participants`. Verify the approval path in the self-check.
- [x] 5.3 Add "Request more time" (a date and a reason) on the learner course card and in the player. Build `/learn/requests` with the Extensions & enrollments and Requisitions tabs, a New requisition form, and status, decision date and reason. Verify with `npm run check`.
- [x] 5.4 Build `/learn/schedule`: a month calendar of the person's instructor-led sessions (reuse the attendance month-cell pattern M7 and the month navigator M8), with the upcoming list below. Verify with `npm run check`.
- [x] 5.5 Phase check: `npm run check` and the self-check, then ask the user to test:
  - request a course, then approve it as admin and see it in My Courses;
  - an extension approved and the due date changed;
  - a requisition seen in Training Needs and acknowledged;
  - the schedule calendar.

## 6. Trainer desk (ld-trainer-desk)

- [x] 6.1 Add `teach/scope.ts`: `myTrainings(personId)` and the trainer filter for `metrics.ts` inputs. Verify in the self-check that only own trainings are returned.
- [x] 6.2 Build `/teach` (My Teaching): hero figures, a list with status, timing, enrolled, completion %, average score and rating, and actions to Content and Analytics; plus the empty state. Verify with `npm run check`.
- [x] 6.3 Build `/teach/analytics`: the Overview charts and `CourseAnalytics` over the trainer's trainings, with a per-course drill-down. Verify with `npm run check`.
- [x] 6.4 Scope the Course Builder list and `?course=` to the trainer's own courses (others show "Course not found"). In the Trainings wizard, preset and lock the trainer to the acting trainer. Verify with `npm run check`.
- [x] 6.5 Phase check: `npm run check` and the self-check, then ask the user to test: switch between two trainers and see different courses and analytics; open another trainer's course by URL.

## 7. Admin gaps (ld-course-batches, ld-result-verification)

- [x] 7.1 Add `timing(t, today)` (upcoming, running or ended) to `training/lifecycle.ts` with self-check cases. Add the All / Running / Upcoming / Ended chips to Trainings, the Course Builder list and the Overview Courses tab. Verify with `npm run check`.
- [x] 7.2 Add `batchOf` to the training types and `trainingStore.newBatch(id)` (D9: " · Batch n", a new code, no dates or people). Add a "New batch" button on published and archived trainings that opens the wizard at People. Group batches in course analytics. Verify the copy rules in the self-check.
- [x] 7.3 Add the `verifyResults` course flag (Course rules, default off) and `Attempt.verified`. While verification is pending, completion, certificate and points wait. Show "Submitted, result pending review" to the learner. Verify the completion rule in the self-check.
- [x] 7.4 Add the "To verify" queue on Overview › Assessments: a read-only answer view, Verify, and Return with a reason (voids the attempt and gives it back). Record the decision in the course history. Verify with `npm run check`.
- [x] 7.5 Phase check: `npm run check` and the self-check, then ask the user to test: the Ended filter; New batch on an archived course launched to new people with old results kept; and verify and return on a pending result.

## 8. Engagement (ld-engagement)

- [x] 8.1 Add the `engagement/` store (types, seed, localStorage): gifts, redemptions, FAQ, circulars and quotes. Add `rules.ts`: available points including held ones, the redeem check, and circulars in the audience (reuse the library `inAudience`). Extend the self-check. Verify it prints `ok`.
- [x] 8.2 Build `/learning-development/engagement` (Manage) with the Rewards, Redemptions, FAQ, Circulars and Quotes tabs. Each has add, edit, active toggle and delete (with confirmation). Approve deducts points and stock; reject (with a reason) releases them. Verify with `npm run check`.
- [x] 8.3 Add the learner side:
  - the rewards shop in Achievements › Points & rewards, with Redeem disabled for "Needs n more points" or out of stock, and a redemption status list;
  - `/learn/library` with the Library tab (favorites per person, Favorites / All), the Notices tab and the FAQ tab;
  - the daily quote on the dashboard.

  Verify with `npm run check`.
- [x] 8.4 Phase check: `npm run check` and the self-check, then ask the user to test: a gift redeemed and approved (points and stock change), a targeted circular seen only by its department, favorites, and FAQ order.

## 9. Wrap-up

- [x] 9.1 Remove the remaining placeholder Learn and Teach pages and the hidden `assign-training` / `enrolment` menu items covered by the Trainings flow. Update the "simulated until the learner portal exists" comments in `progress/`, `requests/` and the Training Needs subtitle. Verify with `npm run check`.
- [x] 9.2 Final check: `npm run check` (0 errors) and the self-check (`ok`), then ask the user to run the full FDD walkthrough (5.1 assign to completion, 5.2 enrollment and extension, 5.3 live training, 5.4 reward redemption, 5.5 requisition) across the three roles.
