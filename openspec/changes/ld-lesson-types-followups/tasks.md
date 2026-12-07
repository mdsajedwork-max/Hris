## 1. Data and rules

- [x] 1.1 Add optional `kind`, `body`, `audio`, `quiz`, `assignment`, `attachments`, `followUp`, `mustPass` to `Lesson` with `Check`, `Brief`, `Attachment` types in `training/types.ts`; verify with `npm run check`
- [x] 1.2 Add `checks` to `Progress` (with defaults for old records) and `recordCheck` to the progress store; verify with `npm run check`
- [x] 1.3 Add the assignments store (submit, replace, grade, return; localStorage) and recompute progress on grade; verify with `npm run check`
- [x] 1.4 Add `stepsOf`, `satisfied`, `counted`, `blockedAt` to `progress/learner.ts`; make `nextLesson`, `leftBeforeFinal` and % use steps; add an assert self-check for Must pass / Taking it is enough / assignment submitted vs graded; verify with `npm run check` and the self-check
- [x] 1.5 Seed sample lessons of each type, a Must-pass quiz follow-up, an assignment follow-up and attachments on one course; verify with `npm run check`

## 2. Learner player

- [x] 2.1 Render the body per lesson type (video, text + Mark as read, audio with 90% rule, quiz, assignment brief + answer form + state); verify with `npm run check`
- [x] 2.2 Action bar: follow-up button locked/enabled, Resources button with count, Next locked by `blockedAt` with the reason; follow-up opens in the player (`?check=<lessonId>`); verify with `npm run check`
- [x] 2.3 `learn/ResourcesDrawer.svelte` (right drawer, Download/Open, Escape, focus return); verify with `npm run check`
- [x] 2.4 Outline (`learn/ModuleList.svelte`): type icons, follow-up rows under lessons, lock icons after `blockedAt`; verify with `npm run check`
- [x] 2.5 Dashboard Needs-you: graded/returned submissions; verify with `npm run check`

## 3. Trainer builder and grading

- [x] 3.1 `LessonEditor`: type picker with per-type fields, quiz questions via `QuestionsModal`, assignment brief; verify with `npm run check`
- [x] 3.2 `LessonEditor`: Attachments (file upload, link, remove) and "After this lesson" (Nothing/Quiz/Test/Assignment, Must pass); verify with `npm run check`
- [x] 3.3 Builder `content/ModuleList.svelte` rows: type icon, attachment count, follow-up summary; verify with `npm run check`
- [x] 3.4 `teach/submissions` page and Teach menu item: list (Waiting/Graded), detail with answer and files, marks + feedback, Pass / Fail / Return; scoped to the trainer's courses, admins all; verify with `npm run check`

## 4. Verify

- [ ] 4.1 `npm run check` clean and self-check passing, then ask the user to test: each lesson type, Resources drawer, locked follow-up and Next, Must pass vs Taking it is enough, assignment submit → grade → learner sees result, builder for each type, old courses unchanged
