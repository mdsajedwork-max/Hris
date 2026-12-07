## Why

Opening an e-learning course drops the learner straight into the next lesson's video, with the outline squeezed into the amber side panel. Learners need a course page first: what the course is, how far they are, and the modules, then choose to continue or pick a lesson.

## What Changes

- `courses/[id]` with no step in the address shows a **course overview** (e-learning only): banner, title, category, difficulty, hours, trainer, due date, one progress bar with lessons done, a **Continue / Start course** button, the description, and an expandable **Modules** list (lessons with done ticks, module quizzes, pre-test, final test, feedback).
- Clicking Continue or a lesson opens the player (`?lesson=…`); quizzes and feedback keep `?quiz=` / `?step=feedback`.
- The player shows the video with a **collapsible module list** beside it (assumption: option A from exploration) and a **Back to course** link; the hero stats and amber outline panel are removed from the course page.
- Live trainings (`kind: 'ilt'`) keep their current sessions page.
- Old `?lesson=` links keep opening the player directly.

## Capabilities

### New Capabilities
- `ld-course-overview`: the learner's e-learning course page (overview first, then player with module list).

### Modified Capabilities

## Impact

- `src/routes/learning-development/learn/courses/[id]/+page.svelte` — overview view, player layout without DeskShell panel.
- New learner components: `CourseOverview.svelte`, `ModuleList.svelte` (shared by overview and player sidebar).
- No data, store or admin changes.
