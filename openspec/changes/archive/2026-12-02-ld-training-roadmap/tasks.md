## 1. Data

- [x] 1.1 Add `data/learning-development/employees.ts`: about 40 mock employees, plus `resolveAudience()` and `parseIds()`. Extend the training `selfcheck.ts` to cover the union, de-duplication, unticked people staying out, and unknown IDs being reported. Verify the self-check prints `ok`.
- [x] 1.2 Update `types.ts`: add `trainer`, `audience` and `participants`, and drop `Session.facilitatorId`. Update the seed: internal facilitators become employees, external ones stay, and seeded trainings get trainers and people. Bump the storage key to `ld-training-v2`. Verify with `npm run check`.
- [x] 1.3 Update `draft.ts` and `validation.ts`: the `course` step combines basics, details and plan; add the `trainer` validator (one chosen) and the `people` validator (due date not in the past; mandatory needs at least 1 person at publish). Verify the self-check covers both.
- [x] 1.4 Update `form.svelte.ts`: `STEP_KEYS = ['course', 'trainer', 'people']`, an add-people mode (People and Launch only), and publish that fixes `participants` and logs "Invited N people" or "Added N people". Update `store.svelte.ts` accordingly. Verify with `npm run check`.
- [x] 1.5 Update `attention.ts`: replace the facilitator item with "Mandatory training published with no people". Verify with the self-check.

## 2. Wizard

- [x] 2.1 Merge `StepBasics`, `StepDetails`, `StepRules` and `StepSessions` into `StepCourse.svelte` (sections; session rows without a facilitator). The old step files become the section parts `CourseBasics`, `CourseDetails`, `CourseRules` and `CourseSessions`; `StepReview` is removed. Verify with `npm run check`.
- [x] 2.2 Add `StepTrainer.svelte`: one search box over employees and active external trainers, plus the inline "Add outside trainer" with 3 fields. Verify that Continue is blocked without a trainer.
- [x] 2.3 Add `SearchBox.svelte` (shared by Trainer and People: typed suggestions, paste, CSV drop, "Upload CSV" link, chips) and `StepPeople.svelte` (count, list with untick, due date). Verify with `npm run check`.
- [x] 2.4 Replace `StepReview` with `StepLaunch.svelte` (one summary card). In `create/+page.svelte`, use 4 steps, "Save as draft" on every step, "Publish & invite" with the existing hero animation, and the `?add=<id>` mode. Update `TrainingSummary` with the trainer and count. Verify with `npm run check`.

## 3. Desk, settings, menu

- [x] 3.1 `TrainingView`: add Trainer and Participants facts, a participant list, and an "Add people" button linking to `create?add=<id>`. Remove the facilitator column from sessions. Verify with `npm run check`.
- [x] 3.2 Settings: rename the Facilitators tab to Trainers, list external trainers only, and block deletion while a trainer is in use. Verify with `npm run check`.
- [x] 3.3 Hide `assign-training` and `enrolment` in `menu.ts`. Verify the menu shows 7 items.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test: create, then trainer (internal and outside), then people (group, person, paste, CSV, untick), then publish, then add people.
