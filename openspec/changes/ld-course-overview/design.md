## Context

`courses/[id]/+page.svelte` derives `step` from `?lesson`/`?quiz`/`?step`, falling back to `nextLesson(course, p)`; the outline lives in the DeskShell `summary` (amber panel) and the step in `caseView`. Pre/final test pages are `courses/[id]/test?kind=…`.

## Goals / Non-Goals

**Goals:** overview when no step param; reuse existing outline rows, `nextLesson`, `testState`, `coverOf`, `ModuleQuiz`, `FeedbackForm`, `VideoPreview`.
**Non-Goals:** live-training page redesign; test page; data changes.

## Decisions

- **`step` returns `null` without params** (instead of falling back to `nextLesson`) → overview renders. Continue links to `?lesson=<nextLesson>`.
- **Extract the outline nav into `ModuleList.svelte`** (props: course, progress, current step, `href` builder, `collapsible`). Overview uses it expanded by default for the module with the next lesson; player uses it in a sidebar. One component, two places.
- **Drop DeskShell for e-learning**: a plain page — overview (`CourseOverview.svelte`) or player (`grid lg:grid-cols-[1fr_320px]` video + sidebar). DeskShell's hero stats/amber panel are what the user wants gone. Live trainings and the not-enrolled state keep DeskShell for now.
- **Sidebar collapse**: a toggle button; state in a `$state` boolean (not persisted).
- **Navigation uses links (`href`) instead of `goto`** where possible so back/forward works naturally.

## Risks / Trade-offs

- [Guide/demo steps may target the old outline panel] → grep `data-guide` in the page during apply and keep the attributes on the new elements.
- [Dashboard "Continue" goes to `courses/<id>`, now the overview] → point it at `?lesson=<next>` so Resume still resumes.
