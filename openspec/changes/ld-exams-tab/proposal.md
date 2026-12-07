## Why

Exams has its own Learn menu item, but tests belong to courses. Its three "tabs" (Available, Assigned, Completed) are really filters. Moving Exams into Courses & Trainings shortens the menu and keeps everything a learner takes in one place.

## What Changes

- Remove **Exams** from the Learn menu.
- Courses & Trainings gets a tab order of **Courses · Trainings · Exams · Explore**; the Exams tab (`?tab=exams`) lists the learner's pre-tests and final tests as today.
- Available / Assigned / Completed become the grey filter strip (like the Courses filters), with **Assigned renamed to Locked**, plus the search by course.
- Hero figures on the Exams tab: Available, Passed, Pending review, No attempts left.
- `/learning-development/learn/exams` redirects to `courses?tab=exams`, keeping the filter (`?tab=assigned` → `&filter=locked`).

## Capabilities

### New Capabilities
- `ld-exams-tab`: where learners find their tests.

### Modified Capabilities

## Impact

- `src/routes/learning-development/learn/courses/+page.svelte` (tab, filters, figures, cards), `learn/exams/+page.svelte` → `+page.ts` redirect, `menu.ts`. The exam rows logic moves with the markup; test pages and `TestCell` are unchanged.
