## Context

See proposal.md for the motivation. The current state that shapes the approach:

- **Front end only, browser storage.** The app is SvelteKit with Svelte 5 runes and Tailwind tokens from `hris-design-system.md`. Every L&D store (`trainingStore`, `progressStore`, `requestStore`, `certificateStore`, `libraryStore`, `attendanceStore`) is a class kept in localStorage. Videos and images are kept in IndexedDB (`media.ts`).
- **Shared loading and role gate.** `routes/learning-development/+layout.svelte` loads every store in order: catalogue, then progress, then certificates, then requests. It gates by `ldRole.role`. Today the `employee` role sees only an access message.
- **Role without identity.** `ldRole` is a dev switch: `admin`, `trainer` or `employee`. There is no "who am I", so learner and trainer screens cannot be scoped.
- **Simulated learner data.** `progress/simulate.ts` and `requests/simulate.ts` create learner data "in the shape the portal will write". `Progress` already has `status`, `pct`, `lessonsDone`, `attempts[]` (with per-question outcomes) and `endDate`. `InboxItem` already covers `enrol`, `extend-batch` and `extend-assessment`. `Requisition` covers FR-3.6.
- **Course content is already authored.** `ElearningCourse.content` has modules, lessons (an uploaded file or a link, including YouTube) and module quizzes. `finalBank` holds the final-test questions, and `assessment` holds the rules (questions, full mark, pass %, minutes, attempts, extra attempts, show answers).
- **Trainers are recorded.** A training's trainer is `TrainerRef { source: 'internal' | 'external', id }`. An internal trainer's id is an employee id.
- **Admin analytics read progress.** `progress/metrics.ts` feeds the Overview tabs and `CourseAnalytics`. The Overview, Certificates, Responses and Training Needs pages all read the same stores.
- **Sidebar wiring.** The Sidebar builds the L&D links from `ldMenu` and pairs icons by array index (`ldIcons[i]`). Appraisal already shows links by role (`/appraisal/me | team | admin`, each with a `show` flag).
- **How work is checked.** Each change is checked with `npm run check` and the pure-helper self-check (`training/selfcheck.ts`). The user tests the UI.

## Goals / Non-Goals

**Goals:**
- A visible, testable end-to-end flow after phase 3: admin assigns, the learner watches and takes the test, and the admin sees real results.
- One identity model that the learner and trainer panels share.
- Learner writes use the existing record shapes, so the admin screens need no change to show real data.
- Every new page is built from the existing UI kit and tokens. There is no second visual language.

**Non-Goals:**
- A back end, real sign-in, or real email or notification delivery.
- The People Manager role, the standalone quiz engine (FR-4.2), and badge or streak gamification beyond points.
- Offline video, DRM, or adaptive streaming.

## Decisions

### D1. Information architecture: three panels in one sidebar group

```
Learning & Development
  LEARN   (everyone)        /learning-development/learn
    Dashboard               /learn
    My Courses              /learn/courses        tabs: My courses | Browse
      course player         /learn/courses/[id]   (lessons, quizzes, feedback)
      test                  /learn/courses/[id]/test?kind=pre|final
    Exams                   /learn/exams          tabs: Available | Assigned | Completed
    Schedule                /learn/schedule
    Achievements            /learn/achievements   tabs: Certificates | Points & rewards | Leaderboard
    Library                 /learn/library        tabs: Library | Notices | FAQ
    My Requests             /learn/requests       tabs: Extensions & enrollments | Requisitions
  TEACH   (trainer)         /learning-development/teach
    My Teaching             /teach                (own trainings, figures)
    Teaching Analytics      /teach/analytics
    Course Builder          existing route, own courses only
  MANAGE  (L&D Admin)       existing routes, unchanged paths
    Overview, Trainings, Course Builder, Invitations, Certificates,
    Library, Training Needs, Participants, Responses, Engagement (new)
```

- **Why separate route trees** rather than role branches inside one page: each panel has its own job and its own data scope. Separate trees also mean the existing admin pages do not move, so links and the history in earlier changes stay valid. This copies the Appraisal pattern.
- **Learn is shown to every role**, because admins and trainers are employees and learners too. The Learn panel always shows the *acting person's* own learning.
- **Tabs instead of more menu items.** The FDD screens (FR-9.1 to 9.13) fold into 7 Learn items so the sidebar stays short.
- **Alternative considered:** a separate top-level sidebar module "My Learning". Rejected because the FDD places it under L&D and the user asked for everything under the L&D menu.

### D2. Menu as data, with role and group

`ldMenu` entries gain `group: 'learn' | 'teach' | 'manage'`, `roles: LdRole[]` and their own `icon`. This ends the index pairing with `ldIcons`. The Sidebar renders a small group label per panel and only the entries for `ldRole.role`.

The layout gate becomes path-based:
- `/learn/**` is open to every role.
- `/teach/**` is open to `trainer` (and to `admin`, so admins can check it).
- Every other L&D path is open to `admin` and `trainer`, as today.
- A role without access sees the existing access-message card, now pointing to Learn.

### D3. Acting person

`ldRole` gains `personId` (an employee id), saved with the role. The dev simulator gets a person picker next to the role picker:
- **Employee:** the picker lists people enrolled in at least one live training.
- **Trainer:** it lists internal trainers on any training.
- **Admin:** it lists everyone.

When the role changes, the person resets to a sensible default. The default for employee is the person with the most enrollments. The default for trainer is the internal trainer with the most trainings.

`ACTOR` ('L&D Admin') stays the label used for admin history entries. Learner and trainer actions record the person's name.

### D4. Learner writes replace simulation per record

`Progress` gains these fields:
- `live?: true`: set on the learner's first real action.
- `done: string[]`: lesson ids finished.
- `last?: { lessonId: string; seconds: number }`: where to resume.
- `quizzes: Record<moduleId, { best: number; passed: boolean }>`
- `feedback?: { rating: 1-5; comment: string; at: string }`

`simulateWeek` skips records marked `live`.

`pct` and `status` are recalculated by one pure helper, `learnerProgress(course, record)`:
- **pct:** lessons finished out of all lessons. When a final test is required, the lessons count as 90% and passing the test as the last 10%.
- **completed:** every lesson is done, every module quiz is passed, the final test is passed (if required), and feedback is given (if the course's `flags.feedback` is set).
- **completedAt:** the moment of the last of those.

`lessonsDone` is kept equal to `done.length`, so `metrics.ts` and the admin analytics keep working. The storage key is bumped to `ld-progress-v2`, and old records are read with `done: []`.

- **Alternative considered:** a separate learner-progress store merged at read time. Rejected because two sources of truth would mean every metric has to merge them.

### D5. Course player

- **Layout:** the left column (about 2/3) holds the player and the lesson details. The right column (about 1/3) holds the module and lesson outline with checkmarks, quiz entries and the final-test entry. It becomes one column below `lg`.
- **Video:** uploaded files play in a native `<video>` from `media.ts` `getUrl()`. Links play in a YouTube embed or a direct `<video>`. Lesson playback is the same as `content/VideoPreview`; it is reused or extracted rather than re-implemented.
- **Lesson done:** a file video is done when the learner watches 90% or more of it (the native `timeupdate` event; the position is saved every 10 s and on pause). YouTube and other links have no reliable progress events without the YouTube API, so they have a **Mark as done** button. Every lesson also has a **Mark as done** fallback after 90% or at the end.
- **Order:** lessons are open in any order. The final test unlocks only when every lesson is done and every module quiz is passed. A pre-test, when required, is offered before the first lesson but does not block it (FR-4.1 calls it a requirement to take, not a gate).
- **Module quiz:** each module quiz runs inline, is untimed and can be retried without limit. The best score is kept and the pass mark comes from `module.quiz.passPct`.
- **Feedback:** after the final step, a 1–5 star rating and a comment are collected. They are required when `flags.feedback` is set and optional otherwise. The average rating feeds FR-1.5 on the course card.

### D6. Test engine

- **Question draw:** each attempt draws `assessment.questions` questions from `finalBank` with a seeded shuffle, where the seed is the attempt number and the person. Options are shuffled the same way.
- **Timer:** `assessment.minutes` counts down and auto-submits at 0. The attempt start time is saved, so a reload continues the same clock rather than resetting it.
- **Scoring:** marks are earned out of the drawn questions and scaled to `fullMark`. A single-choice or true/false question is correct only on an exact match. A multi-choice question needs the exact set of correct options; there is no partial credit. Unanswered questions are `skipped`.
- **Attempts:** the learner has up to `maxAttempts`. When the attempts are used up and `extraAttempts` is set, the learner sees "Request another attempt", which creates an `extend-assessment` InboxItem. The existing Responses page approves it, and approval grants +1 attempt (`Progress.extraAttempts`).
- **Review:** after submitting, the score and pass or fail are shown. When `showAnswers` is set, each question is shown with its correct options.
- **Pre-test:** same engine, kind `pre`, one attempt, and no pass or fail effect.
- The result is an `Attempt` in exactly the existing shape, so the Assessments tab and `QuestionMap` analytics fill with real data.

### D7. Points, KPI and leaderboard are derived, not stored

These are derived from progress and the catalogue, so there is no extra ledger to keep in sync:
- **Earned points:** the sum of `course.points` over completed courses. `points` is a new course field with default 100, edited in the wizard's Course rules.
- **Redeemed points:** the sum over approved redemptions (D10).
- **Balance:** earned minus redeemed, minus what pending redemptions hold.
- **Learning KPI (FR-8.6):** the average `pct` and the points over courses whose window falls in the current year, and over all time.
- **Leaderboard (FR-8.5):** per course, ranked by best final score, then by earliest completion, with a "you are #n" row.

The FDD leaves the earning rules open (§7), so a single per-course `points` value is the smallest rule HR can tune. It is recorded as an open question.

### D8. Trainer scope

A trainer's courses are the trainings where `trainer.source === 'internal' && trainer.id === personId`.

- **Teach panel:** these courses with their figures (enrolled, completion, average score, rating).
- **Teaching Analytics:** the existing `metrics.ts` functions over the trainer's trainings only. It reuses the Overview charts and `CourseAnalytics` per course.
- **Course Builder:** for a trainer, the list is filtered to their own courses.
- **Trainings wizard:** opened by a trainer, it sets that trainer as the default and cannot change it.
- **Publish:** stays the admin's (`canPublish`).

External facilitators cannot sign in (there is no identity), which matches FDD §3 where a Facilitator only marks attendance.

### D9. Past courses and New batch

- **Timing** is derived from the training's own window (`audience.startDate`/`endDate`, or session dates for live training) compared to today:
  - `upcoming`: the window has not started.
  - `running`: the window covers today.
  - `ended`: the window is over, or the training is archived.
- **Filter:** a Running / Upcoming / Ended chip filter on Trainings, Course Builder and the Overview Courses tab.
- **New batch** is available on published and archived trainings. It copies the training like `duplicate()` does, but:
  - it keeps the title and adds " · Batch n";
  - it sets `batchOf: <root training id>`;
  - it clears the dates and participants;
  - it opens the wizard at the People step.
- **Analytics** can group a course and its batches through `batchOf`.
- **Why not reopen the archived course:** its progress, certificates and attendance belong to the old window, and reopening would mix the cohorts.

### D10. Engagement store

A new `engagement/` store (localStorage, seeded) holds:
- **Gifts:** name, description, stock, points, image id, active.
- **Redemptions:** employee, gift, points, status `pending | approved | rejected | fulfilled`, decision.
- **FAQ:** question, answer, order, active.
- **Circulars:** title, body, category, audience using the library's existing `Audience` and `inAudience` helpers, and an optional link.
- **Quotes:** text, author, active.

The admin page `/learning-development/engagement` has tabs Rewards | Redemptions | FAQ | Circulars | Quotes.
- An approval deducts points (D7) and lowers the stock.
- A rejection releases the held points.
- The learner sees Rewards under Achievements, Notices and FAQ under Library, and a daily quote on the dashboard.

### D11. Result verification (FR-4.3)

A new course flag `verifyResults` defaults to off.

**When it is on:**
- A final attempt is saved with `verified: false`.
- The learner sees "Submitted, result pending review".
- Completion, certificate and points wait for verification.

**Verification queue:** the admin Overview → Assessments tab gains a "To verify" queue. It is read-only and shows each attempt's answers with Verify or Return. Return voids the attempt and gives the attempt back.

The verification action is logged in the course history (FDD audit NFR). When the flag is off, results publish at once, which is today's simulated behaviour.

### D12. Visual language

- **Tokens and kit only:**
  - surfaces: `bg-surface`, `bg-inset`, `border-border-default`;
  - text: `text-text-primary`, `text-text-secondary`, `text-text-muted`;
  - accent: `primary` / `primary-soft`;
  - statuses: the A20 status pills;
  - progress: the A21 progress bar.
- **Type:** h2-card 16/700 for card titles, label-micro for eyebrows, and the stat-number style for KPIs.
- **Page anatomy (every Learn and Teach page):**
  - an eyebrow "Learning & Development" plus an h1 and a one-line subtitle;
  - an optional tab bar (the Overview page's pill tabs);
  - a content grid (`gap-5`, cards `rounded-xl p-5`).
- **Learner dashboard:**
  - a Continue Learning hero card across the full width (banner thumbnail, course, next lesson, a progress bar, the due date and a Resume button);
  - a row of 4 `StatCard`s;
  - a two-column area with Action Center and Timeline on the left, and the progress chart and assessment donut on the right;
  - the quote at the bottom.
- **Course cards:** the existing `TrainingCard` gains a learner variant (progress bar, due chip, Resume / Start / View).
- **Status colours:**
  - not started: neutral;
  - in progress: primary;
  - completed: success;
  - overdue: danger;
  - pending review: warning.
- **Mobile:** layouts become one column below `lg` (FDD usability NFR). The player outline becomes a collapsible panel under the video.
- **Empty states:** dashed `border-2` cards as used today, always with one next action.

## Risks / Trade-offs

- [One very large change] → It is split into phases 0–8. Each ends with `npm run check` and a user test, and each phase leaves a working app. Phases 0–3 are the minimum full loop.
- [YouTube lessons cannot report watch progress without the IFrame API] → A manual **Mark as done** is used for links. The ceiling is noted in code (`ponytail:`). Add the IFrame API later if completion tracking for links matters.
- [localStorage and IndexedDB are per browser, so a learner's progress is not seen by an admin on another machine] → This is the existing constraint for the whole prototype. The dev simulator role switch in one browser shows the full loop. The store shape is the seam for a back end.
- [Simulated and real records mix in analytics] → This is by design. Real records are flagged `live` and never overwritten. The dev simulator "Reset" clears both.
- [Storage key bumps lose local test data] → They are read forward where possible (`done: []` default). Otherwise the bump is accepted, as earlier L&D changes did.
- [Changing the menu touches the Sidebar, which is shared by all modules] → Only the L&D group's rendering changes. Appraisal and offboarding links are left alone.
- [Derived points change if an admin edits `points` after completions] → Accepted for now. Snapshot the points on completion if HR needs fixed history (open question).

## Migration Plan

There is no back end and no deployment migration.
- **Data:** `ld-progress-v1` becomes v2 (records read forward). `ld-training` is bumped once for `points`, `batchOf` and `verifyResults` (defaults filled in on load). Engagement is a new key.
- **Rollback:** revert the code. Old keys are untouched by new code wherever the key was bumped.

## Open Questions

- **Points earning rule:** a flat per-course `points` (D7) or a formula (per hour, bonus for first-attempt pass)? FDD §7 defers this to HR and L&D. The data model supports either without changing the specs.
- **Snapshotting points on completion:** should points earned be fixed when a course completes, so a later edit to `points` does not rewrite a learner's history? HR can decide later; it is a store-only change.
