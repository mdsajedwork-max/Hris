## Why

Editing a course is split across two pages with different looks: **Edit** (the Course → Trainer → People → Launch wizard: title, category, dates, flags, email, audience) and the **Course Builder** (modules, lessons, quizzes, follow-ups, attachments, final-test questions). A course is only ready when both are done, so admins and trainers bounce between them. One course should have one editor.

## What Changes

- Editing an existing e-learning course gets a **Content** step and a **Final test** step in the same editor, after Trainer/People and before Launch. In edit mode every step is reachable directly (as today), so they behave as tabs: Course · Trainer · People · Content · Final test · Launch.
- The Content step is today's Course Builder module editor (modules, lessons of every type, follow-ups, attachments, module quizzes); the Final test step is today's final-question bank, with the "N of M questions" check. Both save as they change, as in the Course Builder today.
- A new course is created as before (Course → Trainer → People → Launch); **Save draft** then opens it in the editor on the Content step, since content needs a saved course.
- Live trainings are unchanged (no content steps).
- The course page's "Open in Course Builder" and the outline link become **Edit content** (editor on the Content step); the pending-review "Open Course Builder" link does the same.
- **Course Builder** leaves the Manage and Teach menus. `/learning-development/course-management?course=<id>` redirects to the editor's Content step; `/course-management` alone redirects to Manage → Courses & Trainings.

Assumption (unconfirmed): the Course Builder menu item is removed rather than kept as a shortcut.

## Capabilities

### New Capabilities
- `ld-course-editor`: one editor for a course's details and its content.

### Modified Capabilities

## Impact

- `create-plan-training/create/+page.svelte` (two extra steps for an existing e-learning course; ?step=content), `form.svelte.ts` (step keys), `TrainingView.svelte` and `CourseOutline.svelte` (links), `menu.ts` (remove Course Builder), `course-management/+page.svelte` → `+page.ts` redirect.
- The Course Builder's content components (`content/ModuleList.svelte`, `content/QuestionsModal.svelte`) are reused unchanged.
