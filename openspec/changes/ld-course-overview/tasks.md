## 1. Module list

- [x] 1.1 Extract the outline nav (pre-test, modules with lessons and quiz, final test, feedback) from `courses/[id]/+page.svelte` into `learn/ModuleList.svelte` with expandable modules and a current-step highlight; verify with `npm run check`

## 2. Overview

- [x] 2.1 Make `step` null when no `lesson`/`quiz`/`step` param; build `learn/CourseOverview.svelte` (cover, meta, single progress bar, Start/Continue/Review button, description, `ModuleList`); verify with `npm run check`

## 3. Player

- [x] 3.1 Replace DeskShell for e-learning with a plain layout: overview, or player (video + details + Mark as done + Previous/Next + Back to course) with collapsible `ModuleList` sidebar; keep live trainings and not-enrolled state as they are; keep any `data-guide` attributes; verify with `npm run check`
- [x] 3.2 Point the Dashboard Continue/Resume button to `?lesson=<next lesson>`; verify with `npm run check`

## 4. Verify

- [ ] 4.1 `npm run check` clean, then ask the user to test: card → overview, Start/Continue, module list → lesson/quiz/test/feedback, sidebar collapse, Back to course, old `?lesson=` links, live training page unchanged
