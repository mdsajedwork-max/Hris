## Why

A course opened in Manage → Courses & Trainings is a long flat stack: a facts grid, the description twice, the banner again, rules, email, sessions, learners and a long history, and no view of the course's content. The learner course page reads far better: one header card with the cover and details, then the modules. Admins should get the same layout.

## What Changes

- **Header card** (as the learner course page): cover, category · code, title, chips (type, status, mandatory/optional), one meta line (hours, trainer, dates, people), "About this course" (long or short description), and the actions (Edit, Duplicate, New batch, Add people, Submit/Publish/Archive) inside the card. The separate 6-tile facts grid, the repeated description and the second banner are removed.
- **Course content**: e-learning courses show a read-only outline in the learner outline's solid-panel style: modules with their lessons, each lesson's type icon, its follow-up (quiz/test/assignment, must pass) and attachment count, and module quizzes. Live trainings show their session plan in the same panel style. Editing stays behind the Edit button (assumption: no lesson preview for admins).
- **Learners**: the enrolled panel, unchanged.
- **Assessment rules** and **Notification email** side by side as cards.
- **History** collapsed by default, with "Show N changes".
- Recordings (live trainings) stay, below the session plan.

## Capabilities

### New Capabilities
- `ld-manage-course-view`: how an opened training looks in Manage.

### Modified Capabilities

## Impact

- `components/learning-development/TrainingView.svelte` (layout), a new `components/learning-development/CourseOutline.svelte` (read-only outline). No data or route changes.
